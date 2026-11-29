import { Link } from "react-router";
import { useAuth } from "../auth/useAuth.ts";
import form from "../styles/forms.module.css";
import styles from "./SettingsPage.module.css";

const SEX_LABEL = { M: "Maschio", F: "Femmina" } as const;

export function SettingsPage() {
  const { state, logout } = useAuth();
  if (state.status !== "authenticated") return null;
  const { user, profile } = state;

  return (
    <section>
      <h1 className={styles.title}>Impostazioni</h1>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Account</h2>
        <dl className={styles.list}>
          <dt>Nome</dt>
          <dd>{user.displayName}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
        </dl>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Profilo fisico</h2>
        {profile && (
          <dl className={styles.list}>
            <dt>Nascita</dt>
            <dd>{new Date(profile.birthDate).toLocaleDateString("it-IT")}</dd>
            <dt>Sesso</dt>
            <dd>{SEX_LABEL[profile.sex]}</dd>
            <dt>Altezza</dt>
            <dd>{profile.heightCm} cm</dd>
            <dt>FC riposo</dt>
            <dd>{profile.restingHr ? `${profile.restingHr} bpm` : "—"}</dd>
            <dt>FC massima</dt>
            <dd>{profile.maxHr ? `${profile.maxHr} bpm` : "stimata"}</dd>
          </dl>
        )}
        <Link to="/profilo" className={form.buttonSecondary}>
          Modifica profilo
        </Link>
      </div>

      <button type="button" className={styles.logout} onClick={() => void logout()}>
        Esci da BluFit
      </button>
    </section>
  );
}