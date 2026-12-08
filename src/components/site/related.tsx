import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { useHoveredTile, useInkReveal } from "@/lib/use-ink-reveal";

// Tarjetas de trabajos (en las páginas de servicios y en Trabajos): cada trabajo es una tarjeta beige con
// su título, y la tinta del hero, al seguir al mouse, descubre la portada con el texto en blanco. En
// celular y en pantallas táctiles las tarjetas muestran la portada directamente, como siempre.
// Al bajar con el scroll, cada tarjeta aparece subiendo y descubriéndose de abajo hacia arriba.
const relatedInk = { gridWidth: 130, dyeScale: 2, radius: 0.05, inkRadius: 0.032 };

export type TileItem = {
  id: string;
  name: string;
  category: string;
  /** Línea chica opcional bajo la categoría (por ejemplo, la dirección de un sitio). */
  meta?: string;
  cover: string;
  alt: string;
  href: string;
  /** Si es true, el link se abre en otra pestaña. */
  external?: boolean;
};

/** Las tarjetas aparecen al entrar en pantalla, una por una dentro de cada fila. */
function useTileReveal(wrapRef: React.RefObject<HTMLDivElement | null>, columns: number) {
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || typeof IntersectionObserver !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const real = Array.from(wrap.querySelectorAll<HTMLElement>(".related-tile"));
    const copies = Array.from(wrap.querySelectorAll<HTMLElement>(".related-ink-tile"));
    wrap.classList.add("is-armed");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const i = real.indexOf(entry.target as HTMLElement);
          const delay = `${(i % columns) * 110}ms`;
          for (const el of [real[i], copies[i]]) {
            if (!el) continue;
            el.style.setProperty("--reveal-delay", delay);
            el.classList.add("is-in");
          }
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    real.forEach((tile) => observer.observe(tile));
    return () => {
      observer.disconnect();
      wrap.classList.remove("is-armed");
    };
  }, [wrapRef, columns]);
}

export function RelatedTiles({
  items,
  onSelect,
  heading = "h3",
}: {
  items: TileItem[];
  /** Nivel del título de cada tarjeta (h2 en la página de Trabajos, h3 dentro de otras secciones). */
  heading?: "h2" | "h3";
  /** Si se pasa, un clic común no navega: avisa con la tarjeta elegida y el punto donde se hizo clic. */
  onSelect?: (item: TileItem, origin: { x: number; y: number }) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  useInkReveal(layerRef, relatedInk);
  useHoveredTile(wrapRef, ".related-tile", ".related-ink-tile");
  useTileReveal(wrapRef, 3);
  const Heading = heading;
  return (
    <div className="related-wrap" ref={wrapRef}>
      <div className="related-grid">
        {items.map((item, i) => (
          <a
            key={item.id}
            href={item.href}
            className="project-card related-tile"
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noopener" : undefined}
            onClick={(event) => {
              // Con ctrl, cmd, shift o clic del medio se deja que el navegador abra el link.
              if (!onSelect || event.button !== 0) return;
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onSelect(item, { x: event.clientX, y: event.clientY });
            }}
          >
            <span className="tile-number">{`0${i + 1}`}</span>
            <img
              className="tile-photo"
              src={item.cover}
              alt={item.alt}
              width={1200}
              height={900}
              loading="lazy"
            />
            <div className="project-caption">
              <div>
                <Heading>{item.name}</Heading>
                <p>{item.category}</p>
                {item.meta && <p className="tile-meta">{item.meta}</p>}
              </div>
              <ArrowUpRight size={20} />
            </div>
          </a>
        ))}
      </div>
      <div className="related-ink" ref={layerRef} aria-hidden="true" inert>
        <div className="related-grid">
          {items.map((item, i) => (
            <div key={item.id} className="related-ink-tile">
              <img src={item.cover} alt="" width={1200} height={900} loading="lazy" />
              <span className="tile-shade" />
              <span className="tile-number">{`0${i + 1}`}</span>
              <div className="project-caption">
                <div>
                  <span className="tile-title">{item.name}</span>
                  <p>{item.category}</p>
                  {item.meta && <p className="tile-meta">{item.meta}</p>}
                </div>
                <ArrowUpRight size={20} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
