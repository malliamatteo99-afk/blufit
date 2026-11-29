import { Link, useLocation } from "react-router";
import { NAV_SECTIONS, findSection } from "./navigation.ts";
import { cls } from "../lib/cls.ts";
import styles from "./BottomNav.module.css";

export function BottomNav() {
  const { pathname } = useLocation();
  const current = findSection(pathname);

  return (
    <nav className={styles.bar} aria-label="Navigazione principale">
      {NAV_SECTIONS.map((section) => {
        const Icon = section.icon;
        const active = current?.label === section.label;
        return (
          <Link
            key={section.label}
            to={section.to}
            className={cls(styles.tab, active && styles.active)}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={22} aria-hidden="true" />
            <span>{section.shortLabel ?? section.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}