import { NextResponse } from "next/server";
import { getDemoById } from "@/data/demos";
import type { ChatMessage } from "@/data/types";

// This route always runs on the Node.js runtime, on the server, so
// OPENROUTER_API_KEY is only ever read here and never sent to the client.
export const runtime = "nodejs";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "openai/gpt-4o-mini";
const MAX_HISTORY_MESSAGES = 20;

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
    .slice(-MAX_HISTORY_MESSAGES);
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Falta configurar la variable de entorno OPENROUTER_API_KEY en Vercel (Settings → Environment Variables). Consulta el README para los pasos exactos.",
      },
      { status: 500 }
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

  try {
    const upstreamResponse = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        // Recommended by OpenRouter for attribution; harmless for a demo app.
        "HTTP-Referer": "https://vercel.com",
        "X-Title": "AI Receptionist Demo",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "system", content: demo.systemPrompt }, ...history],
        temperature: 0.6,
      }),
    });

    const data = await upstreamResponse.json();

    if (!upstreamResponse.ok) {
      const message =
        typeof data?.error?.message === "string"
          ? data.error.message
          : "Error al contactar con OpenRouter.";
      return NextResponse.json({ error: message }, { status: upstreamResponse.status });
    }

    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string") {
      return NextResponse.json({ error: "Respuesta inesperada del modelo." }, { status: 502 });
    }

    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: "No se pudo contactar con OpenRouter." }, { status: 502 });
  }
}
