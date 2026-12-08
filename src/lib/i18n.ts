import { createContext, useContext } from "react";

// Idiomas del sitio. El español va en la raíz (iamdisainer.com/...) y el inglés en /en/...
// Los componentes usan siempre la dirección en español y la pasan por localizePath() para el idioma
// que toque; así hay una sola lista de rutas y nada se rompe si mañana se traduce otra página.

export type Lang = "es" | "en";

/** Prefijo de las páginas en inglés. */
export const EN_PREFIX = "/en";

/** Rutas fijas: español → inglés (la home va aparte). */
const staticPaths: [es: string, en: string][] = [
  ["/servicios", "/services"],
  ["/trabajos", "/work"],
  ["/filosofia", "/philosophy"],
  ["/contacto", "/contact"],
  ["/politicas", "/policies"],
];

/** Partes de la dirección que cambian de nombre en inglés (servicios y políticas). */
const segmentNames: Record<string, string> = {
  "diseno-grafico": "graphic-design",
  "diseno-web": "web-design",
  "filosofia-de-trabajo": "work-philosophy",
  "politica-de-privacidad": "privacy-policy",
  "terminos-y-condiciones": "terms-and-conditions",
  "responsabilidad-social": "social-responsibility",
};
const segmentNamesBack = Object.fromEntries(
  Object.entries(segmentNames).map(([es, en]) => [en, es]),
);

/** Idioma de una dirección: /en o /en/... es inglés; todo lo demás, español. */
export function langFromPath(pathname: string): Lang {
  return pathname === EN_PREFIX || pathname.startsWith(`${EN_PREFIX}/`) ? "en" : "es";
}

function splitHash(path: string): [string, string] {
  const i = path.indexOf("#");
  return i === -1 ? [path, ""] : [path.slice(0, i), path.slice(i)];
}

/** Lleva una dirección en español al idioma pedido. "/servicios/diseno-web" → "/en/services/web-design". */
export function localizePath(esPath: string, lang: Lang) {
  if (lang === "es") return esPath;
  const [path, hash] = splitHash(esPath);
  const clean = path.replace(/\/+$/, "") || "/";
  if (clean === "/") return `${EN_PREFIX}${hash ? `/${hash}` : ""}`;
  for (const [es, en] of staticPaths) {
    if (clean === es || clean.startsWith(`${es}/`)) {
      const rest = clean
        .slice(es.length)
        .split("/")
        .map((part) => segmentNames[part] ?? part)
        .join("/");
      return `${EN_PREFIX}${en}${rest}${hash}`;
    }
  }
  return `${EN_PREFIX}${clean}${hash}`;
}

/** La inversa: de una dirección en inglés a la misma página en español. */
export function toSpanishPath(path: string) {
  const [raw, hash] = splitHash(path);
  if (langFromPath(raw) === "es") return path;
  const clean = raw.slice(EN_PREFIX.length).replace(/\/+$/, "") || "/";
  if (clean === "/") return `/${hash}`;
  for (const [es, en] of staticPaths) {
    if (clean === en || clean.startsWith(`${en}/`)) {
      const rest = clean
        .slice(en.length)
        .split("/")
        .map((part) => segmentNamesBack[part] ?? part)
        .join("/");
      return `${es}${rest}${hash}`;
    }
  }
  return `${clean}${hash}`;
}

/** La misma página en el otro idioma (para el botón ES / EN y los enlaces hreflang). */
export function alternatePath(pathname: string) {
  return langFromPath(pathname) === "es"
    ? localizePath(pathname, "en")
    : toSpanishPath(pathname);
}

const LangContext = createContext<Lang>("es");

/** Lo pone el layout raíz según la dirección. Fuera de él (por ejemplo en los tests) vale español. */
export const LangProvider = LangContext.Provider;

export function useLang(): Lang {
  return useContext(LangContext);
}

/** Atajo para los componentes: el idioma actual y una función para armar enlaces en ese idioma. */
export function useLocale() {
  const lang = useLang();
  return { lang, href: (esPath: string) => localizePath(esPath, lang) };
}
