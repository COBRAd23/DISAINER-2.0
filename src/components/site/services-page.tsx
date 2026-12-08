import { Breadcrumbs, FinalCta, SectionLabel, ServiceCards, ServicePage } from "@/components/site/content";
import { useCopy } from "@/lib/copy";
import { services } from "@/lib/site-data";

/** /servicios y /en/services */
export function ServicesIndexPage() {
  const t = useCopy();
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: t.nav.services }]} />
        <SectionLabel number="01">{t.servicesPage.label}</SectionLabel>
        <h1 className="page-title">
          {t.servicesPage.title}
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">{t.servicesPage.intro}</p>
      </section>
      <section className="section">
        <h2 className="display-heading mb-9">{t.servicesPage.ways}</h2>
        <ServiceCards />
      </section>
      <FinalCta />
    </main>
  );
}

/** Página de un servicio. slug = el de español (diseno-grafico, branding, diseno-web, …). */
export function ServiceBySlug({ slug }: { slug: string }) {
  const service = services.find((item) => item.slug === slug);
  return service ? <ServicePage service={service} /> : null;
}
