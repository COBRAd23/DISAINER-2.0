import { useEffect, useRef } from "react";
import { ArrowUpRight, Breadcrumbs, FinalCta, SectionLabel } from "@/components/site/content";
import { useCopy } from "@/lib/copy";
import { localizePath, useLang, type Lang } from "@/lib/i18n";
import { getPhilosophy } from "@/lib/localized";
import { philosophy as basePhilosophy } from "@/lib/philosophy-data";

const pad = (n: number) => String(n).padStart(2, "0");

/** Días enteros desde una fecha (AAAA-MM-DD) hasta "now". */
export function daysSince(start: string, now: Date = new Date()) {
  const from = new Date(`${start}T00:00:00`);
  return Math.max(0, Math.floor((now.getTime() - from.getTime()) / 86400000));
}

const formatDays = (n: number, lang: Lang = "es") => n.toLocaleString(lang === "en" ? "en-US" : "es-AR");

/**
 * Los días de oficio: el número real (desde philosophy.careerStart) y, cuando aparece en pantalla,
 * cuenta desde cero hasta llegar. Con "reducir movimiento" aparece directo.
 */
function DaysCount() {
  const ref = useRef<HTMLElement>(null);
  const lang = useLang();
  const total = daysSince(basePhilosophy.careerStart);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const run = () => {
      const start = performance.now();
      const duration = 1800;
      const frame = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = formatDays(Math.round(total * eased), lang);
        if (t < 1) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        observer.disconnect();
        run();
      }
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [total, lang]);
  return (
    <dt ref={ref} suppressHydrationWarning>
      {formatDays(total, lang)}
    </dt>
  );
}

export function PhilosophyPage() {
  const t = useCopy();
  const lang = useLang();
  const philosophy = getPhilosophy(lang);
  const c = t.philosophy;
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: t.nav.philosophy }]} />
        <span className="eyebrow text-primary">{c.eyebrow}</span>
        <h1 className="page-title mt-5">
          {c.title}
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">{philosophy.intro}</p>
      </section>

      <section className="section about-layout" id="quien-soy">
        <div>
          <SectionLabel number="01">{c.whoLabel}</SectionLabel>
          <h2 className="display-heading">
            {c.whoTitle[0]}
            <br />
            {c.whoTitle[1]}
          </h2>
        </div>
        <div>
          <div className="experience">
            {c.story[0]}
            <span className="text-foreground">{c.story[1]}</span>
          </div>
          <div className="about-copy">
            {philosophy.who.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <dl className="phi-facts">
            {philosophy.facts.map((fact) => (
              <div key={fact.label}>
                {fact.value === "days" ? <DaysCount /> : <dt>{fact.value}</dt>}
                <dd>{fact.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section" id="principios">
        <SectionLabel number="02">{c.believeLabel}</SectionLabel>
        <h2 className="display-heading mb-9">{c.believeTitle}</h2>
        <div className="principles-grid">
          {philosophy.principles.map((item, i) => (
            <div className="process-step" key={item.title}>
              <span>{pad(i + 1)}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="camino">
        <SectionLabel number="03">{c.pathLabel}</SectionLabel>
        <h2 className="display-heading mb-9">{c.pathTitle}</h2>
        <div className="path-grid">
          {philosophy.path.map((item, i) => (
            <div className="process-step" key={item.title}>
              <span>{pad(i + 1)}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section phi-practice" id="en-la-practica">
        <div>
          <SectionLabel number="04">{c.practiceLabel}</SectionLabel>
          <h2 className="display-heading">
            {c.practiceTitle[0]}
            <br />
            {c.practiceTitle[1]}
          </h2>
        </div>
        <div>
          <p className="about-copy">{philosophy.practice}</p>
          <div className="phi-links">
            <a
              className="inline-link"
              href={localizePath("/politicas/filosofia-de-trabajo", lang)}
            >
              {c.workPhilosophy} <ArrowUpRight size={16} />
            </a>
            <a className="inline-link" href={localizePath("/servicios", lang)}>
              {c.seeServices} <ArrowUpRight size={16} />
            </a>
            <a className="inline-link" href={localizePath("/trabajos", lang)}>
              {c.seeWorks} <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </section>

      <FinalCta />
    </main>
  );
}
