import { localizePath, type Lang } from "@/lib/i18n";
import { getServices } from "@/lib/localized";
import type { Policy } from "@/lib/policies-data";
import { instagram, type Project } from "@/lib/site-data";
import { absoluteUrl, pageHead } from "@/lib/site-seo";

// Título y descripción de cada página para Google y las redes, en los dos idiomas. Las rutas de
// español (src/routes/*.tsx) y las de inglés (src/routes/en/*.tsx) usan estas mismas funciones.

type Crumb = { name: string; path: string };

function crumbs(lang: Lang, items: [string, string][]): Crumb[] {
  const home: Crumb = { name: lang === "en" ? "Home" : "Inicio", path: localizePath("/", lang) };
  return [home, ...items.map(([name, esPath]) => ({ name, path: localizePath(esPath, lang) }))];
}

const servicesTitle = { es: "Servicios", en: "Services" } as const;
const worksTitle = { es: "Trabajos", en: "Work" } as const;

export function servicesHead(lang: Lang) {
  return lang === "es"
    ? pageHead(
        "Servicios de diseño gráfico, branding y web — DISAINER",
        "Diseño gráfico, identidad de marca y desarrollo web desde Zárate, Buenos Aires. Encontrá el servicio para tu próximo proyecto.",
        "/servicios",
        crumbs(lang, [[servicesTitle.es, "/servicios"]]),
      )
    : pageHead(
        "Graphic design, branding and web services — DISAINER",
        "Graphic design, brand identity and web development from Buenos Aires, Argentina, to the world. Find the right service for your next project.",
        "/en/services",
        crumbs(lang, [[servicesTitle.en, "/servicios"]]),
      );
}

const serviceMeta: Record<string, Record<Lang, { title: string; description: string }>> = {
  "diseno-grafico": {
    es: {
      title: "Diseño gráfico en Zárate, Buenos Aires — DISAINER",
      description:
        "Diseñador gráfico freelance en Zárate, Buenos Aires. Piezas digitales, diseño editorial, packaging y comunicación visual para tu marca.",
    },
    en: {
      title: "Graphic design from Argentina — DISAINER",
      description:
        "Freelance graphic designer based in Buenos Aires, Argentina. Digital pieces, editorial design, packaging and visual communication for your brand.",
    },
  },
  branding: {
    es: {
      title: "Branding en Zárate, Buenos Aires — DISAINER",
      description:
        "Branding e identidad visual en Zárate, Buenos Aires. Logotipos, sistemas de marca y dirección visual con personalidad. Hablemos de tu marca.",
    },
    en: {
      title: "Branding and visual identity — DISAINER",
      description:
        "Branding and visual identity from Buenos Aires, Argentina. Logos, brand systems and art direction with personality. Let's talk about your brand.",
    },
  },
  "diseno-web": {
    es: {
      title: "Diseño web en Zárate, Buenos Aires — DISAINER",
      description:
        "Diseñador web freelance en Zárate, Buenos Aires. Sitios rápidos, adaptados a celulares y preparados para que encuentren tu negocio.",
    },
    en: {
      title: "Web design — DISAINER",
      description:
        "Freelance web designer based in Buenos Aires, Argentina. Fast, mobile-friendly websites built so people can find your business.",
    },
  },
  "social-media": {
    es: {
      title: "Diseño para social media en Zárate, Buenos Aires — DISAINER",
      description:
        "Diseño para social media y redes sociales en Zárate, Buenos Aires. Posts, carruseles, stories y sistema visual para que tu perfil se reconozca.",
    },
    en: {
      title: "Social media design — DISAINER",
      description:
        "Social media design from Buenos Aires, Argentina. Posts, carousels, stories and a visual system that makes your profile recognizable.",
    },
  },
  "ux-ui": {
    es: {
      title: "Diseño UX/UI en Zárate, Buenos Aires — DISAINER",
      description:
        "Diseño UX/UI en Zárate, Buenos Aires. Wireframes, interfaces en Figma y prototipos navegables para sitios y aplicaciones. Hablemos de tu proyecto.",
    },
    en: {
      title: "UX/UI design — DISAINER",
      description:
        "UX/UI design from Buenos Aires, Argentina. Wireframes, Figma interfaces and clickable prototypes for websites and apps. Let's talk about your project.",
    },
  },
};

/** slug = el de español (diseno-grafico, branding, diseno-web, social-media, ux-ui). */
export function serviceHead(slug: string, lang: Lang) {
  const meta = serviceMeta[slug]?.[lang];
  const service = getServices(lang).find((item) => item.slug === slug);
  if (!meta || !service) return {};
  const esPath = `/servicios/${slug}`;
  return pageHead(
    meta.title,
    meta.description,
    localizePath(esPath, lang),
    crumbs(lang, [
      [servicesTitle[lang], "/servicios"],
      [service.name, esPath],
    ]),
  );
}

