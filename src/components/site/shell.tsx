import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, X } from "lucide-react";
import { instagram } from "@/lib/site-data";

const linkedin = "https://www.linkedin.com/in/agustingonzalezlartigue/";
const behance = "https://www.behance.net/agustinglartigue";

// Orden y textos del menú. "match" marca la página actual con aria-current.
const menuLinks = [
  { href: "/", label: "Inicio", match: (p: string) => p === "/" },
  { href: "/servicios", label: "Servicios", match: (p: string) => p.startsWith("/servicios") },
  { href: "/#filosofia", label: "Filosofía", match: () => false },
  { href: "/trabajos", label: "Portfolio", match: (p: string) => p.startsWith("/trabajos") },
  { href: "/contacto", label: "Hablemos", match: (p: string) => p === "/contacto" },
];

function MusicButton({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      className={`music-toggle${playing ? " is-playing" : ""}`}
      aria-label={playing ? "Pausar música de fondo" : "Activar música de fondo"}
      aria-pressed={playing}
      onClick={onToggle}
    >
      <span className="eq-bars" aria-hidden="true">
        <span className="eq-bar" />
        <span className="eq-bar" />
        <span className="eq-bar" />
        <span className="eq-bar" />
        <span className="eq-bar" />
      </span>
    </button>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const path = useRouterState({ select: (state) => state.location.pathname });
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const wasOpen = useRef(false);
  const close = () => setOpen(false);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => {
          setPlaying(true);
          try {
            sessionStorage.setItem("musicPlaying", "true");
          } catch {
            /* sin acceso a sessionStorage */
          }
        })
        .catch(() => setPlaying(false));
    } else {
      audio.pause();
      setPlaying(false);
      try {
        sessionStorage.setItem("musicPlaying", "false");
      } catch {
        /* sin acceso a sessionStorage */
      }
    }
  };

  // La música sigue sonando entre páginas: se guarda el estado antes de salir y se retoma al volver.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    let wasPlaying = false;
    let savedTime = 0;
    try {
      wasPlaying = sessionStorage.getItem("musicPlaying") === "true";
      savedTime = Number.parseFloat(sessionStorage.getItem("musicTime") ?? "0") || 0;
    } catch {
      /* sin acceso a sessionStorage */
    }
    if (wasPlaying) {
      const resume = () => {
        if (savedTime > 0) audio.currentTime = savedTime;
        audio
          .play()
          .then(() => setPlaying(true))
          .catch(() => setPlaying(false));
      };
      audio.preload = "auto";
      audio.addEventListener("loadedmetadata", resume, { once: true });
      audio.load();
    }
    const save = () => {
      try {
        sessionStorage.setItem("musicPlaying", String(!audio.paused));
        sessionStorage.setItem("musicTime", String(audio.currentTime || 0));
      } catch {
        /* sin acceso a sessionStorage */
      }
    };
    window.addEventListener("pagehide", save);
    return () => window.removeEventListener("pagehide", save);
  }, []);

  // Mientras el menú está abierto: se bloquea el scroll de la página.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Esc cierra, y el foco del teclado queda adentro del menú.
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>("a[href], button");
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Al cerrar el menú (y solo si estuvo abierto), el foco vuelve al botón que lo abrió.
  // Nunca se enfoca al cargar la página, así no aparece el marco negro alrededor del botón.
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      return;
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      toggleRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  return (
    <>
      <header className="site-header">
        <a href="/" className="brand-mark" aria-label="DISAINER, inicio">
          <img className="brand-logo" src="/images/logo.png" alt="DISAINER" />
        </a>
        <div className="header-controls">
          <MusicButton playing={playing} onToggle={toggleMusic} />
          <button
            ref={toggleRef}
            type="button"
            className="menu-toggle"
            aria-label="Abrir menú"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen(true)}
          >
            <span className="menu-bars" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>
      <noscript>
        <nav className="mobile-nav" aria-label="Navegación sin JavaScript">
          <a href="/servicios">Servicios</a>
          <a href="/#filosofia">Filosofía</a>
          <a href="/trabajos">Portfolio</a>
          <a href="/contacto">Hablemos</a>
        </nav>
      </noscript>
      <audio ref={audioRef} loop preload="none">
        <source src="/sound/sound-web.mp3" type="audio/mpeg" />
      </audio>
      <div
        id="site-menu"
        ref={panelRef}
        className="menu-panel"
        data-open={open}
        inert={!open}
        role="dialog"
        aria-modal="true"
        aria-label="Menú principal"
      >
        <div className="menu-top">
          <div className="menu-bar">
            <a href="/" className="brand-mark" aria-label="DISAINER, inicio" onClick={close}>
              <img className="brand-logo" src="/images/logo.png" alt="DISAINER" />
            </a>
            <div className="header-controls">
              <MusicButton playing={playing} onToggle={toggleMusic} />
              <button
                ref={closeRef}
                type="button"
                className="menu-toggle"
                aria-label="Cerrar menú"
                onClick={close}
              >
                <X size={32} strokeWidth={2.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <nav className="menu-rows" aria-label="Navegación principal">
          {menuLinks.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              className="menu-row"
              style={{ "--i": i } as CSSProperties}
              aria-current={link.match(path) ? "page" : undefined}
              onClick={close}
            >
              <span className="menu-row-text">
                {link.label}
                {i === menuLinks.length - 1 && <ArrowUpRight size={26} aria-hidden="true" />}
              </span>
            </a>
          ))}
        </nav>
        <div className="menu-foot">
          <p className="menu-follow">Seguime</p>
          <div className="menu-social">
            <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              in
            </a>
            <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a href={behance} target="_blank" rel="noopener noreferrer" aria-label="Behance">
              Be
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <a href="/" className="brand-mark" aria-label="DISAINER, inicio">
        <img className="brand-logo" src="/images/logo.png" alt="DISAINER" />
      </a>
      <p>© DISAINER · Agustín González Lartigue</p>
      <div className="footer-links">
        <a href="/servicios">Servicios</a>
        <a href="/trabajos">Portfolio</a>
        <a href={instagram} target="_blank" rel="noopener noreferrer">
          Instagram ↗
        </a>
        <a href="/contacto">Contacto ↗</a>
        <span>Zárate, Buenos Aires, AR</span>
      </div>
    </footer>
  );
}
