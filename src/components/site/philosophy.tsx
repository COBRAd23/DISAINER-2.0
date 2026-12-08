import { useEffect, useRef } from "react";
import { ArrowUpRight, Breadcrumbs, FinalCta, SectionLabel } from "@/components/site/content";
import { philosophy } from "@/lib/philosophy-data";

const pad = (n: number) => String(n).padStart(2, "0");

/** Días enteros desde una fecha (AAAA-MM-DD) hasta "now". */
export function daysSince(start: string, now: Date = new Date()) {
  const from = new Date(`${start}T00:00:00`);
  return Math.max(0, Math.floor((now.getTime() - from.getTime()) / 86400000));
}

const formatDays = (n: number) => n.toLocaleString("es-AR");

/**
 * Los días de oficio: el número real (desde philosophy.careerStart) y, cuando aparece en pantalla,
 * cuenta desde cero hasta llegar. Con "reducir movimiento" aparece directo.
 */
function DaysCount() {
  const ref = useRef<HTMLElement>(null);
  const total = daysSince(philosophy.careerStart);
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
        el.textContent = formatDays(Math.round(total * eased));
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
  }, [total]);
  return (
    <dt ref={ref} suppressHydrationWarning>
      {formatDays(total)}
    </dt>
  );
}

export function PhilosophyPage() {
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: "Filosofía" }]} />
        <span className="eyebrow text-primary">Detrás de DISAINER</span>
        <h1 className="page-title mt-5">
          Filosofía
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">{philosophy.intro}</p>
      </section>

      <section className="section about-layout" id="quien-soy">
        <div>
          <SectionLabel number="01">Quién soy</SectionLabel>
          <h2 className="display-heading">
            Soy Agustín.
            <br />
            Diseñador Gráfico.
          </h2>
        </div>
        <div>
          <div className="experience">
            Mi<span className="text-foreground"> historia.</span>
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
        <SectionLabel number="02">Lo que creo</SectionLabel>
        <h2 className="display-heading mb-9">Seis ideas que no negocio.</h2>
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
        <SectionLabel number="03">El camino</SectionLabel>
        <h2 className="display-heading mb-9">Del papel a la pantalla.</h2>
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
          <SectionLabel number="04">En la práctica</SectionLabel>
          <h2 className="display-heading">
            De las ideas
            <br />
            al trabajo diario.
          </h2>
        </div>
        <div>
          <p className="about-copy">{philosophy.practice}</p>
          <div className="phi-links">
            <a className="inline-link" href="/politicas/filosofia-de-trabajo">
              Filosofía de Trabajo <ArrowUpRight size={16} />
            </a>
            <a className="inline-link" href="/servicios">
              Ver servicios <ArrowUpRight size={16} />
            </a>
            <a className="inline-link" href="/trabajos">
              Ver trabajos <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </section>

      <FinalCta />
    </main>
  );
}
