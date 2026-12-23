import { ApiError, api } from "../lib/api.ts";

export type ChatAction = { type: "navigate"; to: string; label: string };

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  action: ChatAction | null;
  createdAt: string;
};

export type StreamEvent =
  | { type: "token"; text: string }
  | { type: "action"; action: ChatAction }
  | { type: "done"; message: ChatMessage }
  | { type: "error"; error: string };

export function fetchHistory(): Promise<ChatMessage[]> {
  return api<ChatMessage[]>("/coach/messages");
}

export function clearHistory(): Promise<null> {
  return api<null>("/coach/messages", { method: "DELETE" });
}

// Invia un messaggio e legge la risposta riga per riga, man mano che arriva
export async function streamChat(message: string, onEvent: (event: StreamEvent) => void): Promise<void> {
  const res = await fetch("/api/coach/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });

  if (!res.ok || !res.body) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(res.status, data?.error ?? `Errore ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let newline = buffer.indexOf("\n");
    while (newline >= 0) {
      const line = buffer.slice(0, newline).trim();
      buffer = buffer.slice(newline + 1);
      newline = buffer.indexOf("\n");
      if (line) onEvent(JSON.parse(line) as StreamEvent);
    }
  }
}
