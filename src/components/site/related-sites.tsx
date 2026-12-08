import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { RelatedTiles, type TileItem } from "@/components/site/related";
import { clipValue, easeInOutCubic, InkTween, radialFrontPath } from "@/lib/ink-front";
import { useCopy } from "@/lib/copy";
import { useLang } from "@/lib/i18n";
import { getWebProjects } from "@/lib/localized";
import type { WebProject } from "@/lib/web-projects";

const hidden = "inset(0 100% 0 0)";

// Ventana con el sitio real adentro: se abre como tinta que se esparce desde donde hiciste clic.
// El sitio se puede navegar sin salir de esta página.
function SiteViewer({
  site,
  origin,
  onClose,
}: {
  site: WebProject | null;
  origin: { x: number; y: number };
  onClose: () => void;
}) {
  const t = useCopy();
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const tween = useRef<InkTween | null>(null);
  const originRef = useRef(origin);
  // Mientras la ventana se cierra se sigue mostrando el último sitio.
  const [shown, setShown] = useState<WebProject | null>(null);
  originRef.current = origin;

  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;
    const t = new InkTween((p) => {
      const { x, y } = originRef.current;
      const cover = Math.hypot(Math.max(x, el.clientWidth - x), Math.max(y, el.clientHeight - y));
      el.style.clipPath = clipValue(radialFrontPath(x, y, cover, p, 5.3), p, hidden);
    }, easeInOutCubic);
    tween.current = t;
    return () => {
      t.cancel();
      tween.current = null;
    };
  }, []);

  useEffect(() => {
    const t = tween.current;
    if (site) {
      setShown(site);
      t?.to(1, 800);
      document.body.style.overflow = "hidden";
      const id = window.setTimeout(() => closeRef.current?.focus(), 60);
      return () => {
        window.clearTimeout(id);
        document.body.style.overflow = "";
      };
    }
    t?.to(0, 600, () => setShown(null));
    return undefined;
  }, [site]);

  useEffect(() => {
    if (!site) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [site, onClose]);

  return (
    <div
      ref={overlayRef}
      className={`site-viewer${shown ? " is-visible" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={shown ? t.sites.dialog(shown.name) : t.sites.dialogEmpty}
      aria-hidden={shown ? undefined : true}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {shown && (
        <div className="site-viewer-window">
          <div className="site-viewer-bar">
            <span className="site-viewer-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="site-viewer-url" title={shown.url}>
              {shown.url}
            </span>
            <a className="site-viewer-open" href={shown.url} target="_blank" rel="noopener">
              {t.sites.openTab} <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="site-viewer-close"
              ref={closeRef}
              aria-label={t.sites.close}
              onClick={onClose}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <iframe
            className="site-viewer-frame"
            title={t.sites.dialog(shown.name)}
            src={shown.url}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="strict-origin-when-cross-origin"
          />
          <p className="site-viewer-note">{t.sites.note}</p>
        </div>
      )}
    </div>
  );
}

// Sitios web (en la página de Diseño web y en Trabajos): tarjetas con la tinta del hero (descubren la
// portada del sitio) y, al hacer clic, la ventana con el sitio.
export function RelatedSites({
  sites: given,
  heading = "h3",
}: {
  sites?: WebProject[];
  /** Nivel del título de cada tarjeta. */
  heading?: "h2" | "h3";
}) {
  const lang = useLang();
  const sites = given ?? getWebProjects(lang);
  const [current, setCurrent] = useState<WebProject | null>(null);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const opener = useRef<HTMLElement | null>(null);

  const items: TileItem[] = sites.map((site) => ({
    id: site.slug,
    name: site.name,
    category: site.category,
    meta: site.host,
    cover: site.cover,
    alt: site.alt,
    href: site.url,
    external: true,
  }));

  return (
    <>
      <RelatedTiles
        items={items}
        heading={heading}
        onSelect={(item, point) => {
          opener.current = document.activeElement as HTMLElement | null;
          setOrigin(point);
          setCurrent(sites.find((site) => site.slug === item.id) ?? null);
        }}
      />
      <SiteViewer
        site={current}
        origin={origin}
        onClose={() => {
          setCurrent(null);
          opener.current?.focus();
        }}
      />
    </>
  );
}
