import {
  ArrowUpRight,
  FeaturedWorks,
  FinalCta,
  Faqs,
  SampleNote,
  SectionLabel,
  ServiceCards,
} from "@/components/site/content";
import { HeroStage } from "@/components/site/hero";
import { ReelSection } from "@/components/site/reel";
import { TechSection } from "@/components/site/tech";
import { useCopy } from "@/lib/copy";
import { localizePath, useLang, type Lang } from "@/lib/i18n";
import { getHomeFaqs } from "@/lib/localized";
import { areas, instagram } from "@/lib/site-data";
import { pageHead, SITE_URL } from "@/lib/site-seo";

const homeMeta = {
  es: {
    title: "DISAINER — Diseñador gráfico, branding y diseño web en Zárate",
    description:
      "Agustín González Lartigue. 20 años de experiencia en diseño gráfico y branding. Diseño web con carácter desde Zárate, Buenos Aires. Hablemos por WhatsApp.",
    schema:
      "Diseño gráfico, branding y desarrollo web por Agustín González Lartigue, desde Zárate, Buenos Aires, Argentina.",
  },
  en: {
    title: "DISAINER — Graphic designer, branding and web design from Argentina",
    description:
      "Agustín González Lartigue. 20 years of experience in graphic design and branding. Web design with character from Buenos Aires, Argentina, to the world. Let's talk.",
    schema:
      "Graphic design, branding and web development by Agustín González Lartigue, from Zárate, Buenos Aires, Argentina.",
  },
} as const;

/** El head del home en cada idioma (título, descripción y la ficha para Google). */
export function homeHead(lang: Lang) {
  const meta = homeMeta[lang];
  return {
    ...pageHead(meta.title, meta.description, localizePath("/", lang)),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: "DISAINER",
          url: lang === "en" ? `${SITE_URL}/en` : SITE_URL,
          sameAs: [instagram],
          description: meta.schema,
          areaServed: areas.map((name) => ({ "@type": "City", name })),
          telephone: "+54 9 11 6103-0981",
        }),
      },
    ],
  };
}

export function HomePage() {
  const t = useCopy();
  const lang = useLang();
  const h = t.home;
  return (
    <main>
      <HeroStage />
      <section className="section" id="servicios">
        <div className="section-heading">
          <div>
            <SectionLabel number="01">{h.whatIDo}</SectionLabel>
            <h2>{h.services}</h2>
          </div>
          <span className="eyebrow text-muted-foreground hidden md:block">{h.servicesHint}</span>
        </div>
        <ServiceCards />
      </section>
      <ReelSection />
      <section className="section">
        <div className="section-heading">
          <div>
            <SectionLabel number="02">{h.worksLabel}</SectionLabel>
            <h2>
              {h.worksTitle[0]}
              <br />
              {h.worksTitle[1]}
            </h2>
          </div>
          <a href={localizePath("/trabajos", lang)} className="inline-link">
            {h.allWorks} <ArrowUpRight size={16} />
          </a>
        </div>
        <FeaturedWorks />
      </section>
      <section className="section about-layout" id="filosofia">
        <div>
          <SectionLabel number="03">{h.behind}</SectionLabel>
          <h2 className="display-heading">
            {h.meTitle[0]}
            <br />
            {h.meTitle[1]}
          </h2>
        </div>
        <div>
          <div className="experience">
            {h.years[0]}
            <span className="text-foreground">{h.years[1]}</span>
          </div>
          <div className="about-copy">
            {h.about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <a href={localizePath("/filosofia", lang)} className="inline-link mt-8">
            {h.fullPhilosophy} <ArrowUpRight size={16} />
          </a>
          <SampleNote />
        </div>
      </section>
      <section className="section faq-layout">
        <div>
          <SectionLabel number="04">{h.faqLabel}</SectionLabel>
          <h2 className="display-heading">
            {h.faqTitle[0]}
            <br />
            {h.faqTitle[1]}
          </h2>
        </div>
        <div>
          <Faqs items={getHomeFaqs(lang)} />
          <SampleNote />
        </div>
      </section>
      <FinalCta />
      <TechSection />
    </main>
  );
}
