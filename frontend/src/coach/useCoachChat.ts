import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../lib/api.ts";
import { syncNow } from "../runs/runStore.ts";
import { clearHistory, fetchHistory, streamChat } from "./chatApi.ts";
import type { ChatMessage } from "./chatApi.ts";

export function useCoachChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory()
      .then(setMessages)
      .catch(() => setError("Non riesco a caricare la conversazione"))
      .finally(() => setLoading(false));
  }, []);

  const send = useCallback(async (input: string) => {
    const content = input.trim();
    if (!content) return;

    setError(null);
    setStreaming(true);
    const now = new Date().toISOString();
    const replyId = `tmp-${Date.now()}`;

    // Subito: il mio messaggio + una risposta vuota che si riempirà
    setMessages((prev) => [
      ...prev,
      { id: `${replyId}-user`, role: "user", content, action: null, createdAt: now },
      { id: replyId, role: "assistant", content: "", action: null, createdAt: now },
    ]);
    const patchReply = (change: (message: ChatMessage) => ChatMessage) =>
      setMessages((prev) => prev.map((m) => (m.id === replyId ? change(m) : m)));

    try {
      await streamChat(content, (event) => {
        if (event.type === "token") {
          const piece = event.text;
          patchReply((m) => ({ ...m, content: m.content + piece }));
        } else if (event.type === "action") {
          const action = event.action;
          patchReply((m) => ({ ...m, action }));
        } else if (event.type === "done") {
          const saved = event.message;
          patchReply(() => saved);
        } else {
          setError(event.error);
        }
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Server non raggiungibile");
    } finally {
      setStreaming(false);
      void syncNow(); // il coach può aver appena registrato una corsa
      // Se non è arrivato niente, tolgo la risposta vuota
      setMessages((prev) => prev.filter((m) => !(m.id === replyId && m.content === "")));
    }
  }, []);

  const reset = useCallback(async () => {
    await clearHistory();
    setMessages([]);
    setError(null);
  }, []);

  return { messages, loading, streaming, error, send, reset };
}
