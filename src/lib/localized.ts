import type { Lang } from "@/lib/i18n";
import {
  faqsEn,
  philosophyEn,
  processEn,
  projectsEn,
  servicesEn,
  webProjectsEn,
} from "@/lib/content-en";
import { philosophy } from "@/lib/philosophy-data";
import { formatPolicyDate, policies, type Policy } from "@/lib/policies-data";
import { formatPolicyDateEn, policiesEn } from "@/lib/policies-en";
import {
  faqs,
  homeFaqKeys,
  process,
  projects,
  serviceFaqKeysFor,
  services,
  type FaqKey,
  type Project,
  type Service,
} from "@/lib/site-data";
import { webProjects, type WebProject } from "@/lib/web-projects";

// Los contenidos del sitio en el idioma pedido. En español devuelve los datos tal cual; en inglés, los
// mismos con los textos traducidos de content-en.ts encima (lo que no se traduce, como fotos, slugs o
// nombres propios, queda igual).

export function getServices(lang: Lang): Service[] {
  if (lang === "es") return services;
  return services.map((service) => ({ ...service, ...servicesEn[service.slug] }) as Service);
}

export function getProjects(lang: Lang): Project[] {
  if (lang === "es") return projects;
  return projects.map((project) => {
    const en = projectsEn[project.slug];
    if (!en) return project;
    const { testimonial: enTestimonial, ...texts } = en;
    const testimonial =
      "testimonial" in project && enTestimonial
        ? { ...project.testimonial, ...enTestimonial }
        : undefined;
    return { ...project, ...texts, ...(testimonial ? { testimonial } : {}) } as Project;
  });
}

export function getProcess(lang: Lang) {
  return lang === "es" ? process : processEn;
}

function faqFor(key: FaqKey, lang: Lang) {
  return lang === "en" ? (faqsEn[key] ?? faqs[key]) : faqs[key];
}

export function getHomeFaqs(lang: Lang) {
  return homeFaqKeys.map((key) => faqFor(key, lang));
}

export function getServiceFaqs(slug: string, lang: Lang) {
  return serviceFaqKeysFor(slug).map((key) => faqFor(key, lang));
}

export function getPhilosophy(lang: Lang) {
  return lang === "es" ? philosophy : { ...philosophy, ...philosophyEn };
}

export function getPolicies(lang: Lang): Policy[] {
  return lang === "es" ? policies : policiesEn;
}

export function findPolicyIn(slug: string, lang: Lang) {
  return getPolicies(lang).find((policy) => policy.slug === slug);
}

export function formatDate(iso: string, lang: Lang) {
  return lang === "es" ? formatPolicyDate(iso) : formatPolicyDateEn(iso);
}

export function getWebProjects(lang: Lang): WebProject[] {
  if (lang === "es") return webProjects;
  return webProjects.map((site) => ({ ...site, ...webProjectsEn[site.slug] }));
}
