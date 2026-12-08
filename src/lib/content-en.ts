// Textos del sitio en INGLÉS. Los de español siguen en site-data.ts, philosophy-data.ts,
// policies-data.ts y web-projects.ts: acá van solo las traducciones, ordenadas igual, y localized.ts
// las junta según el idioma. Si cambiás un texto en español, buscá su par acá.
//
// BORRADOR de traducción: revisá que suene a vos. Las opiniones de los clientes están traducidas para
// que se lean en inglés; si preferís mostrarlas en su idioma original, se pueden dejar en español.

/** Lo que cambia de cada servicio en inglés (el resto, como el número o los trabajos, es igual). */
export const servicesEn: Record<
  string,
  { name: string; tagline: string; description: string; intro: string; included: string[] }
> = {
  "diseno-grafico": {
    name: "Graphic design",
    tagline: "Ideas you can see. Design that speaks.",
    description: "Pieces that say what your brand needs to say. No noise, no detours. With intent.",
    intro:
      "Your brand has something to say. Let's make it visible. Graphic design for businesses in Zárate, Buenos Aires and wherever you are.",
    included: [
      "Social media graphics",
      "Flyers, posters and brochures",
      "Stationery and corporate materials",
      "Packaging and labels",
      "Vehicle graphics and signage",
      "Print-ready files",
    ],
  },
  branding: {
    name: "Branding",
    tagline: "It's not just a logo. It's your identity.",
    description:
      "Brands with personality. A solid identity that sets you apart and connects with your people.",
    intro:
      "A good brand never goes unnoticed. Let's build an identity with meaning, character and a place of its own.",
    included: [
      "Positioning, audience and brand personality",
      "Creative concept and visual direction",
      "Logo and symbol design",
      "Color palette and typefaces",
      "Identity system and brand applications",
      "Brand guidelines",
    ],
  },
  "diseno-web": {
    name: "Web design",
    tagline: "Your brand, at its best online.",
    description: "Fast, clear websites with character. Built to be found and to get you contacted.",
    intro:
      "Your site has to do more than look good. Web design and development so your business has a presence that is clear, fast and easy to find.",
    included: [
      "Custom design",
      "Front-end development and mobile-ready layouts",
      "Performance optimization",
      "Technical SEO setup",
      "CMS, forms and WhatsApp integration",
      "Launch and go-live",
    ],
  },
  "social-media": {
    name: "Social media",
    tagline: "Make your feed look like your brand.",
    description:
      "Design for social media: posts, carousels and stories with their own identity, recognizable at a glance.",
    intro:
      "Posting often isn't enough if every post looks like a different brand. Social media design with a visual system of its own: consistent pieces and editable templates so your profile is recognizable and easy to keep up.",
    included: [
      "Posts, carousels and stories",
      "Visual system and feed grid",
      "Custom, editable templates",
      "Highlight covers, avatars and banners",
      "Campaign and launch graphics",
      "Adapted to every network and format",
    ],
  },
  "ux-ui": {
    name: "UX/UI",
    tagline: "Interfaces that make sense the first time.",
    description:
      "Experience and interface design: clear structure and simple journeys for websites and apps.",
    intro:
      "A beautiful screen nobody understands is useless. We organize the information, define how it flows and design every screen, with a prototype to test before development.",
    included: [
      "Research on goals and on the people who use it",
      "Information architecture and sitemap",
      "User flows and wireframes",
      "Interface design (UI) in Figma",
      "Clickable prototype to validate before building",
      "Design system and developer-ready handoff",
    ],
  },
};

