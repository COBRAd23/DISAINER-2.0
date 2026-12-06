import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { useHoveredTile, useInkReveal } from "@/lib/use-ink-reveal";

// Trabajos relacionados (en las páginas de servicios): cada trabajo es una tarjeta beige con su título,
// y la tinta del hero, al seguir al mouse, descubre la portada con el texto en blanco. En celular y en
// pantallas táctiles las tarjetas muestran la portada directamente, como siempre.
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

export function RelatedTiles({
  items,
  onSelect,
}: {
  items: TileItem[];
  /** Si se pasa, un clic común no navega: avisa con la tarjeta elegida y el punto donde se hizo clic. */
  onSelect?: (item: TileItem, origin: { x: number; y: number }) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  useInkReveal(layerRef, relatedInk);
  useHoveredTile(wrapRef, ".related-tile", ".related-ink-tile");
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
                <h3>{item.name}</h3>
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
