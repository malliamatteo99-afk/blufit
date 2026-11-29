import styles from "./PlaceholderPage.module.css";

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <section>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.text}>Sezione in costruzione.</p>
    </section>
  );
}