import { useState } from "react";
import { Navigate } from "react-router";
import { useAuth } from "../auth/useAuth.ts";
import { ApiError } from "../lib/api.ts";
import page from "./AuthPage.module.css";
import form from "../styles/forms.module.css";

export function LoginPage() {
  const { state, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Già collegato? Vai direttamente all'app
  if (state.status === "authenticated") return <Navigate to="/" replace />;

  async function handleLogin() {
    setError(null);
    setBusy(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Server non raggiungibile");
      setBusy(false);
    }
  }

  return (
    <div className={page.page}>
      <div className={page.card}>
        <div className={page.brand}>
          Blu<span>Fit</span>
        </div>
        <h1 className={page.title}>Accedi</h1>
        <p className={page.subtitle}>Bentornato! Inserisci le tue credenziali.</p>

        <form
          className={form.form}
          onSubmit={(event) => {
            event.preventDefault();
            void handleLogin();
          }}
        >
          <label className={form.field}>
            <span className={form.label}>Email</span>
            <input
              className={form.input}
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label className={form.field}>
            <span className={form.label}>Password</span>
            <input
              className={form.input}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {error && (
            <p className={form.error} role="alert">
              {error}
            </p>
          )}

          <button className={form.button} type="submit" disabled={busy}>
            {busy ? "Accesso in corso…" : "Accedi"}
          </button>
        </form>
      </div>
    </div>
  );
}