import { NextResponse } from "next/server";
import { getDemoById } from "@/data/demos";
import type { ChatMessage } from "@/data/types";
import { clampMessage, clientKey, createRateLimiter, MAX_REPLY_TOKENS } from "@/lib/chat-guard";

// This route always runs on the Node.js runtime, on the server, so
// OPENROUTER_API_KEY is only ever read here and never sent to the client.
export const runtime = "nodejs";

// Give the two attempts below (primary + fallback model) enough headroom to
// both finish inside a single invocation instead of being cut off mid-retry.
export const maxDuration = 30;

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MAX_HISTORY_MESSAGES = 20;
const REQUEST_TIMEOUT_MS = 12_000;

// Primary model per the project spec. A second, different-provider model is
// tried automatically if the primary one times out, rate-limits, or errors —
// this is what keeps the demo working through a single model's hiccups.
// Both are overridable from Vercel (Settings → Environment Variables) without
// touching code, in case a model gets deprecated or rate-limited mid-demo.
const PRIMARY_MODEL = process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";
const FALLBACK_MODEL = process.env.OPENROUTER_FALLBACK_MODEL || "anthropic/claude-3-5-haiku";

// Failures worth retrying with the fallback model. Auth errors (401/403) are
// about the API key, not the model, so retrying with another model won't help.
// 20 messages per client every 10 minutes is plenty for trying a demo
const limiter = createRateLimiter(20, 10 * 60_000);

const RETRYABLE_STATUS = new Set([408, 409, 429, 500, 502, 503, 504]);

type ErrorCode = "auth" | "timeout" | "rate_limited" | "client_limit" | "upstream_down" | "bad_request" | "network";

type AttemptFailure = {
  code: ErrorCode;
  status: number;
  message: string;
};

type ChatRequestBody = {
  demoId?: string;
  messages?: ChatMessage[];
};

function sanitizeHistory(messages: unknown): ChatMessage[] {
  if (!Array.isArray(messages)) return [];

  return messages
    .filter(
      (message): message is ChatMessage =>
        !!message &&
        typeof message === "object" &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string"
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((message) => ({ role: message.role, content: clampMessage(message.content) }));
}

async function callModel(
  model: string,
  apiKey: string,
  systemPrompt: string,
  history: ChatMessage[]
): Promise<string> {
  let upstreamResponse: Response;

  try {
    upstreamResponse = await fetch(OPENROUTER_URL, {
      method: "POST",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        // Recommended by OpenRouter for attribution; harmless for a demo app.
        "HTTP-Referer": "https://vercel.com",
        "X-Title": "AI Receptionist Demo",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: systemPrompt }, ...history],
        temperature: 0.6,
        max_tokens: MAX_REPLY_TOKENS,
      }),
    });
  } catch (cause) {
    const isTimeout = cause instanceof Error && cause.name === "TimeoutError";
    throw {
      code: isTimeout ? "timeout" : "network",
      status: 504,
      message: isTimeout
        ? `El modelo (${model}) tardó demasiado en responder.`
        : `No se pudo contactar con OpenRouter para el modelo ${model}.`,
    } satisfies AttemptFailure;
  }

  if (!upstreamResponse.ok) {
    const data = await upstreamResponse.json().catch(() => null);
    const upstreamMessage =
      typeof data?.error?.message === "string" ? data.error.message : null;

    const code: ErrorCode =
      upstreamResponse.status === 401 || upstreamResponse.status === 403
        ? "auth"
        : upstreamResponse.status === 429
          ? "rate_limited"
          : upstreamResponse.status >= 500
            ? "upstream_down"
            : "bad_request";

    throw {
      code,
      status: upstreamResponse.status,
      message: upstreamMessage ?? `OpenRouter devolvió un error para el modelo ${model}.`,
    } satisfies AttemptFailure;
  }

  const data = await upstreamResponse.json();
  const reply = data?.choices?.[0]?.message?.content;

  if (typeof reply !== "string") {
    throw {
      code: "bad_request",
      status: 502,
      message: `Respuesta inesperada del modelo ${model}.`,
    } satisfies AttemptFailure;
  }

  return reply;
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        code: "auth",
        error:
          "Falta configurar la variable de entorno OPENROUTER_API_KEY en Vercel (Settings → Environment Variables). Consulta el README para los pasos exactos.",
      },
      { status: 500 }
    );
  }

  const retryAfter = limiter.hit(clientKey(request.headers));
  if (retryAfter > 0) {
    return NextResponse.json(
      {
        code: "client_limit",
        error: `Has enviado muchos mensajes seguidos. Vuelve a intentarlo en ${Math.ceil(retryAfter / 60)} min.`,
      },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  let body: ChatRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo de la petición inválido." }, { status: 400 });
  }

  const demo = getDemoById(body.demoId);
  if (!demo) {
    return NextResponse.json({ error: "Demo desconocida." }, { status: 400 });
  }

  const history = sanitizeHistory(body.messages);

  // Try the primary model first; only fall back to a second model (on a
  // different provider) when the failure looks transient/model-specific.
  // An auth error stops immediately since a different model won't fix a bad key.
  const modelsToTry =
    FALLBACK_MODEL && FALLBACK_MODEL !== PRIMARY_MODEL
      ? [PRIMARY_MODEL, FALLBACK_MODEL]
      : [PRIMARY_MODEL];

  let lastFailure: AttemptFailure | null = null;

  for (const [index, model] of modelsToTry.entries()) {
    try {
      const reply = await callModel(model, apiKey, demo.systemPrompt, history);
      return NextResponse.json({ reply });
    } catch (rawFailure) {
      const failure = rawFailure as AttemptFailure;
      lastFailure = failure;

      const isLastAttempt = index === modelsToTry.length - 1;
      const shouldStopEarly = failure.code === "auth";

      if (isLastAttempt || shouldStopEarly) break;
      if (!RETRYABLE_STATUS.has(failure.status) && failure.code !== "timeout") break;
      // Otherwise, loop continues and tries the next (fallback) model.
    }
  }

  const failure = lastFailure ?? {
    code: "network" as const,
    status: 502,
    message: "No se pudo contactar con OpenRouter.",
  };

  return NextResponse.json({ code: failure.code, error: failure.message }, { status: failure.status });
}
