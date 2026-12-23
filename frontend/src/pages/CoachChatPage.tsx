import { CoachChat } from "../coach/CoachChat.tsx";
import styles from "./CoachChatPage.module.css";

export function CoachChatPage() {
  return (
    <section className={styles.page}>
      <CoachChat />
    </section>
  );
}
