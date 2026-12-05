import type { PointerEvent } from "react";
import { ArrowDown, ArrowUpRight, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  projects,
  services,
  whatsapp,
  process,
  serviceFaqs,
  showSampleNotes,
  type Project,
  type Service,
} from "@/lib/site-data";

function coverAlt(project: Project) {
  return showSampleNotes
    ? `Imagen de muestra para la identidad visual de ${project.name}`
    : `Identidad visual de ${project.name}`;
}

function rowAlt(project: Project) {
  return showSampleNotes
    ? `Muestra de identidad de marca de ${project.name}`
    : `Identidad de marca de ${project.name}`;
}

export function WhatsAppButton({ label = "Hablemos de tu proyecto" }: { label?: string }) {
  return (
    <Button asChild variant="cta" size="cta">
      <a href={whatsapp} target="_blank" rel="noopener noreferrer">
        {label}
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
  return (
    <nav className="breadcrumbs" aria-label="Ruta de navegación">
      <a href="/">Inicio</a>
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
export function FinalCta() {
  return (
    <section className="section final-cta">
      <div>
        <SectionLabel number="↗">El próximo paso</SectionLabel>
        <h2>
          ¿Hacemos algo
          <br />
          <span>que se note?</span>
        </h2>
      </div>
      <WhatsAppButton />
    </section>
  );
}
export function ServiceCards() {
  return (
    <div className="services-grid">
      {services.map((service) => (
        <a href={`/servicios/${service.slug}`} className="service-item" key={service.slug}>
          <div className="service-item-head">
            <span className="eyebrow">{service.number} /</span>
            {service.slug === "branding" ? (
              <Sparkles size={24} strokeWidth={1.3} />
            ) : service.slug === "diseno-web" ? (
              <span className="text-2xl" aria-hidden="true">
                ↗
              </span>
            ) : (
              <span className="text-2xl" aria-hidden="true">
                ✳
              </span>
            )}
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
  return (
    <a href={`/trabajos/${project.slug}`} className="project-card">
      <img
        src={`/images/${project.slug}-cover.webp`}
        alt={coverAlt(project)}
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
export function FeaturedWorks() {
  // Mueve un poco la zona visible de la portada según dónde esté el mouse dentro de la fila.
  function move(event: PointerEvent<HTMLAnchorElement>) {
    if (
      event.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const box = event.currentTarget.getBoundingClientRect();
    const y = ((event.clientY - box.top) / box.height) * 100;
    event.currentTarget.style.setProperty("--img-y", `${Math.max(0, Math.min(100, y))}%`);
  }
  return (
    <div>
      {projects.slice(0, 5).map((project, i) => (
        <a
          className="work-row"
          href={`/trabajos/${project.slug}`}
          key={project.slug}
          onPointerMove={move}
        >
          <span className="work-number">0{i + 1}</span>
          <h3>{project.name}</h3>
          <p>{project.description}</p>
          <ArrowUpRight size={25} strokeWidth={1.3} />
          <img
            className="work-image"
            src={`/images/${project.slug}-cover.webp`}
            alt={rowAlt(project)}
            width={1200}
            height={900}
            loading={i === 0 ? "eager" : "lazy"}
          />
        </a>
      ))}
      <SampleNote images />
    </div>
  );
}
export function ServicePage({ service }: { service: Service }) {
  const related = projects.filter((project) => service.related.includes(project.slug));
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: "Servicios", href: "/servicios" }, { name: service.name }]} />
        <span className="eyebrow text-primary">Diseño con intención / {service.number}</span>
        <h1 className="page-title mt-5">
          {service.name}
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">{service.intro}</p>
        <WhatsAppButton label="Contame tu idea" />
        <SampleNote />
      </section>
      <section className="section">
        <SectionLabel number="01">El alcance</SectionLabel>
        <h2 className="display-heading mb-9">Qué podemos hacer.</h2>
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
        <SectionLabel number="02">El proceso</SectionLabel>
        <h2 className="display-heading mb-9">De la idea a la realidad.</h2>
        <div className="process-grid">
          {process.map((step, i) => (
            <div className="process-step" key={step.name}>
              <span>0{i + 1}</span>
              <h3>{step.name}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="section-heading">
          <div>
            <SectionLabel number="03">Trabajos relacionados</SectionLabel>
            <h2>Diseño en acción.</h2>
          </div>
          <a className="inline-link" href="/trabajos">
            Todos los trabajos <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="related-grid">
          {related.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
        <SampleNote images />
      </section>
      <section className="section faq-layout">
        <div>
          <SectionLabel number="04">Preguntas frecuentes</SectionLabel>
          <h2 className="display-heading">
            Sin dudas.
            <br />
            Sin vueltas.
          </h2>
        </div>
        <Faqs items={serviceFaqs(service)} />
      </section>
      <FinalCta />
    </main>
  );
}
export { ArrowDown, ArrowUpRight };
