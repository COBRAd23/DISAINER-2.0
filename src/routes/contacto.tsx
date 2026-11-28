import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Breadcrumbs, SectionLabel, WhatsAppButton } from "@/components/site/content";
import { areas, instagram } from "@/lib/site-data";
import { pageHead } from "@/lib/site-seo";
export const Route = createFileRoute("/contacto")({
  head: () =>
    pageHead(
      "Contacto — Hablemos de tu marca — DISAINER",
      "Contactá a Agustín González Lartigue por WhatsApp o Instagram. Diseño gráfico, branding y diseño web en Zárate, Buenos Aires y de forma remota.",
      "/contacto",
      [
        { name: "Inicio", path: "/" },
        { name: "Contacto", path: "/contacto" },
      ],
    ),
  component: Contact,
});
function Contact() {
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: "Contacto" }]} />
        <SectionLabel number="↗">Hablemos</SectionLabel>
        <h1 className="page-title">
          Tu próxima idea
          <br />
          empieza acá<span className="text-primary">.</span>
        </h1>
        <p className="page-intro">
          Contame qué tenés en mente. Una marca nueva, un cambio de rumbo o una web que esté a la
          altura.
        </p>
        <WhatsAppButton label="Escribime por WhatsApp" />
      </section>
      <section className="section contact-grid">
        <div>
          <h2 className="display-heading mb-9">Directo. Sin vueltas.</h2>
          <div className="contact-links">
            <a href={instagram} target="_blank" rel="noopener noreferrer">
              <span>
                <small>Instagram</small>
                <br />
                @iamdisainer
              </span>
              <ArrowUpRight size={22} />
            </a>
            <div className="border-b border-border pb-6">
              <small className="text-muted-foreground text-xs">
                Email · pendiente de reemplazar
              </small>
              <p className="mt-2">tu-email@ejemplo.com</p>
            </div>
          </div>
        </div>
        <div>
          <SectionLabel number="AR">Desde Zárate, para donde estés</SectionLabel>
          <h2 className="display-heading mb-6">Sin fronteras.</h2>
          <p className="area-list">
            Zárate, Buenos Aires, Argentina.
            <br />
            Trabajo remoto con marcas y negocios.
          </p>
          <h3 className="text-sm mt-6 mb-3">Áreas de servicio</h3>
          <p className="area-list">{areas.join(" · ")}</p>
        </div>
      </section>
    </main>
  );
}
