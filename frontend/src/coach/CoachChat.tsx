import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, RotateCcw, Send, X } from "lucide-react";
import { Avatar } from "../avatar/Avatar.tsx";
import { cls } from "../lib/cls.ts";
import { useOnlineStatus } from "../lib/useOnlineStatus.ts";
import form from "../styles/forms.module.css";
import type { ChatAction } from "./chatApi.ts";
import { useCoachChat } from "./useCoachChat.ts";
import { useCoachSettings } from "./useCoachSettings.ts";
import styles from "./CoachChat.module.css";

const SUGGESTIONS = [
  "Come calcolo le mie zone di frequenza cardiaca?",
  "Dove trovo i miei record?",
  "Quanto recupero tra due sedute di qualità?",
];

type Props = {
  compact?: boolean; // dentro il pannello
  onClose?: () => void;
};

export function CoachChat({ compact = false, onClose }: Props) {
  const { settings } = useCoachSettings();
  const { messages, loading, streaming, error, send, reset } = useCoachChat();
  const online = useOnlineStatus();
  const navigate = useNavigate();
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  // Ogni nuovo pezzo di testo → scorro in fondo
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  function submit(text: string) {
    if (!text.trim() || streaming || !online) return;
    setDraft("");
    void send(text);
  }

  function go(action: ChatAction) {
    navigate(action.to);
    onClose?.();
  }

  const status = streaming ? "sta scrivendo…" : online ? "online" : "offline";

  return (
    <div className={cls(styles.chat, compact && styles.compact)}>
      <header className={styles.header}>
        <span className={styles.head}>
          <Avatar config={settings.avatar} crop="head" size={40} animated={false} title={settings.name} />
        </span>
        <div className={styles.who}>
          <strong>{settings.name}</strong>
          <span>Coach · {status}</span>
        </div>
        <button
          type="button"
          className={styles.iconButton}
          onClick={() => void reset()}
          disabled={streaming || messages.length === 0}
          aria-label="Nuova chat"
          title="Nuova chat"
        >
          <RotateCcw size={18} />
        </button>
        {onClose && (
          <button type="button" className={styles.iconButton} onClick={onClose} aria-label="Chiudi chat">
            <X size={20} />
          </button>
        )}
      </header>

      <div className={styles.messages} aria-live="polite">
        {loading && <p className={styles.hint}>Carico la conversazione…</p>}

        {!loading && messages.length === 0 && (
          <div className={styles.empty}>
            <p>Chiedimi di allenamento, recupero o di come usare BluFit.</p>
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className={styles.suggestion}
                disabled={!online || streaming}
                onClick={() => submit(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {messages.map((message) => {
          const action = message.action;
          return (
            <div key={message.id} className={cls(styles.msg, message.role === "user" ? styles.user : styles.coach)}>
              {message.content ? (
                <p className={styles.text}>{message.content}</p>
              ) : (
                <span className={styles.typing} aria-label="Sta scrivendo">
                  <i />
                  <i />
                  <i />
                </span>
              )}
              {action && (
                <button type="button" className={styles.action} onClick={() => go(action)}>
                  {action.label} <ArrowRight size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}

        {error && (
          <p className={form.error} role="alert">
            {error}
          </p>
        )}
        <div ref={endRef} />
      </div>

      <form
        className={styles.composer}
        onSubmit={(event) => {
          event.preventDefault();
          submit(draft);
        }}
      >
        <textarea
          className={styles.input}
          rows={1}
          value={draft}
          placeholder={online ? `Scrivi a ${settings.name}…` : "Sei offline: la chat tornerà con la rete"}
          disabled={!online}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            // Invio = manda, Maiusc + Invio = a capo
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit(draft);
            }
          }}
        />
        <button
          type="submit"
          className={styles.send}
          disabled={!online || streaming || !draft.trim()}
          aria-label="Invia"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}
