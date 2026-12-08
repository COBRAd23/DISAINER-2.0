import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, AtSign, Check, MousePointer2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InkEngine } from "@/lib/hero-ink";
import { InkBubble } from "@/components/site/ink-bubble";
import { ProcessPath } from "@/components/site/process-path";
import { RelatedTiles } from "@/components/site/related";
import { RelatedSites } from "@/components/site/related-sites";
import { webServiceSlug } from "@/lib/web-projects";
import { useCopy } from "@/lib/copy";
import { localizePath, useLang } from "@/lib/i18n";
import { getProcess, getProjects, getServiceFaqs, getServices } from "@/lib/localized";
import { whatsapp, showSampleNotes, type Project, type Service } from "@/lib/site-data";

function useAlts() {
  const t = useCopy();
  return {
    cover: (project: Project) =>
      showSampleNotes
        ? `Imagen de muestra para la identidad visual de ${project.name}`
        : t.common.coverAlt(project.name),
    row: (project: Project) =>
      showSampleNotes
        ? `Muestra de identidad de marca de ${project.name}`
        : t.common.rowAlt(project.name),
  };
}

export function WhatsAppButton({ label }: { label?: string }) {
  const t = useCopy();
  return (
    <Button asChild variant="cta" size="cta">
      <a href={whatsapp} target="_blank" rel="noopener noreferrer">
        {label ?? t.common.whatsapp}
        <ArrowUpRight />
      </a>
    </Button>
  );
}
export function SectionLabel({ number, children }: { number: string; children: React.ReactNode }) {
  return (
    <span className="section-label eyebrow">
      <span>{number}</span>
      {children}
    </span>
  );
}
export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  const t = useCopy();
  const lang = useLang();
  return (
    <nav className="breadcrumbs" aria-label={t.common.breadcrumbAria}>
      <a href={localizePath("/", lang)}>{t.nav.home}</a>
      {items.map((item, i) => (
        <span key={i} className="contents">
          <span aria-hidden="true">/</span>
          {item.href ? (
            <a href={item.href}>{item.name}</a>
          ) : (
            <span aria-current="page">{item.name}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
export function SampleNote({ images = false }: { images?: boolean }) {
  if (!showSampleNotes) return null;
  return (
    <p className="sample-note">
      {images
        ? "Imágenes y descripciones de muestra · material final pendiente."
        : "Texto de muestra · para revisar y reemplazar."}
    </p>
  );
}
export function Faqs({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div>
      {items.map((item) => (
        <details className="faq-item" key={item.question}>
          <summary>{item.question}</summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
/**
 * El llamado final (se repite al pie de varias páginas). A la izquierda, la frase y el botón; a la
 * derecha, una burbuja de tinta negra que se mueve, brilla y también lleva a Contacto.
 */
export function FinalCta() {
  const t = useCopy();
  const [first, second, third] = t.common.ctaLines;
  return (
    <section className="section final-cta">
      <div className="final-cta-copy">
        <SectionLabel number="↗">{t.common.nextStep}</SectionLabel>
        <h2>
          {first}
          <br />
          <span>
            {second}
            <br />
            {third}
          </span>
        </h2>
        <WhatsAppButton />
      </div>
      <div className="cta-field">
        <InkBubble />
      </div>
    </section>
  );
}
// Ícono de cada tarjeta de servicio.
function ServiceMark({ slug }: { slug: string }) {
  switch (slug) {
    case "branding":
      return <Sparkles size={24} strokeWidth={1.3} />;
    case "social-media":
      return <AtSign size={24} strokeWidth={1.3} />;
    case "ux-ui":
      return <MousePointer2 size={24} strokeWidth={1.3} />;
    case "diseno-web":
      return (
        <span className="text-2xl" aria-hidden="true">
          ↗
        </span>
      );
    default:
      return (
        <span className="text-2xl" aria-hidden="true">
          ✳
        </span>
      );
  }
}

export function ServiceCards() {
  const lang = useLang();
  return (
    <div className="services-grid">
      {getServices(lang).map((service) => (
        <a
          href={localizePath(`/servicios/${service.slug}`, lang)}
          className="service-item"
          key={service.slug}
        >
          <div className="service-item-head">
            <span className="eyebrow">{service.number} /</span>
            <ServiceMark slug={service.slug} />
          </div>
          <h3>{service.name}</h3>
          <p>{service.description}</p>
        </a>
      ))}
    </div>
  );
}
export function ProjectCard({
  project,
  first = false,
  heading = "h3",
}: {
  project: Project;
  first?: boolean;
  heading?: "h2" | "h3";
}) {
  const Heading = heading;
  const lang = useLang();
  const alts = useAlts();
  return (
    <a href={localizePath(`/trabajos/${project.slug}`, lang)} className="project-card">
      <img
        src={`/images/${project.slug}-cover.webp`}
        alt={alts.cover(project)}
        width={1200}
        height={900}
        loading={first ? "eager" : "lazy"}
      />
      <div className="project-caption">
        <div>
          <Heading>{project.name}</Heading>
          <p>{project.category}</p>
        </div>
        <ArrowUpRight size={20} />
      </div>
    </a>
  );
}
// Trabajos seleccionados: la tinta del hero sigue al mouse por la lista y, donde pasa, descubre la
// portada de cada título (con el texto en blanco). Es solo para mouse y pantallas anchas.
const worksMedia = "(hover: hover) and (min-width: 761px)";
const hiddenInk = "inset(0 100% 0 0)";

function WorkRow({ project, index }: { project: Project; index: number }) {
  const lang = useLang();
  return (
    <a className="work-row" href={localizePath(`/trabajos/${project.slug}`, lang)}>
      <span className="work-number">{`0${index + 1}`}</span>
      <h3>{project.name}</h3>
      <p>{project.description}</p>
      <ArrowUpRight size={25} strokeWidth={1.3} />
    </a>
  );
}

// Copia de una fila con su portada: va en una capa encima de la lista y solo se ve donde pasa la tinta.
function WorkInkRow({ project, index }: { project: Project; index: number }) {
  const number = `0${index + 1}`;
  const alts = useAlts();
  return (
    <div className="work-ink-row">
      <img
        className="work-image"
        src={`/images/${project.slug}-cover.webp`}
        alt={alts.row(project)}
        width={1200}
        height={900}
        loading={index === 0 ? "eager" : "lazy"}
      />
      <span className="work-shade" />
      <span className="work-copy">
        <span className="work-number">{number}</span>
        <span className="work-title">{project.name}</span>
        <span className="work-desc">{project.description}</span>
        <ArrowUpRight size={25} strokeWidth={1.3} />
      </span>
    </div>
  );
}

export function FeaturedWorks() {
  const listRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const shown = getProjects(useLang()).slice(0, 5);

  // Fila que está bajo el mouse: su portada se acerca un poco y se mueve según la altura del mouse.
  useEffect(() => {
    const list = listRef.current;
    const layer = layerRef.current;
    if (!list || !layer || typeof window.matchMedia !== "function") return;
    if (!window.matchMedia(worksMedia).matches) return;
    const rows = Array.from(list.querySelectorAll<HTMLElement>(":scope > .work-row"));
    const copies = Array.from(layer.querySelectorAll<HTMLElement>(".work-ink-row"));
    let current = -1;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      // La lista va de borde a borde de la pantalla: a lo ancho cuenta toda la lista, no solo la fila.
      const area = list.getBoundingClientRect();
      const inside = event.clientX >= area.left && event.clientX <= area.right;
      let hit = -1;
      rows.forEach((row, i) => {
        const box = row.getBoundingClientRect();
        if (inside && event.clientY >= box.top && event.clientY < box.bottom) hit = i;
      });
      if (hit !== current) {
        copies[current]?.classList.remove("is-hover");
        copies[hit]?.classList.add("is-hover");
        current = hit;
      }
      const row = rows[hit];
      const copy = copies[hit];
      if (row && copy) {
        const box = row.getBoundingClientRect();
        const y = ((event.clientY - box.top) / box.height) * 100;
        copy.style.setProperty("--img-y", `${Math.max(0, Math.min(100, y))}%`);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // La tinta del hero, recortando la capa con las portadas.
  useEffect(() => {
    const list = listRef.current;
    const layer = layerRef.current;
    if (!list || !layer || typeof window.matchMedia !== "function") return;
    if (!window.matchMedia(worksMedia).matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return;
    // Un poco más fina que en el hero, para que se aprecie cada fila.
    const engine = new InkEngine(ctx, {
      gridWidth: 130,
      dyeScale: 2,
      radius: 0.042,
      inkRadius: 0.027,
    });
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
      const box = list.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        return;
      engine.pointer(event.clientX - box.left, event.clientY - box.top, performance.now());
      wake();
    };
    const fit = () => engine.resize(list.clientWidth, list.clientHeight);
    fit();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(fit) : null;
    observer?.observe(list);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener("pointermove", onMove);
      layer.style.clipPath = "";
    };
  }, []);

  return (
    <div>
      <div className="works-list" ref={listRef}>
        {shown.map((project, i) => (
          <WorkRow key={project.slug} project={project} index={i} />
        ))}
        <div className="works-ink" ref={layerRef} aria-hidden="true" inert>
          {shown.map((project, i) => (
            <WorkInkRow key={project.slug} project={project} index={i} />
          ))}
        </div>
      </div>
      <SampleNote images />
    </div>
  );
}
export function RelatedWorks({
  projects: items,
  heading = "h3",
}: {
  projects: Project[];
  heading?: "h2" | "h3";
}) {
  const lang = useLang();
  const alts = useAlts();
  return (
    <RelatedTiles
      heading={heading}
      items={items.map((project) => ({
        id: project.slug,
        name: project.name,
        category: project.category,
        cover: `/images/${project.slug}-cover.webp`,
        alt: alts.cover(project),
        href: localizePath(`/trabajos/${project.slug}`, lang),
      }))}
    />
  );
}

export function ServicePage({ service: base }: { service: Service }) {
  const t = useCopy();
  const lang = useLang();
  const service = getServices(lang).find((item) => item.slug === base.slug) ?? base;
  const related = getProjects(lang).filter((project) => service.related.includes(project.slug));
  const [faqFirst, faqSecond] = t.service.faqTitle;
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs
          items={[
            { name: t.nav.services, href: localizePath("/servicios", lang) },
            { name: service.name },
          ]}
        />
        <span className="eyebrow text-primary">
          {t.service.eyebrow} / {service.number}
        </span>
        <h1 className="page-title mt-5">
          {service.name}
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">{service.intro}</p>
        <WhatsAppButton label={t.service.cta} />
        <SampleNote />
      </section>
      <section className="section">
        <SectionLabel number="01">{t.service.scopeLabel}</SectionLabel>
        <h2 className="display-heading mb-9">{t.service.scopeTitle}</h2>
        <ul className="included-list">
          {service.included.map((item) => (
            <li key={item}>
              <Check size={18} />
              {item}
            </li>
          ))}
        </ul>
      </section>
      <section className="section">
        <SectionLabel number="02">{t.service.processLabel}</SectionLabel>
        <h2 className="display-heading mb-9">{t.service.processTitle}</h2>
        <ProcessPath steps={getProcess(lang)} />
      </section>
      <section className="section">
        <div className="section-heading">
          <div>
            <SectionLabel number="03">{t.service.relatedLabel}</SectionLabel>
            <h2>{t.service.relatedTitle}</h2>
          </div>
          <a className="inline-link" href={localizePath("/trabajos", lang)}>
            {t.service.allWorks} <ArrowUpRight size={16} />
          </a>
        </div>
        {service.slug === webServiceSlug ? (
          <RelatedSites />
        ) : (
          <>
            <RelatedWorks projects={related} />
            <SampleNote images />
          </>
        )}
      </section>
      <section className="section faq-layout">
        <div>
          <SectionLabel number="04">{t.service.faqLabel}</SectionLabel>
          <h2 className="display-heading">
            {faqFirst}
            <br />
            {faqSecond}
          </h2>
        </div>
        <Faqs items={getServiceFaqs(service.slug, lang)} />
      </section>
      <FinalCta />
    </main>
  );
}
export { ArrowDown, ArrowUpRight };