export const faqsEn: Record<string, { question: string; answer: string }> = {
  proceso: {
    question: "What does the process look like once I hire you?",
    answer:
      "I start with a briefing to get to know your brand and your goals. Then come research, concept design, development and final delivery.",
  },
  tiempo: {
    question: "How long does a project take?",
    answer:
      "It depends on the complexity. A logo usually takes 1 to 2 weeks, while a full visual identity or a website can take 3 to 5 weeks. We always agree on a timeline before starting.",
  },
  pagos: {
    question: "How do payments work?",
    answer:
      "As a freelance designer, I ask for a 50% deposit to book your spot and start the project. The remaining 50% is paid before the final files are delivered.",
  },
  metodos: {
    question: "Which payment methods do you accept?",
    answer: "Bank transfer, Mercado Pago, and PayPal for clients outside Argentina.",
  },
  formatos: {
    question: "In which formats will I get my design?",
    answer:
      "You get a folder with vector files (AI, EPS or PDF) that never lose quality when enlarged, plus image files (PNG with transparent background and JPG) for social media and the web.",
  },
  ajustes: {
    question: "What if I don't like the first proposal?",
    answer:
      "The initial briefing helps avoid that, but every quote includes 3 rounds of revisions. Radical extra changes are quoted separately.",
  },
  logoBorroso: {
    question: "I already have a logo but it looks blurry. Can you fix it?",
    answer:
      "Of course! I can vectorize it or, if needed, rebrand it, always after looking at where your visual identity stands today.",
  },
  impresion: {
    question: "Does the quote include printing?",
    answer:
      "My service is design only. I deliver the final files ready for you to send to the print shop you trust.",
  },
};

export const processEn = [
  { name: "We talk", description: "Your business, your ideas and the challenge. Understanding comes first." },
  { name: "We define", description: "A clear direction. Scope, concept and proposal." },
  { name: "We design", description: "The idea takes shape. We test, adjust and refine." },
  { name: "We launch", description: "Ready to go out there. Deliverables and next steps." },
];

type ProjectEn = {
  title: string;
  category: string;
  description: string;
  metaDescription: string;
  overview: string[];
  included: string[];
  testimonial?: { quote: string; role: string };
};

