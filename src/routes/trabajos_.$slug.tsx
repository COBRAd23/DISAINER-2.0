import { useRef } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Breadcrumbs,
  SampleNote,
  SectionLabel,
  WhatsAppButton,
} from "@/components/site/content";
import { projects } from "@/lib/site-data";
import { pageHead } from "@/lib/site-seo";
import { useScrollReveal } from "@/lib/use-scroll-reveal";
export const Route = createFileRoute("/trabajos_/$slug")({
  loader: ({ params }) => {
    const index = projects.findIndex((project) => project.slug === params.slug);
    const project = projects[index];
    if (!project) throw notFound();
    const next = projects[(index + 1) % projects.length];
    return { project, next };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [
          { title: "Proyecto no disponible — DISAINER" },
          { name: "robots", content: "noindex" },
        ],
      };
    const { project } = loaderData;
    return pageHead(
      `${project.name} — Proyecto de ${project.category.toLowerCase()} — DISAINER`,
      `Conocé ${project.name}, un proyecto de ${project.category.toLowerCase()} del portfolio de DISAINER, diseñador gráfico y web en Zárate, Buenos Aires.`,
      `/trabajos/${project.slug}`,
      [
        { name: "Inicio", path: "/" },
        { name: "Trabajos", path: "/trabajos" },
        { name: project.name, path: `/trabajos/${project.slug}` },
      ],
    );
  },
  component: ProjectPage,
});
function ProjectPage() {
  const { project, next } = Route.useLoaderData();
  const galleryRef = useRef<HTMLDivElement>(null);
  // La opinión del cliente (no todos los proyectos la tienen)
  const testimonial = "testimonial" in project ? project.testimonial : undefined;
  // Las fotos aparecen con el scroll; las que van de a dos salen una tras otra
  useScrollReveal(galleryRef, "img", (i) => (i > 0 && i % 2 === 0 ? 130 : 0), project.slug);
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: "Trabajos", href: "/trabajos" }, { name: project.name }]} />
        <SectionLabel number="↗">Proyecto / {project.category}</SectionLabel>
        <h1 className="page-title">
          {project.name}
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">
          {project.description} Una propuesta visual que explora cómo traducir la esencia de una
          marca en un sistema claro, coherente y reconocible.
        </p>
        <div className="case-meta">
          <span>Servicios: {project.category}</span>
          <span>DISAINER · Diseño independiente</span>
        </div>
        <SampleNote images />
      </section>
      <section className="section">
        <SectionLabel number="01">El álbum</SectionLabel>
        <h2 className="display-heading mb-9">La identidad, en detalle.</h2>
        <div className="case-gallery" ref={galleryRef}>
          {["cover", ...project.gallery].map((image, i) => (
            <img
              key={image}
              src={`/images/${project.slug}-${image}.webp`}
              width={1200}
              height={900}
              loading={i === 0 ? "eager" : "lazy"}
              alt={`Imagen ${i + 1} de ${project.name}: ${i === 0 ? "presentación de identidad visual" : "aplicación del sistema de marca"}`}
            />
          ))}
        </div>
      </section>
      {/* Después del álbum: la historia del proyecto y la opinión del cliente */}
      <section className="section case-overview">
        <div>
          <SectionLabel number="02">Descripción general</SectionLabel>
        </div>
        <div className="case-story">
          <h2 className="case-name">{project.title}</h2>
          {project.overview.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <h3 className="case-included-title">Este proyecto incluye:</h3>
          <ul className="case-included">
            {project.included.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        {testimonial && (
          <figure className="case-testimonial">
            <p className="case-stars" role="img" aria-label="5 de 5 estrellas">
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
            <SectionLabel number="→">Siguiente proyecto</SectionLabel>
            <h2>
              <a href={`/trabajos/${next.slug}`}>
                {next.name} <ArrowUpRight size={44} className="inline text-primary" />
              </a>
            </h2>
          </div>
          <WhatsAppButton label="Quiero algo para mi marca" />
        </section>
      )}
    </main>
  );
}
