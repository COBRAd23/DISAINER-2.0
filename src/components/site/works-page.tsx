import { useRef } from "react";
import {
  ArrowUpRight,
  Breadcrumbs,
  FinalCta,
  RelatedWorks,
  SampleNote,
  SectionLabel,
  WhatsAppButton,
} from "@/components/site/content";
import { RelatedSites } from "@/components/site/related-sites";
import { useCopy } from "@/lib/copy";
import { localizePath, useLang } from "@/lib/i18n";
import { getProjects } from "@/lib/localized";
import { projects } from "@/lib/site-data";
import { useScrollReveal } from "@/lib/use-scroll-reveal";
import { webProjects } from "@/lib/web-projects";

/** /trabajos y /en/work */
export function WorksPage() {
  const t = useCopy();
  const lang = useLang();
  const items = getProjects(lang);
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: lang === "en" ? "Work" : "Trabajos" }]} />
        <SectionLabel number="02">{t.works.label(projects.length + webProjects.length)}</SectionLabel>
        <h1 className="page-title">
          {t.works.title[0]}
          <br />
          {t.works.title[1]}
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">{t.works.intro}</p>
        <SampleNote images />
      </section>
      <section className="section">
        {/* Las mismas tarjetas que en los servicios: aparecen con el scroll y la tinta descubre la portada */}
        <RelatedWorks projects={items} heading="h2" />
      </section>
      {/* Los sitios web de Diseño web: se abren en una ventana dentro de la página para navegarlos */}
      <section className="section" id="sitios-web">
        <div className="section-heading">
          <div>
            <SectionLabel number="03">{t.works.webLabel}</SectionLabel>
            <h2>{t.works.webTitle}</h2>
          </div>
          <a href={localizePath("/servicios/diseno-web", lang)} className="inline-link">
            {t.works.seeService} <ArrowUpRight size={16} />
          </a>
        </div>
        <RelatedSites heading="h3" />
      </section>
      <FinalCta />
    </main>
  );
}

/** Para el loader de las rutas: el proyecto (por slug) y el que le sigue. */
export function findProjectPair(slug: string) {
  const index = projects.findIndex((project) => project.slug === slug);
  const project = projects[index];
  if (!project) return null;
  const next = projects[(index + 1) % projects.length];
  return { slug: project.slug, next: next?.slug };
}

/** /trabajos/:slug y /en/work/:slug */
export function ProjectPage({ slug, nextSlug }: { slug: string; nextSlug?: string | undefined }) {
  const t = useCopy();
  const lang = useLang();
  const all = getProjects(lang);
  const project = all.find((item) => item.slug === slug);
  const next = all.find((item) => item.slug === nextSlug);
  const galleryRef = useRef<HTMLDivElement>(null);
  // Las fotos aparecen con el scroll; las que van de a dos salen una tras otra
  useScrollReveal(galleryRef, "img", (i) => (i > 0 && i % 2 === 0 ? 130 : 0), slug);
  if (!project) return null;
  // La opinión del cliente (no todos los proyectos la tienen)
  const testimonial = "testimonial" in project ? project.testimonial : undefined;
  const p = t.project;
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs
          items={[
            { name: lang === "en" ? "Work" : "Trabajos", href: localizePath("/trabajos", lang) },
            { name: project.name },
          ]}
        />
        <SectionLabel number="↗">
          {p.label} / {project.category}
        </SectionLabel>
        <h1 className="page-title">
          {project.name}
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">
          {project.description} {p.introTail}
        </p>
        <div className="case-meta">
          <span>
            {p.services}: {project.category}
          </span>
          <span>{p.studio}</span>
        </div>
        <SampleNote images />
      </section>
      <section className="section">
        <SectionLabel number="01">{p.albumLabel}</SectionLabel>
        <h2 className="display-heading mb-9">{p.albumTitle}</h2>
        <div className="case-gallery" ref={galleryRef}>
          {["cover", ...project.gallery].map((image, i) => (
            <img
              key={image}
              src={`/images/${project.slug}-${image}.webp`}
              width={1200}
              height={900}
              loading={i === 0 ? "eager" : "lazy"}
              alt={p.imageAlt(i + 1, project.name)}
            />
          ))}
        </div>
      </section>
      {/* Después del álbum: la historia del proyecto y la opinión del cliente */}
      <section className="section case-overview">
        <div>
          <SectionLabel number="02">{p.overviewLabel}</SectionLabel>
        </div>
        <div className="case-story">
          <h2 className="case-name">{project.title}</h2>
          {project.overview.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <h3 className="case-included-title">{p.includes}</h3>
          <ul className="case-included">
            {project.included.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        {testimonial && (
          <figure className="case-testimonial">
            <p className="case-stars" role="img" aria-label={p.stars}>
              ★★★★★
            </p>
            <blockquote>“{testimonial.quote}”</blockquote>
            <figcaption>
              <span>
                <strong>{testimonial.author}</strong>
                <span>{testimonial.role}</span>
              </span>
              {testimonial.photo && (
                <img src={testimonial.photo} alt="" width={240} height={240} loading="lazy" />
              )}
            </figcaption>
          </figure>
        )}
      </section>
      {next && (
        <section className="section next-project">
          <div>
            <SectionLabel number="→">{p.next}</SectionLabel>
            <h2>
              <a href={localizePath(`/trabajos/${next.slug}`, lang)}>
                {next.name} <ArrowUpRight size={44} className="inline text-primary" />
              </a>
            </h2>
          </div>
          <WhatsAppButton label={p.nextCta} />
        </section>
      )}
    </main>
  );
}
