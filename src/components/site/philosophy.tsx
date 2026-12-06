import { ArrowUpRight, Breadcrumbs, FinalCta, SectionLabel } from "@/components/site/content";
import { philosophy } from "@/lib/philosophy-data";

const pad = (n: number) => String(n).padStart(2, "0");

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
            Diseño desde siempre.
          </h2>
        </div>
        <div>
          <div className="experience">
            20<span className="text-foreground"> años.</span>
          </div>
          <div className="about-copy">
            {philosophy.who.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <dl className="phi-facts">
            {philosophy.facts.map((fact) => (
              <div key={fact.value}>
                <dt>{fact.value}</dt>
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
