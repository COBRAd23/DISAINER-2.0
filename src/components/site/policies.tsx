import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs, SectionLabel, WhatsAppButton } from "@/components/site/content";
import { useCopy } from "@/lib/copy";
import { localizePath, useLang } from "@/lib/i18n";
import { formatDate, getPolicies } from "@/lib/localized";
import { sectionId, type Policy } from "@/lib/policies-data";

const pad = (n: number) => String(n).padStart(2, "0");

/** Dirección de una política en el idioma de la página (el slug ya viene en ese idioma). */
function policyHref(slug: string, lang: "es" | "en") {
  return `${localizePath("/politicas", lang)}/${slug}`;
}

export function PoliciesIndexPage() {
  const t = useCopy();
  const lang = useLang();
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: t.policies.title }]} />
        <span className="eyebrow text-primary">{t.policies.eyebrow}</span>
        <h1 className="page-title mt-5">
          {t.policies.title}
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">{t.policies.intro}</p>
      </section>
      <section className="section">
        <div className="policy-list">
          {getPolicies(lang).map((policy, i) => (
            <a className="policy-row" href={policyHref(policy.slug, lang)} key={policy.slug}>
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

/** policy = ya en el idioma de la página. */
export function PolicyPage({ policy }: { policy: Policy }) {
  const t = useCopy();
  const lang = useLang();
  const others = getPolicies(lang).filter((item) => item.slug !== policy.slug);
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs
          items={[
            { name: t.policies.title, href: localizePath("/politicas", lang) },
            { name: policy.title },
          ]}
        />
        <span className="eyebrow text-primary">
          {t.policies.updated(formatDate(policy.updated, lang))}
        </span>
        <h1 className="page-title mt-5">
          {policy.title}
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">{policy.intro}</p>
      </section>
      <section className="section policy-layout">
        <nav className="policy-toc" aria-label={t.policies.toc}>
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
        <SectionLabel number="↗">{t.policies.keepReading}</SectionLabel>
        <div className="policy-list">
          {others.map((item) => (
            <a className="policy-row" href={policyHref(item.slug, lang)} key={item.slug}>
              <span className="work-number">↗</span>
              <h2>{item.title}</h2>
              <p>{item.summary}</p>
              <ArrowUpRight size={25} strokeWidth={1.3} aria-hidden="true" />
            </a>
          ))}
        </div>
        <div className="policy-cta">
          <p>{t.policies.doubts}</p>
          <WhatsAppButton label={t.policies.write} />
        </div>
      </section>
    </main>
  );
}
