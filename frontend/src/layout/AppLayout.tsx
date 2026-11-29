import { Outlet } from "react-router";
import { TopBar } from "./TopBar.tsx";
import { OfflineBanner } from "./OfflineBanner.tsx";
import { BottomNav } from "./BottomNav.tsx";
import { SectionTabs } from "./SectionTabs.tsx";
import styles from "./AppLayout.module.css";

export function AppLayout() {
  return (
    <div className={styles.shell}>
      <TopBar />
      <OfflineBanner />
      <main className={styles.main}>
        <SectionTabs />
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}