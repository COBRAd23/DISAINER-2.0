import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type RefObject,
} from "react";
import { useRouter, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, ChevronUp, X } from "lucide-react";
import {
  burstPath,
  clipValue,
  easeInOutCubic,
  easeOutCubic,
  InkTween,
  linear,
  radialFrontPath,
  revealPath,
} from "@/lib/ink-front";
import { InkEngine } from "@/lib/hero-ink";
import { policies } from "@/lib/policies-data";
import { instagram } from "@/lib/site-data";
import { useInkReveal } from "@/lib/use-ink-reveal";

const linkedin = "https://www.linkedin.com/in/agustingonzalezlartigue/";
const behance = "https://www.behance.net/agustinglartigue";

// Orden y textos del menú. "match" marca la página actual con aria-current.
const menuLinks = [
  { href: "/", label: "Inicio", match: (p: string) => p === "/" },
  { href: "/servicios", label: "Servicios", match: (p: string) => p.startsWith("/servicios") },
  { href: "/filosofia", label: "Filosofía", match: (p: string) => p === "/filosofia" },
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

const eqBars = [0, 1, 2, 3, 4];
const hiddenInk = "inset(0 100% 0 0)";

// Copia "en negativo" del menú (fondo negro, todo en blanco). Va encima del menú de verdad y solo se
// ve donde pasa la tinta del mouse: ahí el fondo se vuelve negro y los títulos pasan a blanco.
// No se puede enfocar ni leer con lector de pantalla: es solo el efecto.
function MenuInkCopy({
  layerRef,
  playing,
  withImage,
}: {
  layerRef: RefObject<HTMLDivElement | null>;
  playing: boolean;
  withImage: boolean;
}) {
  return (
    <div
      ref={layerRef}
      className={`menu-ink-layer${withImage ? " has-image" : ""}`}
      aria-hidden="true"
      inert
    >
      <div className="menu-top">
        <div className="menu-bar">
          <span className="brand-mark">
            <img className="brand-logo" src="/images/logo.png" alt="" />
          </span>
          <div className="header-controls">
            <span className={`music-toggle${playing ? " is-playing" : ""}`}>
              <span className="eq-bars">
                {eqBars.map((n) => (
                  <span key={n} className="eq-bar" />
                ))}
              </span>
            </span>
            <span className="menu-toggle">
              <X size={32} strokeWidth={2.5} />
            </span>
          </div>
        </div>
      </div>
      <div className="menu-rows">
        {menuLinks.map((link, i) => (
          <span key={link.href} className="menu-row" style={{ "--i": i } as CSSProperties}>
            <span className="menu-row-text">
              {link.label}
              {i === menuLinks.length - 1 && <ArrowUpRight size={26} />}
            </span>
          </span>
        ))}
      </div>
      <div className="menu-foot">
        <p className="menu-follow">Seguime</p>
        <div className="menu-social">
          <a>in</a>
          <a>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </a>
          <a>Be</a>
        </div>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  // La foto del menú se descarga recién cuando el mouse se acerca al botón (o se abre el menú).
  const [warm, setWarm] = useState(false);
  const path = useRouterState({ select: (state) => state.location.pathname });
  const hash = useRouterState({ select: (state) => state.location.hash }).replace(/^#/, "");
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const inkLayerRef = useRef<HTMLDivElement>(null);
  const burstRef = useRef<HTMLDivElement>(null);
  const burstTitleRef = useRef<HTMLSpanElement>(null);
  const burstOrigin = useRef({ x: 0, y: 0, cover: 0 });
  const covering = useRef<InkTween | null>(null);
  const revealing = useRef<InkTween | null>(null);
  const pending = useRef<{ pathname: string; hash: string; timer: number } | null>(null);
  const menuTween = useRef<InkTween | null>(null);
  const origin = useRef({ x: 0, y: 0 });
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

  // El menú se abre como tinta que se esparce desde el botón: primero avanza la mancha negra y
  // un poquito después la sigue el menú. Al cerrar, retrocede en el orden inverso.
  useEffect(() => {
    const panel = panelRef.current;
    const content = contentRef.current;
    if (!panel || !content) return;
    const delay = 0.24;
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const hidden = "inset(0 0 100% 0)";
    const tween = new InkTween((t) => {
      const w = panel.clientWidth;
      const h = panel.clientHeight;
      const { x, y } = origin.current;
      const cover = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
      const a = easeInOutCubic(clamp(t / (1 - delay)));
      const b = easeInOutCubic(clamp((t - delay) / (1 - delay)));
      panel.style.clipPath = clipValue(radialFrontPath(x, y, cover, a, 7.3), a, hidden);
      content.style.clipPath = clipValue(radialFrontPath(x, y, cover, b, 11.9), b, hidden);
    }, linear);
    menuTween.current = tween;
    return () => {
      tween.cancel();
      menuTween.current = null;
    };
  }, []);

  useEffect(() => {
    const tween = menuTween.current;
    const panel = panelRef.current;
    const content = contentRef.current;
    if (!tween || !panel || !content) return;
    if (open) {
      const box = toggleRef.current?.getBoundingClientRect();
      origin.current = box
        ? { x: box.left + box.width / 2, y: box.top + box.height / 2 }
        : { x: panel.clientWidth - 40, y: 40 };
      tween.to(1, 1000);
    } else {
      tween.to(0, 700, () => {
        panel.style.clipPath = "";
        content.style.clipPath = "";
      });
    }
  }, [open]);

  // Con el menú abierto, la tinta del hero sigue al mouse por todo el menú: donde pasa, descubre
  // la copia en negativo (fondo negro, títulos blancos). Solo con mouse y sin "reducir movimiento".
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const layer = inkLayerRef.current;
    if (!panel || !layer || typeof window.matchMedia !== "function") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return;
    const engine = new InkEngine(ctx, { gridWidth: 120, dyeScale: 2 });
    engine.setPathSink((d) => {
      layer.style.clipPath = d ? `path(evenodd, '${d}')` : hiddenInk;
    });
    let raf = 0;
    let running = false;
    const frame = (t: number) => {
      raf = 0;
      if (engine.step(t)) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    };
    const wake = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = panel.getBoundingClientRect();
      engine.pointer(event.clientX - box.left, event.clientY - box.top, performance.now());
      wake();
    };
    const fit = () => engine.resize(panel.clientWidth, panel.clientHeight);
    fit();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", fit);
      layer.style.clipPath = "";
    };
  }, [open]);

  // Explosión de tinta al elegir un título: cubre la pantalla desde el título (que queda en blanco
  // encima) y, cuando ya cargó la página nueva, se abre un agujero con la misma forma desde ese punto.
  useEffect(() => {
    const el = burstRef.current;
    if (!el) return;
    const cover = new InkTween((p) => {
      const { x, y, cover: c } = burstOrigin.current;
      el.style.clipPath =
        p >= 0.999
          ? "none"
          : p <= 0.001
            ? hiddenInk
            : `path(evenodd, '${burstPath(x, y, c, p, 3.7)}')`;
    }, easeOutCubic);
    const reveal = new InkTween((p) => {
      const { x, y, cover: c } = burstOrigin.current;
      el.style.clipPath =
        p >= 0.999
          ? hiddenInk
          : p <= 0.001
            ? "none"
            : `path(evenodd, '${revealPath(el.clientWidth, el.clientHeight, x, y, c, p, 8.1)}')`;
    }, easeInOutCubic);
    covering.current = cover;
    revealing.current = reveal;
    return () => {
      cover.cancel();
      reveal.cancel();
      covering.current = null;
      revealing.current = null;
    };
  }, []);

  // Cuando la página nueva ya está: se lleva a su lugar y la tinta se abre para mostrarla.
  const arrive = () => {
    const wait = pending.current;
    if (!wait) return;
    window.clearTimeout(wait.timer);
    pending.current = null;
    if (wait.hash) {
      let tries = 0;
      const find = () => {
        const target = document.getElementById(wait.hash);
        if (target) target.scrollIntoView({ block: "start" });
        else if (tries++ < 30) requestAnimationFrame(find);
      };
      find();
    } else {
      window.scrollTo(0, 0);
    }
    const title = burstTitleRef.current;
    if (title) title.style.opacity = "0";
    window.setTimeout(() => {
      revealing.current?.to(1, 1000, () => {
        const el = burstRef.current;
        if (!el) return;
        el.classList.remove("is-playing");
        el.style.clipPath = hiddenInk;
        if (title) title.style.opacity = "1";
      });
    }, 220);
  };

  useEffect(() => {
    const wait = pending.current;
    if (!wait || path !== wait.pathname) return;
    if (wait.hash && hash !== wait.hash) return;
    arrive();
  }, [path, hash]);

  const choose = (event: MouseEvent<HTMLAnchorElement>, link: (typeof menuLinks)[number]) => {
    // Con ctrl, cmd, shift o clic del medio se deja que el navegador haga lo suyo.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      close();
      return;
    }
    event.preventDefault();
    // Si ya estás en esa página, solo se cierra el menú.
    if (link.match(path)) {
      close();
      if (link.href === "/") window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = new URL(link.href, window.location.origin);
    const wanted = { pathname: target.pathname, hash: target.hash.replace(/^#/, "") };
    const go = () => {
      close();
      pending.current = {
        ...wanted,
        // Si por algo la navegación interna no llegara, se hace la normal.
        timer: window.setTimeout(() => window.location.assign(link.href), 2500),
      };
      router.history.push(link.href);
      if (path === wanted.pathname && (!wanted.hash || hash === wanted.hash)) arrive();
    };
    const el = burstRef.current;
    const cover = covering.current;
    const reduced =
      typeof window.matchMedia !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || !cover || reduced) {
      go();
      return;
    }
    const label = event.currentTarget.querySelector<HTMLElement>(".menu-row-text");
    const box = (label ?? event.currentTarget).getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    burstOrigin.current = {
      x,
      y,
      cover: Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)),
    };
    const title = burstTitleRef.current;
    if (title && label) {
      const style = window.getComputedStyle(label);
      title.textContent = link.label;
      title.style.left = `${box.left}px`;
      title.style.top = `${box.top}px`;
      title.style.fontFamily = style.fontFamily;
      title.style.fontSize = style.fontSize;
      title.style.fontWeight = style.fontWeight;
      title.style.letterSpacing = style.letterSpacing;
      title.style.opacity = "1";
    }
    el.classList.add("is-playing");
    cover.set(0);
    cover.to(1, 700, go);
  };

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
            onPointerEnter={() => setWarm(true)}
            onFocus={() => setWarm(true)}
            onClick={() => {
              setWarm(true);
              setOpen(true);
            }}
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
        <div ref={contentRef} className="menu-content">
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
                onClick={(event) => choose(event, link)}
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
          <MenuInkCopy layerRef={inkLayerRef} playing={playing} withImage={warm} />
        </div>
      </div>
      <div ref={burstRef} className="ink-burst" aria-hidden="true">
        <span ref={burstTitleRef} className="ink-burst-title" />
      </div>
    </>
  );
}
const footerLinks = [
  { href: "/", label: "Inicio" },
  { href: "/filosofia", label: "Filosofía" },
  { href: "/servicios", label: "Servicios" },
  { href: "/trabajos", label: "Portfolio" },
];

