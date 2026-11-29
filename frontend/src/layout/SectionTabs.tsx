import { NavLink, useLocation } from "react-router";
import { findSection } from "./navigation.ts";
import { cls } from "../lib/cls.ts";
import styles from "./SectionTabs.module.css";

export function SectionTabs() {
  const { pathname } = useLocation();
  const section = findSection(pathname);

  // Niente pillole se la sezione ha una sola pagina (o nessuna)
  if (!section?.items || section.items.length < 2) return null;

  return (
    <nav className={styles.tabs} aria-label={`Sottosezioni di ${section.label}`}>
      {section.items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end
          className={({ isActive }) => cls(styles.tab, isActive && styles.active)}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}