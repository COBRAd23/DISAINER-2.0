// Sitios web que realicé: aparecen como "trabajos relacionados" en la página de Diseño web.
// Cada uno se abre en una ventana dentro de la página para poder navegarlo.

export type WebProject = {
  slug: string;
  name: string;
  category: string;
  /** Dirección del sitio (se abre en la ventana y en una pestaña nueva). */
  url: string;
  /** Dirección corta para mostrar. */
  host: string;
  cover: string;
  alt: string;
};

/** La página de servicio donde se muestran. */
export const webServiceSlug = "diseno-web";

export const webProjects: WebProject[] = [
  {
    slug: "afp-viajes",
    name: "AFP Viajes",
    category: "Sitio web · Transporte corporativo 24/7",
    url: "https://afpviajes.com.ar/",
    host: "afpviajes.com.ar",
    cover: "/images/afp-cover.webp",
    alt: "Portada del sitio web de AFP Viajes: una combi de transporte corporativo en ruta al atardecer",
  },
  {
    slug: "edc-arborismo",
    name: "EDC Arborismo",
    category: "Sitio web · Arboricultura técnica y poda de altura",
    url: "https://edcarborismo.com.ar/",
    host: "edcarborismo.com.ar",
    cover: "/images/edc-cover.webp",
    alt: "Portada del sitio web de EDC Arborismo: un trepador en un árbol dentro de un círculo verde",
  },
  {
    slug: "gr-brass-catalogo",
    name: "GR Brass",
    category: "Catálogo web · Fundas y mochilas para instrumentos de viento",
    url: "https://grbrasscatalogo.netlify.app/",
    host: "grbrasscatalogo.netlify.app",
    cover: "/images/grbrass-cover.webp",
    alt: "Portada del catálogo web de GR Brass: una mochila de cuero para trompeta sobre fondo oscuro",
  },
];
