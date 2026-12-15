import { langFromPath, localizePath, toSpanishPath } from "@/lib/i18n";

export const SITE_URL = "https://iamdisainer.com";

// Imagen que se ve al compartir un link (WhatsApp, LinkedIn, etc.): 1200 x 630, una por idioma.
const OG_IMAGE_READY: boolean = true;
const OG_IMAGE = {
  es: { path: "/og-image.jpg", alt: "DISAINER: busto de mármol y la frase «Diseñar es decidir. Lo demás sobra.»" },
  en: { path: "/og-image-en.jpg", alt: "DISAINER: marble bust and the line “Design is deciding. The rest is noise.”" },
} as const;

export function absoluteUrl(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageHead(
  title: string,
  description: string,
  path: string,
  crumbs: { name: string; path: string }[] = [],
) {
  const url = absoluteUrl(path);
  // El idioma sale de la dirección (/en/... es inglés). Cada página avisa a Google cuál es su par.
  const lang = langFromPath(path);
  const esPath = toSpanishPath(path);
  const enPath = localizePath(esPath, "en");
  const og = OG_IMAGE[lang];

  return {
    meta: [
      { title },
      { property: "og:locale", content: lang === "en" ? "en_US" : "es_AR" },
      { property: "og:locale:alternate", content: lang === "en" ? "es_AR" : "en_US" },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary_large_image" },
      ...(OG_IMAGE_READY
        ? [
            { property: "og:image", content: absoluteUrl(og.path) },
            { property: "og:image:width", content: "1200" },
            { property: "og:image:height", content: "630" },
            { property: "og:image:alt", content: og.alt },
            { name: "twitter:image", content: absoluteUrl(og.path) },
            { name: "twitter:image:alt", content: og.alt },
          ]
        : []),
    ],
    links: [
      { rel: "canonical", href: url },
      { rel: "alternate", hrefLang: "es", href: absoluteUrl(esPath) },
      { rel: "alternate", hrefLang: "en", href: absoluteUrl(enPath) },
      { rel: "alternate", hrefLang: "x-default", href: absoluteUrl(esPath) },
    ],
    scripts: crumbs.length
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: crumbs.map((crumb, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: crumb.name,
                item: absoluteUrl(crumb.path),
              })),
            }),
          },
        ]
      : [],
  };
}
