const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://localhost:11434";
export const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "qwen3:8b";

export type OllamaToolCall = {
  function: { name: string; arguments: Record<string, unknown> };
};

export type OllamaMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  tool_calls?: OllamaToolCall[];
  tool_name?: string;
};

export type OllamaTool = {
  type: "function";
  function: { name: string; description: string; parameters: Record<string, unknown> };
};

export type StreamPart = { type: "text"; text: string } | { type: "tool"; call: OllamaToolCall };

type OllamaChunk = {
  message?: { content?: string; tool_calls?: OllamaToolCall[] };
  done?: boolean;
  error?: string;
};

// Ollama risponde con una riga JSON per ogni pezzo ("NDJSON"): le leggo man mano che arrivano
export async function* chatStream(
  messages: OllamaMessage[],
  tools: OllamaTool[],
  signal: AbortSignal,
): AsyncGenerator<StreamPart> {
  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages,
      tools,
      stream: true,
      think: false, // niente "ragionamento" visibile: risposte più rapide
      keep_alive: "30m", // il modello resta in memoria 30 minuti dopo l'ultima domanda
      options: { temperature: 0.4, num_ctx: 8192 },
    }),
    signal,
  });

  if (!res.ok || !res.body) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Ollama ha risposto ${res.status}: ${detail}`);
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
      if (!line) continue;

      const chunk = JSON.parse(line) as OllamaChunk;
      if (chunk.error) throw new Error(chunk.error);
      if (chunk.message?.content) yield { type: "text", text: chunk.message.content };
      for (const call of chunk.message?.tool_calls ?? []) yield { type: "tool", call };
    }
  }
}
