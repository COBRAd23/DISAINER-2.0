// Piezas del hero. Todas viven en public/images/hero/ y se pueden reemplazar
// manteniendo el nombre del archivo (o cambiando el nombre acá).
//
// - "base": la imagen de partida (fondo beige + letras negras + busto).
// - "variants": las piezas que se ven adentro de la tinta, en este orden.
// - "mobile" es opcional: si no existe, en celular se usa la versión de escritorio.

export type HeroVariant = { name: string; desktop: string; mobile?: string };

export const heroArt = {
  desktop: { base: "/images/hero/base.webp", width: 2560, height: 1440 },
  mobile: { base: "/images/hero/base-m.webp", width: 1080, height: 1920 },
};

export const heroVariants: HeroVariant[] = [
  {
    name: "Amarillo inflado",
    desktop: "/images/hero/01-amarillo-inflado.webp",
    mobile: "/images/hero/01-amarillo-inflado-m.webp",
  },
  {
    name: "Naranja brillante",
    desktop: "/images/hero/02-naranja-brillante.webp",
    mobile: "/images/hero/02-naranja-brillante-m.webp",
  },
  {
    name: "Naranja peluche",
    desktop: "/images/hero/03-naranja-peluche.webp",
    mobile: "/images/hero/03-naranja-peluche-m.webp",
  },
  {
    name: "Piedra",
    desktop: "/images/hero/04-piedra.webp",
    mobile: "/images/hero/04-piedra-m.webp",
  },
  {
    name: "Burbujas",
    desktop: "/images/hero/05-burbujas.webp",
    mobile: "/images/hero/05-burbujas-m.webp",
  },
  {
    name: "Globo negro",
    desktop: "/images/hero/06-globo-negro.webp",
    mobile: "/images/hero/06-globo-negro-m.webp",
  },
];
