import { Breadcrumbs, SectionLabel, WhatsAppButton } from "@/components/site/content";
import { useCopy } from "@/lib/copy";
import { ContactForm } from "@/components/site/contact-form";
import { ArrowUpRight } from "lucide-react";
import { instagram } from "@/lib/site-data";
import { useEffect } from "react";

/** Clase de <html> que da vuelta la paleta: fondo negro y todo lo demás beige (ver styles.css). */
export const inkThemeClass = "theme-ink";

/**
 * Script del <head>: si se entra directo a Contacto, la página ya se pinta en negativo desde el primer
 * cuadro, sin un destello beige antes de que cargue el JS.
 */
export const inkThemeHeadScript = `(function(){try{var p=location.pathname.replace(/\\/+$/,"");if(p==="/contacto"||p==="/en/contact")document.documentElement.classList.add("${inkThemeClass}")}catch(e){}})();`;

export function ContactPage() {
  // Al llegar navegando desde otra página (o al irse), se pone y se saca el negativo.
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add(inkThemeClass);
    return () => html.classList.remove(inkThemeClass);
  }, []);
  const t = useCopy();
  const c = t.contact;
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: c.crumb }]} />
        <span className="eyebrow text-primary">{c.eyebrow}</span>
        <h1 className="page-title mt-5">
          {c.title}
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">{c.intro}</p>
      </section>
      <section className="section contact-direct">
        <div>
          <SectionLabel number="01">{c.directLabel}</SectionLabel>
          <h2 className="display-heading">
            {c.directTitle[0]}
            <br />
            {c.directTitle[1]}
          </h2>
          <p className="about-copy">{c.directText}</p>
          <div className="contact-channels">
            <WhatsAppButton label={c.whatsapp} />
            <a className="inline-link" href={instagram} target="_blank" rel="noopener noreferrer">
              Instagram <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div>
          <ContactForm />
        </div>
      </section>
    </main>
  );
}
