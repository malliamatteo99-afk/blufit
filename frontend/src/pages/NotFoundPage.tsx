import { Link } from "react-router";
import styles from "./PlaceholderPage.module.css";

export function NotFoundPage() {
  return (
    <section>
      <h1 className={styles.title}>Pagina non trovata</h1>
      <p className={styles.text}>
        Questo indirizzo non esiste. <Link to="/" className={styles.link}>Torna alla Home</Link>
      </p>
    </section>
  );
}