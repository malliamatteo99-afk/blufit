import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { ChevronDown, CircleUser } from "lucide-react";
import { NAV_SECTIONS, findSection } from "./navigation.ts";
import { cls } from "../lib/cls.ts";
import styles from "./TopBar.module.css";

export function TopBar() {
  const [openSection, setOpenSection] = useState<string | null>(null);
  const barRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const current = findSection(pathname);

  // Cambio pagina → chiudo la tendina
  useEffect(() => {
    setOpenSection(null);
  }, [pathname]);

  // Click fuori dalla barra o tasto Esc → chiudo
  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (barRef.current && !barRef.current.contains(event.target as Node)) {
        setOpenSection(null);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenSection(null);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <header className={styles.bar} ref={barRef}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          Blu<span>Fit</span>
        </Link>

        <nav className={styles.nav} aria-label="Navigazione principale">
          <ul className={styles.sections}>
            {NAV_SECTIONS.map((section) => {
              const Icon = section.icon;
              const active = current?.label === section.label;

              // Sezione senza sottovoci: semplice link
              if (!section.items) {
                return (
                  <li key={section.label}>
                    <Link to={section.to} className={cls(styles.trigger, active && styles.active)}>
                      <Icon size={18} aria-hidden="true" />
                      {section.label}
                    </Link>
                  </li>
                );
              }

              // Sezione con tendina
              const isOpen = openSection === section.label;
              return (
                <li key={section.label} className={styles.section}>
                  <button
                    type="button"
                    className={cls(styles.trigger, active && styles.active)}
                    aria-expanded={isOpen}
                    onClick={() => setOpenSection(isOpen ? null : section.label)}
                  >
                    <Icon size={18} aria-hidden="true" />
                    {section.label}
                    <ChevronDown
                      size={16}
                      aria-hidden="true"
                      className={cls(styles.chevron, isOpen && styles.chevronOpen)}
                    />
                  </button>

                  {isOpen && (
                    <ul className={styles.menu}>
                      {section.items.map((item) => (
                        <li key={item.to}>
                          <NavLink
                            to={item.to}
                            end
                            className={({ isActive }) =>
                              cls(styles.menuLink, isActive && styles.menuLinkActive)
                            }
                          >
                            {item.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <Link to="/impostazioni" className={styles.user} aria-label="Impostazioni">
          <CircleUser size={22} />
        </Link>
      </div>
    </header>
  );
}