import { Link } from "react-router";
import { MessageCircle } from "lucide-react";
import { Avatar } from "../avatar/Avatar.tsx";
import { useCoachSettings } from "./useCoachSettings.ts";
import { START_SUGGESTIONS, dayLine, greeting } from "./briefing.ts";
import styles from "./CoachCard.module.css";

export function CoachCard({ userName }: { userName: string }) {
  const { settings } = useCoachSettings();

  return (
    <section className={styles.card} aria-label={`Il tuo coach ${settings.name}`}>
      <Link to="/coach/avatar" className={styles.avatar} aria-label="Personalizza il coach">
        <Avatar config={settings.avatar} mood="felice" size={190} title={settings.name} />
      </Link>

      <div className={styles.bubble}>
        <p className={styles.hello}>
          {greeting()}, {userName}! Sono <strong>{settings.name}</strong>, il tuo coach.
        </p>
        <p className={styles.line}>{dayLine()}</p>

        <p className={styles.label}>Cosa possiamo fare:</p>
        <div className={styles.chips}>
          {START_SUGGESTIONS.map((suggestion) => (
            <Link key={suggestion.to} to={suggestion.to} className={styles.chip}>
              {suggestion.label}
            </Link>
          ))}
        </div>

        <Link to="/coach" className={styles.chat}>
          <MessageCircle size={18} aria-hidden="true" />
          Chatta con {settings.name}
        </Link>
      </div>
    </section>
  );
}