import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { Avatar } from "../avatar/Avatar.tsx";
import { CoachChat } from "../coach/CoachChat.tsx";
import { useCoachSettings } from "../coach/useCoachSettings.ts";
import styles from "./CoachLauncher.module.css";

export function CoachLauncher() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { settings } = useCoachSettings();

  // Cambio pagina → chiudo il pannello
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Esc → chiudo
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Nella pagina della chat il pulsante non serve
  if (pathname === "/coach") return null;

  return (
    <>
      {!open && (
        <button
          type="button"
          className={styles.fab}
          onClick={() => setOpen(true)}
          aria-label={`Chatta con ${settings.name}`}
        >
          <Avatar config={settings.avatar} crop="head" size={56} animated={false} title={settings.name} />
        </button>
      )}

      {open && (
        <div className={styles.overlay} onClick={() => setOpen(false)}>
          <div
            className={styles.panel}
            role="dialog"
            aria-label={`Chat con ${settings.name}`}
            onClick={(event) => event.stopPropagation()}
          >
            <CoachChat compact onClose={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
