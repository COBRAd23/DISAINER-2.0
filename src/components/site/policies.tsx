import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs, SectionLabel, WhatsAppButton } from "@/components/site/content";
import { formatPolicyDate, policies, sectionId, type Policy } from "@/lib/policies-data";

const pad = (n: number) => String(n).padStart(2, "0");

export function PoliciesIndexPage() {
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: "Políticas" }]} />
        <span className="eyebrow text-primary">Reglas claras</span>
        <h1 className="page-title mt-5">
          Políticas
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">
          Cómo trabajo, cómo cuido tus datos y qué podés esperar de mí. Todo escrito en simple.
        </p>
      </section>
      <section className="section">
        <div className="policy-list">
          {policies.map((policy, i) => (
            <a className="policy-row" href={`/politicas/${policy.slug}`} key={policy.slug}>
              <span className="work-number">{pad(i + 1)}</span>
              <h2>{policy.title}</h2>
              <p>{policy.summary}</p>
              <ArrowUpRight size={25} strokeWidth={1.3} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}

export function PolicyPage({ policy }: { policy: Policy }) {
  const others = policies.filter((item) => item.slug !== policy.slug);
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: "Políticas", href: "/politicas" }, { name: policy.title }]} />
        <span className="eyebrow text-primary">
          Actualizada el {formatPolicyDate(policy.updated)}
        </span>
        <h1 className="page-title mt-5">
          {policy.title}
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">{policy.intro}</p>
      </section>
      <section className="section policy-layout">
        <nav className="policy-toc" aria-label="En esta página">
          <ol>
            {policy.sections.map((section, i) => (
              <li key={section.heading}>
                <a href={`#${sectionId(section.heading)}`}>
                  <span>{pad(i + 1)}</span>
                  {section.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="policy-body">
          {policy.sections.map((section, i) => (
            <section
              className="policy-section"
              id={sectionId(section.heading)}
              key={section.heading}
            >
              <h2>
                <span>{pad(i + 1)}</span>
                {section.heading}
              </h2>
              {section.paragraphs?.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {section.list && (
                <ul>
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>
      </section>
      <section className="section policy-others">
        <SectionLabel number="↗">Seguí leyendo</SectionLabel>
        <div className="policy-list">
          {others.map((item) => (
            <a className="policy-row" href={`/politicas/${item.slug}`} key={item.slug}>
              <span className="work-number">↗</span>
              <h2>{item.title}</h2>
              <p>{item.summary}</p>
              <ArrowUpRight size={25} strokeWidth={1.3} aria-hidden="true" />
            </a>
          ))}
        </div>
        <div className="policy-cta">
          <p>¿Dudas sobre algo de esto? Escribime y lo charlamos.</p>
          <WhatsAppButton label="Escribime" />
        </div>
      </section>
    </main>
  );
}
