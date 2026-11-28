export const whatsapp = "https://wa.me/5491161030981";
export const instagram = "https://www.instagram.com/iamdisainer/";
export const areas = [
  "Zárate",
  "Campana",
  "Baradero",
  "Belén de Escobar",
  "CABA",
  "Rosario",
  "La Plata",
];
export const projects = [
  {
    slug: "ales",
    name: "Ales",
    category: "Identidad visual · Branding",
    description: "Una identidad que encuentra su propia voz.",
  },
  {
    slug: "daab",
    name: "DAAB",
    category: "Branding · Diseño gráfico",
    description: "Carácter, estructura y una marca sin vueltas.",
  },
  {
    slug: "hierro-negro",
    name: "Hierro Negro",
    category: "Identidad visual · Dirección de arte",
    description: "Una marca con fuerza desde el primer trazo.",
  },
  {
    slug: "kamala",
    name: "Kamala",
    category: "Branding · Packaging",
    description: "Una identidad pensada para conectar.",
  },
  {
    slug: "laurel",
    name: "Laurel",
    category: "Identidad visual · Diseño gráfico",
    description: "Diseño que deja una huella propia.",
  },
  {
    slug: "mucamo",
    name: "Mucamo",
    category: "Branding · Diseño web",
    description: "Una presencia de marca en cada detalle.",
  },
  {
    slug: "nico",
    name: "Nico",
    category: "Identidad visual · Diseño web",
    description: "Una marca personal con una mirada distinta.",
  },
  {
    slug: "queseamasa",
    name: "Queseamasa",
    category: "Branding · Packaging",
    description: "Una identidad con ingredientes propios.",
  },
  {
    slug: "wonder",
    name: "Wonder",
    category: "Branding · Diseño web",
    description: "Una marca que invita a mirar diferente.",
  },
];
export type Project = (typeof projects)[number];
export const services = [
  {
    slug: "diseno-grafico",
    name: "Diseño gráfico",
    number: "01",
    tagline: "Ideas que se ven. Diseño que comunica.",
    description:
      "Piezas que dicen lo que tu marca necesita. Sin ruido, sin vueltas. Con intención.",
    intro:
      "Tu marca tiene algo para decir. Hagamos que se vea. Diseño gráfico para negocios de Zárate, Buenos Aires y donde estés.",
    included: [
      "Diseño de piezas digitales",
      "Papelería y material institucional",
      "Diseño editorial",
      "Gráfica para redes sociales",
      "Packaging y etiquetas",
      "Archivos listos para producción",
    ],
    related: ["daab", "laurel", "hierro-negro"],
  },
  {
    slug: "branding",
    name: "Branding",
    number: "02",
    tagline: "No es solo un logo. Es tu identidad.",
    description:
      "Marcas con personalidad. Una identidad sólida que te diferencia y conecta con tu gente.",
    intro:
      "Una buena marca no pasa desapercibida. Construyamos una identidad que tenga sentido, carácter y un lugar propio.",
    included: [
      "Concepto y dirección de marca",
      "Diseño de logotipo",
      "Sistema de identidad visual",
      "Paleta cromática y tipografías",
      "Aplicaciones de marca",
      "Manual de identidad",
    ],
    related: ["ales", "kamala", "queseamasa"],
  },
  {
    slug: "diseno-web",
    name: "Diseño web",
    number: "03",
    tagline: "Tu marca, en su mejor versión digital.",
    description:
      "Sitios rápidos, claros y con carácter. Pensados para que te encuentren y te contacten.",
    intro:
      "Tu sitio tiene que hacer más que verse bien. Diseño y desarrollo web para que tu negocio tenga una presencia clara, rápida y fácil de encontrar.",
    included: [
      "Diseño a medida",
      "Adaptación a celulares",
      "Desarrollo del sitio",
      "SEO técnico inicial",
      "Integración con WhatsApp",
      "Publicación y puesta en marcha",
    ],
    related: ["mucamo", "nico", "wonder"],
  },
];
export type Service = (typeof services)[number];
export const homeFaqs = [
  {
    question: "¿Trabajás solo en Zárate?",
    answer:
      "No. Estoy en Zárate, pero trabajo de forma remota con marcas de Buenos Aires y de cualquier lugar. Lo importante es el proyecto, no la distancia.",
  },
  {
    question: "¿Podemos empezar desde cero?",
    answer:
      "Sí. Podemos construir una identidad desde la primera idea o darle una nueva dirección a una marca que ya existe.",
  },
  {
    question: "¿Cuánto cuesta un proyecto?",
    answer:
      "Cada proyecto tiene su alcance. Contame qué necesitás por WhatsApp y armamos una propuesta a medida, con entregables y tiempos claros.",
  },
  {
    question: "¿Cómo empezamos?",
    answer:
      "Mandame un mensaje. Charlamos sobre tu marca, tus objetivos y lo que necesitás. A partir de ahí, definimos el camino.",
  },
];
export const process = [
  { name: "Charlamos", description: "Tu negocio, tus ideas y el desafío. Primero, entender." },
  { name: "Definimos", description: "Un rumbo claro. Alcance, concepto y propuesta." },
  { name: "Diseñamos", description: "La idea toma forma. Probamos, ajustamos y afinamos." },
  { name: "Lanzamos", description: "Todo listo para salir. Entregables y próximos pasos." },
];
export function serviceFaqs(service: Service) {
  return [
    {
      question: `¿Qué incluye el servicio de ${service.name.toLowerCase()}?`,
      answer:
        "Los entregables se definen en la propuesta según lo que tu marca necesita. La lista de esta página es orientativa, no un paquete cerrado.",
    },
    {
      question: "¿Cuánto tiempo lleva?",
      answer:
        "Depende del alcance y de la información disponible. Antes de comenzar acordamos las etapas y el calendario de trabajo.",
    },
    {
      question: "¿Podés trabajar con mi marca actual?",
      answer:
        "Sí. Podemos partir de lo que ya tenés y definir qué conservar, qué mejorar y qué transformar.",
    },
  ];
}
