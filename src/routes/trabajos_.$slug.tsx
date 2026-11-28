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
        <h2 className="display-heading mb-9">La identidad, en detalle.</h2>
        <div className="case-gallery">
          {["cover", "01", "02"].map((image, i) => (
            <img
              key={image}
              src={`/images/${project.slug}-${image}.webp`}
              width={1200}
              height={900}
              loading={i === 0 ? "eager" : "lazy"}
              alt={`Imagen de muestra ${i + 1} para ${project.name}: ${i === 0 ? "presentación de identidad visual" : "aplicación del sistema de marca"}`}
            />
          ))}
        </div>
      </section>
      {next && (
        <section className="section final-cta">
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
