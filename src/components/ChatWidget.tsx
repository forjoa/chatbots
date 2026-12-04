"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { ChatMessage, DemoConfig } from "@/data/types";

type ChatWidgetProps = {
  demo: DemoConfig;
};

type DisplayMessage = ChatMessage & { id: string };

function createId(): string {
  return Math.random().toString(36).slice(2);
}

const CONNECTION_ERROR_MESSAGE =
  "⚠️ No se pudo conectar con el asistente. Comprueba que la variable OPENROUTER_API_KEY esté configurada en Vercel (Settings → Environment Variables).";

const ERROR_MESSAGES_BY_CODE: Record<string, string> = {
  auth: CONNECTION_ERROR_MESSAGE,
  timeout: "⏳ El asistente está tardando más de lo normal en responder. ¿Puedes intentarlo de nuevo?",
  rate_limited: "🚦 El asistente está saturado en este momento. Prueba de nuevo en unos segundos.",
  client_limit: "🚦 Has enviado muchos mensajes seguidos en esta demo. Vuelve a intentarlo en unos minutos.",
  upstream_down: "🔌 El servicio de IA no está disponible ahora mismo. Prueba de nuevo en un momento.",
  network: "⚠️ No se pudo contactar con el servicio de IA. Comprueba tu conexión e inténtalo de nuevo.",
};
const DEFAULT_ERROR_MESSAGE =
  "⚠️ Algo ha fallado al generar la respuesta. Inténtalo de nuevo en unos segundos.";

export function ChatWidget({ demo }: ChatWidgetProps) {
  const [messages, setMessages] = useState<DisplayMessage[]>([
    { id: createId(), role: "assistant", content: demo.welcomeMessage },
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isSending]);

  async function handleSend() {
    const text = input.trim();
    if (!text || isSending) return;

    const userMessage: DisplayMessage = { id: createId(), role: "user", content: text };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          demoId: demo.id,
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
        }),
      });

      const data = await response.json();

      if (!response.ok || typeof data.reply !== "string") {
        const code = typeof data?.code === "string" ? data.code : undefined;
        throw new Error(code ?? "unknown");
      }

      setMessages((current) => [
        ...current,
        { id: createId(), role: "assistant", content: data.reply as string },
      ]);
    } catch (err) {
      const code = err instanceof Error ? err.message : undefined;
      const content =
        (code && ERROR_MESSAGES_BY_CODE[code]) ?? DEFAULT_ERROR_MESSAGE;
      setMessages((current) => [...current, { id: createId(), role: "assistant", content }]);
    } finally {
      setIsSending(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  }

  return (
    <div className="flex h-[55dvh] w-full flex-col overflow-hidden rounded-2xl border border-slate-200 shadow-sm lg:h-full">
      {/* Header */}
      <div className="flex items-center gap-3 bg-emerald-700 px-4 py-3 text-white">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-lg font-semibold">
          {demo.botName.charAt(0)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight">{demo.botName}</p>
          <p className="truncate text-xs text-emerald-100">{demo.botSubtitle}</p>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-2 overflow-y-auto bg-[#e5ddd5] px-3 py-4"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm shadow ${
                message.role === "user"
                  ? "bg-emerald-100 text-slate-800"
                  : "bg-white text-slate-800"
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}
        {isSending && (
          <div className="flex justify-start">
            <div className="max-w-[80%] rounded-lg bg-white px-3 py-2 text-sm text-slate-400 shadow">
              Escribiendo…
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="flex items-end gap-2 border-t border-slate-200 bg-slate-50 p-3">
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Escribe un mensaje…"
          className="max-h-24 flex-1 resize-none rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-800 outline-none focus:border-emerald-500"
        />
        <button
          type="button"
          onClick={() => void handleSend()}
          disabled={isSending || !input.trim()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Enviar mensaje"
        >
          ➤
        </button>
      </div>
    </div>
  );
}
