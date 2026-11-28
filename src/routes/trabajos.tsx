import { createFileRoute } from "@tanstack/react-router";
import {
  Breadcrumbs,
  FinalCta,
  ProjectCard,
  SampleNote,
  SectionLabel,
} from "@/components/site/content";
import { projects } from "@/lib/site-data";
import { pageHead } from "@/lib/site-seo";
export const Route = createFileRoute("/trabajos")({
  head: () =>
    pageHead(
      "Trabajos de diseño gráfico, branding y web — DISAINER",
      "Explorá los proyectos de DISAINER: Ales, DAAB, Hierro Negro, Kamala, Laurel, Mucamo, Nico, Queseamasa y Wonder. Diseño desde Zárate, Buenos Aires.",
      "/trabajos",
      [
        { name: "Inicio", path: "/" },
        { name: "Trabajos", path: "/trabajos" },
      ],
    ),
  component: Work,
});
function Work() {
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: "Trabajos" }]} />
        <SectionLabel number="02">Portfolio / 09 proyectos</SectionLabel>
        <h1 className="page-title">
          Cada marca,
          <br />
          un mundo<span className="text-primary">.</span>
        </h1>
        <p className="page-intro">
          Identidades, ideas y experiencias digitales. Una selección de trabajos con mirada propia.
        </p>
        <SampleNote images />
      </section>
      <section className="section">
        <div className="work-grid">
          {projects.map((project, i) => (
            <ProjectCard key={project.slug} project={project} first={i === 0} heading="h2" />
          ))}
        </div>
      </section>
      <FinalCta />
    </main>
  );
}