export const projectsEn: Record<string, ProjectEn> = {
  ales: {
    title: "ALES Restaurant",
    category: "Identity · Branding",
    description: "A complete visual identity for a fine-dining restaurant.",
    metaDescription:
      "Branding and visual identity for ALES Restaurant: logotype, typography, palette, menus, signage and social media. Strategic design by Agustín González Lartigue.",
    overview: [
      "The identity for ALĒS set out to capture the essence of authentic, signature cooking. The name comes from a meaningful union: the combination of its owners' names, Alejandro and Esteban, giving the project a personal soul from the very start.",
      "The challenge was to create a brand that could live in harmony with industrial textures —like exposed brick— and the warmth of fire. To get there, I designed a condensed, elegant typeface with a distinctive detail in the “Ē”, adding a unique and memorable character.",
      "The color palette, made of earthy tones, terracotta and cream, evokes natural ingredients and the restaurant's welcoming atmosphere. This visual approach doesn't just define the physical space: it raises the perception of each dish before it's even tasted.",
      "The result: a signature brand that balances industrial strength with culinary sophistication, designed to last and stand out in a competitive market.",
    ],
    included: [
      "Primary logo and symbol design",
      "Color palette and typeface selection",
      "The brand's visual universe",
      "Social media applications",
      "Experience design",
      "Packaging with style",
      "Website / e-commerce design",
    ],
    testimonial: {
      quote:
        "An excellent professional. He achieved a cutting-edge look that boosted our brand right away.",
      role: "Owner",
    },
  },
  daab: {
    title: "DAAB — Dance and Art Bubble",
    category: "Identity · Branding",
    description: "A disruptive brand for events in Buenos Aires. 3D aesthetics and organic concepts.",
    metaDescription:
      "Branding and visual identity for DAAB (Dance and Art Bubble): logotype, social media, flyers, tickets, T-shirts and stationery. Design by Agustín González Lartigue.",
    overview: [
      "The complete visual identity and branding for DAAB (Dance and Art Bubble), a concept that blends dance and visual art in a creative, dynamic space. The goal was a brand that conveyed movement, creativity, flow and a sense of contemporary community.",
      "The word “Bubble” suggests a safe, immersive and experimental space where dance and art live together and inspire each other. The logo captures the essence of movement with bold, modern type and composition, and the vibrant palette —intense pink and magenta— reinforces that energy.",
    ],
    included: [
      "Primary logo and symbol design",
      "Color palette and typeface selection",
      "The brand's visual universe",
      "Usage variations",
      "Packaging with style",
      "Social media applications",
      "Flyers, tickets, T-shirts, stickers, brochures and posters",
    ],
    testimonial: {
      quote:
        "Great vision and execution. Agustín's work took our visual communication to a new level, with results that make an impact.",
      role: "Organizer",
    },
  },
  "hierro-negro": {
    title: "Hierro Negro",
    category: "Identity · Branding",
    description:
      "Identity for a craft ironwork shop: the strength of the material and the precision of the trade.",
    metaDescription:
      "Visual identity for Hierro Negro, a craft ironwork shop: logotype, social media, flyers, T-shirts, stickers and vehicle graphics. Design by Agustín González Lartigue.",
    overview: [
      "A visual identity project for a brand with a strong, modern, urban look. The goal was to build a solid, distinctive image able to convey power, style and personality through a bold graphic approach.",
      "The identity is built on a logotype with firm lines and bold type, paired with a palette of black, white and orange and metallic accents that evoke energy, endurance and visual impact. The system is completed with geometric patterns, dynamic compositions and mockups showing the brand on digital and physical media.",
    ],
    included: [
      "Primary logo and symbol design",
      "Color palette and typeface selection",
      "The brand's visual universe",
      "Social media applications",
      "Packaging, label and promotional mockups",
    ],
    testimonial: {
      quote:
        "A smooth handover, great design and clear concepts. The team truly understood what we wanted.",
      role: "Owner",
    },
  },
  kamala: {
    title: "Kamala Tea House",
    category: "360° Branding",
    description: "360° branding for a tea house: packaging, social media and digital platforms.",
    metaDescription:
      "360° branding for Kamala Tea House: visual identity, packaging, menus, QR codes, signage and social media. Design by Agustín González Lartigue.",
    overview: [
      "The challenge was to create an identity that captured the natural, cozy essence of the world of tea with a contemporary visual edge. I worked side by side with its owner, Ana Paula, in a complete consulting process to translate her values into a coherent visual system, with an organic palette that evokes the freshness of the earth and the warmth of the tea ritual.",
      "The work went from custom lettering and brand architecture to packaging and digital applications. The result is solid, adaptable communication that solved the brand's day-to-day needs and lets it connect with its community of “Tea Lovers”.",
    ],
    included: [
      "Visual identity",
      "Color palette",
      "The brand's visual universe",
      "Social media applications",
      "Packaging with style",
      "Flyers, menus, QR codes, signs and vinyls",
    ],
    testimonial: {
      quote:
        "Agustín captured the essence of Kamala with a unique sensitivity. Flawless design that conveys exactly who we are.",
      role: "Owner",
    },
  },
  laurel: {
    title: "Laurel Shoes",
    category: "Identity · Branding",
    description: "Identity for a designer footwear brand: minimalist, accessible luxury.",
    metaDescription:
      "Branding and visual identity for Laurel Shoes, a designer footwear brand: logotype, palette, social media and packaging. Design by Agustín González Lartigue.",
    overview: [
      "The Laurel Shoes concept was born from the need to convey success, quality and timeless style. I developed an identity based on the laurel wreath, a universal icon of distinction, reworked with a minimalist, modern design.",
      "The palette was key: deep greens and earth and ochre tones that connect with the botanical origin of the name and evoke the nobility of leather and the sophistication of handmade footwear. My job was to bring the owner's vision together into a coherent, easily recognizable brand positioned in accessible luxury.",
    ],
    included: [
      "Primary logo and symbol design",
      "Color palette and typeface selection",
      "The brand's visual universe",
      "Social media applications",
      "Packaging, label and promotional mockups",
    ],
    testimonial: {
      quote:
        "Design with style and precision. Agustín understood exactly what Laurel needed to stand out.",
      role: "Owner",
    },
  },
  mucamo: {
    title: "El Nuevo Mucamo",
    category: "Identity · Rebranding",
    description: "Identity for cleaning products, with a high-contrast palette.",
    metaDescription:
      "Rebranding and visual identity for El Nuevo Mucamo, cleaning products: logo, packaging, vehicle graphics and signage. Design by Agustín González Lartigue.",
    overview: [
      "A visual identity project for a cleaning products brand, with a modern, clean and highly recognizable look. The goal was a fresh, professional image that conveyed trust, effectiveness and closeness to the end user.",
      "The work included redesigning the main logo, usage variations, color palette, typefaces and a visual system applied to different pieces. I worked in Adobe Illustrator and Photoshop, taking care of every detail to achieve a solid, versatile identity that stays consistent across formats, with a minimalist, contemporary approach.",
    ],
    included: [
      "Visual identity: logo redesign",
      "Color palette",
      "The brand's visual universe",
      "Social media applications",
      "Packaging with style",
      "Vehicle graphics and commercial signage",
    ],
    testimonial: {
      quote:
        "Agustín created an identity that conveys trust and modernity. The El Nuevo Mucamo redesign was a total success.",
      role: "Owner",
    },
  },
  nico: {
    title: "Nico Saya — Bartender",
    category: "Identity · Personal brand",
    description: "A personal brand for a signature-cocktail bartender.",
    metaDescription:
      "Personal brand and visual identity for Nico Saya, signature-cocktail bartender: logotype, palette and applications. Design by Agustín González Lartigue.",
    overview: [
      "Building Nico Saya's brand meant capturing the agility, style and personality of what happens behind the bar, plus Nico's own bright, friendly and fun personality. The concept focused on an identity with high visibility in low-light settings, typical of the cocktail world.",
      "The vibrant fuchsia on deep black breaks away from the classic bar look and projects a modern, bold and energetic image. I designed a fast-reading, dynamic brand system, ideal for applications that go from professional apparel to bar items like coasters.",
    ],
    included: [
      "Primary logo and symbol design",
      "Color palette and typeface selection",
      "The brand's visual universe",
      "Usage variations",
      "Packaging with style",
      "Website / e-commerce design",
    ],
    testimonial: {
      quote:
        "Flawless design and professionalism. He captured the essence of my brand and took it to the next level.",
      role: "Bartender",
    },
  },
  queseamasa: {
    title: "Que Sea Masa",
    category: "Identity · Branding",
    description: "Identity for an artisan bakery, with an organic, edible touch.",
    metaDescription:
      "Branding for Que Sea Masa, an artisan bakery: visual identity, packaging, menus, signage, social media and web. Design by Agustín González Lartigue.",
    overview: [
      "The core concept was authenticity: from the oven to the visual identity. I developed a versatile identity, with characterful type and a palette inspired by dough and coffee. My role was to advise the owner on turning his passion for baking into a brand that works.",
      "The challenge wasn't just creating a logo, but building a visual ecosystem that conveyed freshness, artisan quality and closeness. The palette moves from cream tones to toasted browns that whet the appetite.",
    ],
    included: [
      "Visual identity: a logo that adapts to any medium",
      "Color palette",
      "The brand's visual universe",
      "Social media applications",
      "Packaging with style",
      "Menus, posters, signage and vinyls",
      "Embroidery and print designs",
      "Website / e-commerce design",
    ],
    testimonial: {
      quote:
        "A before and after for our brand. He captured the essence of the business and turned it into flawless design.",
      role: "Owner",
    },
  },
  wonder: {
    title: "Wonder English Institute",
    category: "Identity · Rebranding · Web",
    description: "Corporate identity and website for an English language institute.",
    metaDescription:
      "Corporate identity and website for Wonder English Institute: logotype, palette, social media and site design. Design by Agustín González Lartigue.",
    overview: [
      "Clarity and technology at the service of education. For Wonder English Institute I developed a complete visual identity that projects a cutting-edge educational image, and a friendly digital ecosystem that reflects its modern teaching method.",
      "The goal was to make academic information easy to reach through a clean, structured interface, so parents and students can move smoothly through the different levels. The palette of vibrant blues and light blues —which in education stand for intelligence, calm and technology— helps tell the levels apart visually, from Beginners to Mastery.",
    ],
    included: [
      "Primary logo and symbol design",
      "Color palette and typeface selection",
      "The brand's visual universe",
      "Social media applications",
      "Packaging, label and promotional mockups",
      "Website / e-commerce design",
    ],
    testimonial: {
      quote:
        "A key strategic ally. His work captured our essence with amazing modernity and clarity.",
      role: "Founder",
    },
  },
  vibesme: {
    title: "Vibes-Me — Mini cakes",
    category: "Identity · Packaging",
    description: "Brand and packaging for mini cakes: three flavors, three worlds of color.",
    metaDescription:
      "Identity and packaging for Vibes-Me mini cakes: logotype, flavor labels, tubs and social media pieces. Design by Agustín González Lartigue.",
    overview: [
      "Vibes-Me are mini cakes with big cravings, and the brand needed that same energy: a stacked logotype in thick, deliberately messy type that reads like a happy shout and works small on a lid or big on a tub.",
      "Each flavor has its own world of color: Black Cookies in midnight blue, Pistacho Crunch in green and yellow, and Choco Crunch in burgundy and cream. The system is completed with round lid labels, wraparound tubs and social media pieces with the tagline #YoLlevoLosVibes.",
    ],
    included: [
      "Logotype and variations",
      "Color palette by flavor",
      "Lid labels",
      "Tub design (packaging)",
      "Social media pieces",
    ],
  },
};