const footerYear = new Date().getFullYear();

// Flecha para volver arriba: aparece al bajar y se ve bien sobre fondo claro y oscuro.
function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      className={`to-top${visible ? " is-visible" : ""}`}
      aria-label="Volver arriba"
      tabIndex={visible ? 0 : -1}
      onClick={() => {
        const reduce =
          typeof window.matchMedia === "function" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
    >
      <ChevronUp size={22} strokeWidth={2.4} aria-hidden="true" />
    </button>
  );
}

// Tinta del mouse sobre el footer: más fina que en el hero, porque el footer es ancho y bajo.
const footerInk = { gridWidth: 130, dyeScale: 2, radius: 0.04, inkRadius: 0.026 };

// El contenido del footer. Se dibuja dos veces: el real y una copia en negativo (fondo negro, todo en
// blanco) que queda encima y solo se ve donde pasa la tinta del mouse.
function FooterPane({ copy = false }: { copy?: boolean }) {
  return (
    <div className="footer-pane">
      <div className="footer-grid">
        <div className="footer-brand">
          <a
            href={copy ? undefined : "/"}
            className="footer-wordmark"
            aria-label={copy ? undefined : "DISAINER, inicio"}
          >
            DISAINER
          </a>
          <p>
            Elevando marcas mediante el diseño estratégico y la tecnología. Innovación que genera
            resultados.
          </p>
          <p className="footer-place">Zárate, Buenos Aires, Argentina</p>
        </div>
        <nav className="footer-col" aria-label={copy ? undefined : "Enlaces"}>
          <h2 className="footer-title">Enlaces</h2>
          <ul>
            {footerLinks.map((link) => (
              <li key={link.href}>
                <a href={copy ? undefined : link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <nav className="footer-col" aria-label={copy ? undefined : "Políticas"}>
          <h2 className="footer-title">Políticas</h2>
          <ul>
            {policies.map((policy) => (
              <li key={policy.slug}>
                <a href={copy ? undefined : `/politicas/${policy.slug}`}>{policy.title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="footer-col">
          <h2 className="footer-title">Hablamos</h2>
          <ul>
            <li>
              <a href={copy ? undefined : "/contacto"}>Contacto</a>
            </li>
          </ul>
        </div>
        <div className="footer-col footer-social">
          <h2 className="footer-title">Seguime</h2>
          <div className="social-links">
            <a
              href={copy ? undefined : linkedin}
              target={copy ? undefined : "_blank"}
              rel={copy ? undefined : "noopener noreferrer"}
              aria-label={copy ? undefined : "LinkedIn"}
            >
              in
            </a>
            <a
              href={copy ? undefined : instagram}
              target={copy ? undefined : "_blank"}
              rel={copy ? undefined : "noopener noreferrer"}
              aria-label={copy ? undefined : "Instagram"}
            >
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
            <a
              href={copy ? undefined : behance}
              target={copy ? undefined : "_blank"}
              rel={copy ? undefined : "noopener noreferrer"}
              aria-label={copy ? undefined : "Behance"}
            >
              Bē
            </a>
          </div>
        </div>
      </div>
      <p className="footer-bottom">© {footerYear} IMDisainer. Todos los derechos reservados.</p>
      <div className="footer-giant" aria-hidden="true">
        <span>DISAINER</span>
      </div>
    </div>
  );
}

export function SiteFooter() {
  const layerRef = useRef<HTMLDivElement>(null);
  useInkReveal(layerRef, footerInk);
  return (
    <>
      <footer className="site-footer">
        <FooterPane />
        <div className="footer-ink" ref={layerRef} aria-hidden="true" inert>
          <FooterPane copy />
        </div>
      </footer>
      <BackToTop />
    </>
  );
}
