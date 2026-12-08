import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Breadcrumbs,
  FinalCta,
  RelatedWorks,
  SampleNote,
  SectionLabel,
} from "@/components/site/content";
import { RelatedSites } from "@/components/site/related-sites";
import { projects } from "@/lib/site-data";
import { webProjects } from "@/lib/web-projects";
import { pageHead } from "@/lib/site-seo";
export const Route = createFileRoute("/trabajos")({
  head: () =>
    pageHead(
      "Trabajos de diseño gráfico, branding y web — DISAINER",
      "Explorá los proyectos de DISAINER: Ales, DAAB, Hierro Negro, Kamala, Laurel, Mucamo, Nico, Queseamasa, Wonder, Vibes-Me y sitios web. Desde Zárate, Buenos Aires.",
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
        <SectionLabel number="02">
          {`Portfolio / ${String(projects.length + webProjects.length).padStart(2, "0")} proyectos`}
        </SectionLabel>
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
        {/* Las mismas tarjetas que en los servicios: aparecen con el scroll y la tinta descubre la portada */}
        <RelatedWorks projects={projects} heading="h2" />
      </section>
      {/* Los sitios web de Diseño web: se abren en una ventana dentro de la página para navegarlos */}
      <section className="section" id="sitios-web">
        <div className="section-heading">
          <div>
            <SectionLabel number="03">Diseño web</SectionLabel>
            <h2>Sitios online.</h2>
          </div>
          <a href="/servicios/diseno-web" className="inline-link">
            Ver el servicio <ArrowUpRight size={16} />
          </a>
        </div>
        <RelatedSites heading="h3" />
      </section>
      <FinalCta />
    </main>
  );
}