export const webProjectsEn: Record<string, { category: string; alt: string }> = {
  "afp-viajes": {
    category: "Website · 24/7 corporate transport",
    alt: "Cover of the AFP Viajes website: a corporate transport van on the road at sunset",
  },
  "edc-arborismo": {
    category: "Website · Technical arboriculture and tree climbing",
    alt: "Cover of the EDC Arborismo website: a climber in a tree inside a green circle",
  },
  "gr-brass-catalogo": {
    category: "Web catalog · Cases and backpacks for wind instruments",
    alt: "Cover of the GR Brass web catalog: a leather trumpet backpack on a dark background",
  },
};

export const philosophyEn = {
  intro:
    "Design is about deciding. Everything else is noise. This is the thinking behind every brand and every site I make.",
  who: [
    "I'm Agustín González Lartigue, an independent graphic designer and web developer. From Zárate, Buenos Aires, I help brands find their identity and take it into the digital world.",
    "I believe in clear ideas, design with intent and working side by side. No magic formulas. Just craft, judgment and drive.",
    "I've spent 20 years in graphic design and branding. I came up through large-format print, with my own printing business, and it left me with a habit: thinking about how what I design will look and work in the real world, not just on screen.",
    "Today I work with entrepreneurs, shops and companies that want a clear, coherent and well-crafted brand, from the logo to the website.",
  ],
  facts: [
    { value: "days", label: "days of craft" },
    { value: "+150", label: "success stories" },
    { value: "Zárate", label: "Buenos Aires, Argentina, to the world" },
  ],
  principles: [
    {
      title: "Clear ideas",
      text: "Understand before you draw. A good idea can be explained in one sentence; if not, it isn't ready yet.",
    },
    {
      title: "Design with intent",
      text: "Every decision has a reason. Nothing is there to fill space or to follow a trend.",
    },
    {
      title: "Side by side",
      text: "You talk to me from start to finish. No middlemen, nothing lost in translation, no surprises.",
    },
    {
      title: "Craft",
      text: "Twenty years teach you that details matter: the grid, the white space, the well-prepared file.",
    },
    {
      title: "No magic formulas",
      text: "No templates and no promises of guaranteed results. Just judgment, process and work.",
    },
    {
      title: "Technology that serves",
      text: "Technology is a tool, not the goal: it has to make what your brand wants to say clearer, faster and more human.",
    },
  ],
  path: [
    {
      title: "Print and large format",
      text: "Years of real production: files, materials, inks, sizes and deadlines. That's where you learn a design has to come out right the first time.",
    },
    {
      title: "Branding and identity",
      text: "Brands with strategy: name, logo, visual system and the way to use them so everything speaks the same language.",
    },
    {
      title: "Web design and development",
      text: "Sites with character, lightweight and built to get you found and contacted. From design to code, without losing anything along the way.",
    },
  ],
  practice:
    "If you want to see how all this plays out day to day (the process, timelines, revisions and payments), I explain it in my Work Philosophy.",
};
