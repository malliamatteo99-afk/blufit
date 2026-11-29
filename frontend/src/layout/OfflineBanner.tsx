import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "../lib/useOnlineStatus.ts";
import styles from "./OfflineBanner.module.css";

export function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;

  return (
    <div className={styles.banner} role="status">
      <WifiOff size={16} aria-hidden="true" />
      Sei offline: stai vedendo l'ultima versione salvata.
    </div>
  );
}