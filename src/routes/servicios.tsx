import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs, FinalCta, SectionLabel, ServiceCards } from "@/components/site/content";
import { pageHead } from "@/lib/site-seo";
export const Route = createFileRoute("/servicios")({
  head: () =>
    pageHead(
      "Servicios de diseño gráfico, branding y web — DISAINER",
      "Diseño gráfico, identidad de marca y desarrollo web desde Zárate, Buenos Aires. Encontrá el servicio para tu próximo proyecto.",
      "/servicios",
      [
        { name: "Inicio", path: "/" },
        { name: "Servicios", path: "/servicios" },
      ],
    ),
  component: Services,
});
function Services() {
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: "Servicios" }]} />
        <SectionLabel number="01">Lo que hago</SectionLabel>
        <h1 className="page-title">
          Diseño con intención<span className="text-primary">.</span>
        </h1>
        <p className="page-intro">
          Tu marca necesita una mirada propia. Encontremos la forma de hacerla visible.
        </p>
      </section>
      <section className="section">
        <h2 className="display-heading mb-9">Cinco formas de dar el paso.</h2>
        <ServiceCards />
      </section>
      <FinalCta />
    </main>
  );
}
