import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUpRight,
  FeaturedWorks,
  FinalCta,
  Faqs,
  SampleNote,
  SectionLabel,
  ServiceCards,
  WhatsAppButton,
} from "@/components/site/content";
import { areas, homeFaqs, instagram } from "@/lib/site-data";
import { pageHead, SITE_URL } from "@/lib/site-seo";

export const Route = createFileRoute("/")({
  head: () => ({
    ...pageHead(
      "DISAINER — Diseñador gráfico, branding y diseño web en Zárate",
      "Agustín González Lartigue. 20 años de experiencia en diseño gráfico y branding. Diseño web con carácter desde Zárate, Buenos Aires. Hablemos por WhatsApp.",
      "/",
    ),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: "DISAINER",
          url: SITE_URL,
          sameAs: [instagram],
          description:
            "Diseño gráfico, branding y desarrollo web por Agustín González Lartigue, desde Zárate, Buenos Aires, Argentina.",
          areaServed: areas.map((name) => ({ "@type": "City", name })),
          telephone: "+54 9 11 6103-0981",
        }),
      },
    ],
  }),
  component: Home,
});
function Home() {
  return (
    <main>
      <section className="home-hero">
        <div className="hero-top">
          <span className="eyebrow availability">Disponible para nuevos proyectos</span>
          <span className="eyebrow hero-discipline">Diseño gráfico & desarrollo web</span>
        </div>
        <h1 className="wordmark">
          DISAINER<span aria-hidden="true">.</span>
          <span className="sr-only"> — Diseñador gráfico, branding y diseño web en Zárate</span>
        </h1>
        <div className="hero-bottom">
          <p className="hero-description">
            Diseño marcas con carácter.
            <br />Y sitios web que <span className="text-primary">no pasan desapercibidos.</span>
          </p>
          <div className="hero-actions">
            <p className="hero-location">
              Agustín González Lartigue
              <br />
              Zárate, Buenos Aires · Argentina
            </p>
            <WhatsAppButton />
          </div>
        </div>
        <div className="hero-tail">
          <span>20 años de experiencia. La misma curiosidad de siempre.</span>
          <a href="#servicios" className="inline-link">
            Un poco más abajo <ArrowDown size={13} />
          </a>
        </div>
      </section>
      <section className="section" id="servicios">
        <div className="section-heading">
          <div>
            <SectionLabel number="01">Lo que hago</SectionLabel>
            <h2>Buen diseño. Sin vueltas.</h2>
          </div>
          <span className="eyebrow text-muted-foreground hidden md:block">
            Estrategia + identidad + digital
          </span>
        </div>
        <ServiceCards />
      </section>
      <section className="section">
        <div className="section-heading">
          <div>
            <SectionLabel number="02">Trabajos seleccionados</SectionLabel>
            <h2>Cada marca, un mundo.</h2>
          </div>
          <a href="/trabajos" className="inline-link">
            Ver todos los trabajos <ArrowUpRight size={16} />
          </a>
        </div>
        <FeaturedWorks />
      </section>
      <section className="section about-layout" id="filosofia">
        <div>
          <SectionLabel number="03">Detrás de DISAINER</SectionLabel>
          <h2 className="display-heading">
            Soy Agustín.
            <br />
            Diseño desde siempre.
          </h2>
        </div>
        <div>
          <div className="experience">
            20<span className="text-foreground"> años.</span>
          </div>
          <div className="about-copy">
            <p>
              Soy Agustín González Lartigue, diseñador gráfico y desarrollador web independiente.
              Desde Zárate, Buenos Aires, ayudo a marcas a encontrar su identidad y llevarla al
              mundo digital.
            </p>
            <p>
              Creo en las ideas claras, el diseño con intención y el trabajo mano a mano. Sin
              fórmulas mágicas. Con oficio, criterio y ganas.
            </p>
          </div>
          <SampleNote />
        </div>
      </section>
      <section className="section faq-layout">
        <div>
          <SectionLabel number="04">Preguntas frecuentes</SectionLabel>
          <h2 className="display-heading">
            Antes de
            <br />
            arrancar.
          </h2>
        </div>
        <div>
          <Faqs items={homeFaqs} />
          <SampleNote />
        </div>
      </section>
      <FinalCta />
    </main>
  );
}
