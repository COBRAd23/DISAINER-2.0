import { Breadcrumbs, SectionLabel, WhatsAppButton } from "@/components/site/content";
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
export const inkThemeHeadScript = `(function(){try{var p=location.pathname.replace(/\\/+$/,"");if(p==="/contacto")document.documentElement.classList.add("${inkThemeClass}")}catch(e){}})();`;

export function ContactPage() {
  // Al llegar navegando desde otra página (o al irse), se pone y se saca el negativo.
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add(inkThemeClass);
    return () => html.classList.remove(inkThemeClass);
  }, []);
  return (
    <main>
      <section className="page-hero">
        <Breadcrumbs items={[{ name: "Contacto" }]} />
        <span className="eyebrow text-primary">Hablemos</span>
        <h1 className="page-title mt-5">
          Contacto
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">
          Contame qué necesitás y vemos cómo resolverlo. Respuesta directa, sin vueltas.
        </p>
      </section>
      <section className="section contact-direct">
        <div>
          <SectionLabel number="01">Directo, sin vueltas</SectionLabel>
          <h2 className="display-heading">
            Escribime
            <br />y arrancamos.
          </h2>
          <p className="about-copy">
            Completá el formulario y te respondo por email. Si preferís algo más rápido, escribime
            directo por WhatsApp o por Instagram.
          </p>
          <div className="contact-channels">
            <WhatsAppButton label="Escribir por WhatsApp" />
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