export function worksHead(lang: Lang) {
  return lang === "es"
    ? pageHead(
        "Trabajos de diseño gráfico, branding y web — DISAINER",
        "Explorá los proyectos de DISAINER: Ales, DAAB, Hierro Negro, Kamala, Laurel, Mucamo, Nico, Queseamasa, Wonder, Vibes-Me y sitios web. Desde Zárate, Buenos Aires.",
        "/trabajos",
        crumbs(lang, [[worksTitle.es, "/trabajos"]]),
      )
    : pageHead(
        "Graphic design, branding and web work — DISAINER",
        "Explore DISAINER's projects: Ales, DAAB, Hierro Negro, Kamala, Laurel, Mucamo, Nico, Queseamasa, Wonder, Vibes-Me and live websites. From Argentina to the world.",
        "/en/work",
        crumbs(lang, [[worksTitle.en, "/trabajos"]]),
      );
}

/** project = ya en el idioma de la página (getProjects(lang)). */
export function projectHead(project: Project | undefined, lang: Lang) {
  if (!project)
    return {
      meta: [
        { title: lang === "en" ? "Project not available — DISAINER" : "Proyecto no disponible — DISAINER" },
        { name: "robots", content: "noindex" },
      ],
    };
  const category = project.category.toLowerCase();
  const esPath = `/trabajos/${project.slug}`;
  return pageHead(
    lang === "en"
      ? `${project.name} — ${project.category} project — DISAINER`
      : `${project.name} — Proyecto de ${category} — DISAINER`,
    lang === "en"
      ? `Discover ${project.name}, a ${category} project from the portfolio of DISAINER, graphic and web designer from Buenos Aires, Argentina.`
      : `Conocé ${project.name}, un proyecto de ${category} del portfolio de DISAINER, diseñador gráfico y web en Zárate, Buenos Aires.`,
    localizePath(esPath, lang),
    crumbs(lang, [
      [worksTitle[lang], "/trabajos"],
      [project.name, esPath],
    ]),
  );
}

export function philosophyHead(lang: Lang) {
  const path = localizePath("/filosofia", lang);
  const head =
    lang === "es"
      ? pageHead(
          "Filosofía — DISAINER | Diseñador gráfico y desarrollador web en Zárate",
          "La forma de pensar detrás de DISAINER: ideas claras, diseño con intención y trabajo mano a mano. 20 años de experiencia en diseño gráfico, branding y web desde Zárate.",
          path,
        )
      : pageHead(
          "Philosophy — DISAINER | Graphic designer and web developer from Argentina",
          "The thinking behind DISAINER: clear ideas, design with intent and working side by side. 20 years of experience in graphic design, branding and web.",
          path,
        );
  return {
    ...head,
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Agustín González Lartigue",
          alternateName: "DISAINER",
          url: absoluteUrl(path),
          jobTitle:
            lang === "en" ? "Graphic designer and web developer" : "Diseñador gráfico y desarrollador web",
          sameAs: [instagram],
          address: {
            "@type": "PostalAddress",
            addressLocality: "Zárate",
            addressRegion: "Buenos Aires",
            addressCountry: "AR",
          },
        }),
      },
    ],
  };
}

export function contactHead(lang: Lang) {
  return lang === "es"
    ? pageHead(
        "Contacto — DISAINER | Diseñador gráfico y desarrollador web en Zárate",
        "Escribime por el formulario, por WhatsApp o por Instagram. Diseño gráfico, branding y diseño web desde Zárate, Buenos Aires. Respuesta directa, sin vueltas.",
        "/contacto",
      )
    : pageHead(
        "Contact — DISAINER | Graphic designer and web developer",
        "Write to me through the form, on WhatsApp or on Instagram. Graphic design, branding and web design from Argentina to the world. Straight answers, no detours.",
        "/en/contact",
      );
}

export function policiesHead(lang: Lang) {
  return lang === "es"
    ? pageHead(
        "Políticas — DISAINER",
        "Filosofía de trabajo, política de privacidad, términos y condiciones y responsabilidad social de DISAINER, diseñador gráfico y desarrollador web en Zárate.",
        "/politicas",
      )
    : pageHead(
        "Policies — DISAINER",
        "Work philosophy, privacy policy, terms and conditions and social responsibility of DISAINER, graphic designer and web developer.",
        "/en/policies",
      );
}

/** policy = ya en el idioma de la página (findPolicyIn(slug, lang)). */
export function policyHead(policy: Policy | undefined, lang: Lang) {
  if (!policy) return {};
  return pageHead(
    `${policy.title} — DISAINER`,
    policy.description,
    `${localizePath("/politicas", lang)}/${policy.slug}`,
  );
}
