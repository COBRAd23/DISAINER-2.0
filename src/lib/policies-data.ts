// Políticas del sitio. BORRADOR escrito con lo que se sabe del negocio: antes de publicar, revisá cada
// dato (pagos, herramientas de estadística, compromisos de responsabilidad social) y, para la política de
// privacidad y los términos, conviene que los lea un/a abogado/a.

export type PolicySection = {
  heading: string;
  paragraphs?: string[];
  list?: string[];
};

export type Policy = {
  slug: string;
  title: string;
  /** Una línea para el listado y para los buscadores. */
  summary: string;
  description: string;
  intro: string;
  /** Fecha de la última actualización (año-mes-día). */
  updated: string;
  sections: PolicySection[];
};

const meses = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/** "2026-12-05" → "5 de diciembre de 2026" (sin depender de la configuración regional del servidor). */
export function formatPolicyDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const name = meses[(month ?? 1) - 1] ?? "";
  return `${day} de ${name} de ${year}`;
}

export const policies: Policy[] = [
  {
    slug: "filosofia-de-trabajo",
    title: "Filosofía de Trabajo",
    summary: "Cómo trabajo: diseño con intención, trato directo y un proceso claro.",
    description:
      "Cómo trabajo en DISAINER: diseño con intención, trato directo, proceso claro, revisiones incluidas y honestidad ante todo.",
    intro: "Diseñar es decidir. Lo demás sobra. Así trabajo, de principio a fin.",
    updated: "2026-12-05",
    sections: [
      {
        heading: "Diseño con intención",
        paragraphs: [
          "Cada decisión tiene un porqué. No agrego elementos para llenar espacio ni sigo modas porque sí: busco que lo que se ve comunique lo que tu marca es y ayude a conseguir lo que necesitás.",
        ],
      },
      {
        heading: "Trabajo mano a mano",
        paragraphs: [
          "Hablás conmigo, no con un intermediario. Escucho, pregunto y propongo. Si algo no me convence o creo que hay un camino mejor, te lo digo con respeto y con argumentos.",
        ],
      },
      {
        heading: "Un proceso claro",
        paragraphs: [
          "Casi todos los proyectos siguen los mismos pasos, para que siempre sepas dónde estamos:",
        ],
        list: [
          "Conversación inicial y briefing: entiendo qué necesitás y para qué.",
          "Propuesta y presupuesto por escrito, con alcance, plazos y valores.",
          "Desarrollo y primera presentación.",
          "Ajustes y revisiones sobre lo presentado.",
          "Entrega final con los archivos ordenados y listos para usar.",
        ],
      },
      {
        heading: "Revisiones incluidas",
        paragraphs: [
          "Cada proyecto incluye hasta tres rondas de ajustes sobre la propuesta aprobada. Si el pedido cambia por completo o aparecen cambios grandes de rumbo, lo conversamos y se cotiza aparte, siempre antes de avanzar.",
        ],
      },
      {
        heading: "Tiempos y comunicación",
        paragraphs: [
          "Te paso un plazo estimado desde el principio y te aviso si algo lo modifica. Respondo por WhatsApp en horario laboral. Los tiempos también dependen de la rapidez con que me llegue el material y tus comentarios.",
        ],
      },
      {
        heading: "Honestidad ante todo",
        paragraphs: [
          "Si un proyecto no es para mí, te lo digo y, si puedo, te recomiendo a alguien que sí. Prefiero un trabajo bien hecho a uno aceptado por compromiso.",
        ],
      },
      {
        heading: "Cuidado por el detalle",
        paragraphs: [
          "Entrego los archivos en los formatos acordados, bien nombrados y listos para usar, tanto en pantalla como en impresión. Mi experiencia en gran formato me enseñó que un detalle mal resuelto se paga caro en el papel.",
        ],
      },
    ],
  },
  {
    slug: "politica-de-privacidad",
    title: "Política de Privacidad",
    summary: "Qué datos se recopilan, para qué se usan y cuáles son tus derechos.",
    description:
      "Política de privacidad de iamdisainer.com: qué datos se recopilan, para qué se usan, con quién se comparten y cómo ejercer tus derechos según la Ley 25.326.",
    intro:
      "Quiero que sepas qué datos tuyos se usan cuando navegás este sitio o me escribís, y para qué. Está escrito en simple y de forma directa.",
    updated: "2026-12-05",
    sections: [
      {
        heading: "Quién es el responsable",
        paragraphs: [
          "El responsable del tratamiento de tus datos es Agustín González Lartigue (DISAINER), diseñador gráfico y desarrollador web independiente, con domicilio de trabajo en Zárate, provincia de Buenos Aires, Argentina. El sitio es iamdisainer.com.",
        ],
      },
      {
        heading: "Qué datos se recopilan",
        list: [
          "Los que vos me das: cuando me escribís por WhatsApp o con el formulario de contacto, recibo tu nombre, tu número o tu email, el tipo de consulta y el contenido de tu mensaje (por ejemplo, el brief de tu proyecto).",
          "Datos de navegación: como en cualquier sitio, el servidor puede registrar tu dirección IP, el tipo de dispositivo y de navegador, las páginas que visitás y la fecha y hora. Sirven para que el sitio funcione, sea seguro y para entender cómo se usa.",
          "Almacenamiento del navegador: el sitio usa el almacenamiento de sesión de tu navegador solo para recordar si activaste la música de fondo mientras navegás. No guarda datos personales ni te identifica.",
        ],
      },
      {
        heading: "Para qué los uso",
        list: [
          "Responder tus consultas y preparar presupuestos.",
          "Desarrollar el trabajo que acordemos y mantener la comunicación durante el proyecto.",
          "Facturar y cumplir obligaciones legales, contables e impositivas.",
          "Mantener la seguridad del sitio y mejorarlo.",
        ],
        paragraphs: ["No vendo ni alquilo tus datos a nadie."],
      },
      {
        heading: "Con quién se comparten",
        paragraphs: [
          "Solo con los proveedores que hacen falta para que todo funcione, cada uno bajo sus propias políticas de privacidad:",
        ],
        list: [
          "Servicios de alojamiento y distribución del sitio.",
          "Google Fonts, que entrega las tipografías del sitio: al cargarlas, Google recibe tu dirección IP.",
          "WhatsApp (Meta), cuando me escribís por ahí.",
          "Web3Forms, el servicio que recibe lo que enviás por el formulario de contacto y lo entrega a mi correo.",
          "Autoridades, únicamente si una norma o una orden de autoridad competente lo exige.",
        ],
      },
      {
        heading: "Cookies y tecnologías similares",
        paragraphs: [
          "Hoy el sitio no usa cookies de publicidad ni de seguimiento. Si se suman herramientas de estadística, esta política se actualiza y se avisa en esta misma página.",
        ],
      },
      {
        heading: "Cuánto tiempo conservo tus datos",
        paragraphs: [
          "Conservo tus datos de contacto y de proyectos mientras trabajemos juntos y durante el tiempo necesario para cumplir obligaciones legales y contables. Después los elimino o los anonimizo.",
        ],
      },
      {
        heading: "Tus derechos",
        paragraphs: [
          "Según la Ley 25.326 de Protección de Datos Personales, podés pedir acceso a tus datos, que los rectifique o actualice, y que los suprima cuando corresponda. El acceso es gratuito a intervalos no inferiores a seis meses, salvo que acredites un interés legítimo.",
          "Para ejercer cualquiera de estos derechos escribime por WhatsApp o desde la página de contacto, indicando qué necesitás.",
          "La Agencia de Acceso a la Información Pública, en su carácter de Órgano de Control de la Ley 25.326, tiene la atribución de atender las denuncias y reclamos de quienes resulten afectados en sus derechos por incumplimiento de las normas de protección de datos personales.",
        ],
      },
      {
        heading: "Seguridad",
        paragraphs: [
          "El sitio se sirve por una conexión segura (HTTPS) y limito el acceso a tus datos a lo estrictamente necesario. Ningún sistema es infalible, pero me ocupo de reducir los riesgos.",
        ],
      },
      {
        heading: "Menores de edad",
        paragraphs: [
          "El sitio no está dirigido a menores de edad y no recopilo sus datos de forma intencional.",
        ],
      },
      {
        heading: "Cambios en esta política",
        paragraphs: [
          "Puedo actualizar esta política cuando cambie algo en el sitio o en la ley. Siempre vas a ver la fecha de la última actualización al principio de la página.",
        ],
      },
    ],
  },
  {
    slug: "terminos-y-condiciones",
    title: "Términos y Condiciones",
    summary:
      "Las reglas del juego: alcance, pagos, revisiones, derechos de uso y responsabilidades.",
    description:
      "Términos y condiciones de los servicios de DISAINER: alcance, presupuestos, pagos, revisiones, propiedad intelectual, responsabilidades y jurisdicción.",
    intro:
      "Reglas claras desde el principio para que el trabajo fluya. Estas condiciones se aplican a los servicios de diseño gráfico, branding y diseño web de DISAINER, y se complementan con la propuesta que aceptes en cada proyecto.",
    updated: "2026-12-05",
    sections: [
      {
        heading: "Alcance de los servicios",
        paragraphs: [
          "DISAINER ofrece diseño gráfico, branding y diseño y desarrollo web. El alcance exacto de cada proyecto (entregables, plazos y valores) queda definido en la propuesta o presupuesto que aceptes. Lo que no figure en la propuesta no está incluido y se cotiza aparte.",
        ],
      },
      {
        heading: "Presupuestos y aceptación",
        paragraphs: [
          "Los presupuestos se envían por escrito y tienen la validez que en cada uno se indique. El proyecto comienza cuando aceptás la propuesta y, si corresponde, se acredita el primer pago.",
        ],
      },
      {
        heading: "Pagos",
        paragraphs: [
          "Los valores, la moneda y la forma de pago se acuerdan por escrito en la propuesta. Habitualmente el pago se divide en etapas: un anticipo para reservar el lugar y comenzar, y el saldo contra la entrega final. Los archivos finales se entregan una vez acreditado el pago total.",
        ],
      },
      {
        heading: "Revisiones",
        paragraphs: [
          "Cada proyecto incluye hasta tres rondas de ajustes sobre la propuesta aprobada. Los cambios que modifiquen el alcance, o rondas adicionales, se presupuestan aparte antes de realizarse.",
        ],
      },
      {
        heading: "Plazos",
        paragraphs: [
          "Los plazos son estimados y dependen de que el material, las decisiones y los comentarios lleguen a tiempo. Si hay demoras de tu lado, los plazos se corren en la misma medida.",
        ],
      },
      {
        heading: "Material que aportás",
        paragraphs: [
          "Si me das textos, imágenes, logos, tipografías u otros materiales, declarás que tenés derecho a usarlos y a que yo los use en el proyecto. Las licencias de tipografías, fotografías u otros recursos de terceros que el proyecto requiera son a cargo del cliente, salvo que se acuerde otra cosa.",
        ],
      },
      {
        heading: "Propiedad intelectual y derechos de uso",
        paragraphs: [
          "Una vez abonado el total del proyecto, te cedo los derechos de uso del trabajo final entregado para el fin acordado. Los archivos de trabajo, bocetos, ideas descartadas y herramientas que usé para crearlo siguen siendo míos.",
          "Salvo que pidas por escrito confidencialidad, puedo mostrar el trabajo terminado en mi portfolio y en mis redes como parte de mi trabajo profesional.",
        ],
      },
      {
        heading: "Cancelación",
        paragraphs: [
          "Si querés cancelar un proyecto en curso, se abona el trabajo realizado hasta ese momento. El anticipo no es reembolsable una vez iniciado el trabajo, porque cubre la reserva de agenda y las horas ya dedicadas.",
        ],
      },
      {
        heading: "Alcance de mi responsabilidad",
        paragraphs: [
          "Pongo oficio y criterio en cada trabajo, pero no puedo garantizar resultados comerciales concretos (ventas, posicionamiento, respuesta del público), que dependen de muchos factores ajenos al diseño. No me hago responsable por servicios de terceros como hosting, dominios, plataformas o pasarelas de pago, ni por el uso que se haga del trabajo entregado fuera de lo acordado.",
        ],
      },
      {
        heading: "Confidencialidad",
        paragraphs: [
          "La información de tu negocio que me compartas se usa solo para el proyecto y no se divulga a terceros, salvo obligación legal.",
        ],
      },
      {
        heading: "Uso del sitio",
        paragraphs: [
          "Los contenidos de este sitio (textos, imágenes, diseños y código) pertenecen a DISAINER o se usan con autorización. No pueden copiarse ni reutilizarse sin permiso por escrito.",
        ],
      },
      {
        heading: "Ley aplicable y jurisdicción",
        paragraphs: [
          "Estas condiciones se rigen por las leyes de la República Argentina. Ante cualquier controversia, las partes buscarán primero una solución por acuerdo y, si no se logra, se someten a los tribunales ordinarios con asiento en Zárate, provincia de Buenos Aires.",
        ],
      },
      {
        heading: "Cambios",
        paragraphs: [
          "Puedo actualizar estos términos. Los proyectos en curso se rigen por la versión vigente al momento de aceptar la propuesta.",
        ],
      },
    ],
  },
  {
    slug: "responsabilidad-social",
    title: "Responsabilidad Social",
    summary: "Mis compromisos con las personas, con el trabajo ajeno y con el entorno.",
    description:
      "Compromisos de DISAINER con la comunidad, la accesibilidad, el uso responsable de la tecnología y el respeto por el trabajo de otros.",
    intro:
      "Diseñar también es hacerse cargo de lo que se pone en el mundo. Estos son los compromisos con los que trabajo.",
    updated: "2026-12-05",
    sections: [
      {
        heading: "Trabajo con la comunidad",
        paragraphs: [
          "Soy de Zárate y trabajo con emprendedores, comercios y profesionales de la zona. Creo en que una marca bien diseñada puede ayudar a que un proyecto local crezca, y por eso trato de que el buen diseño esté al alcance de proyectos de distinto tamaño.",
        ],
      },
      {
        heading: "Accesibilidad",
        paragraphs: [
          "Diseño pensando en que todas las personas puedan leer, entender y usar lo que hago: contraste suficiente, tipografías legibles, textos alternativos en las imágenes y navegación posible con teclado.",
        ],
      },
      {
        heading: "Sitios livianos, tecnología responsable",
        paragraphs: [
          "Un sitio liviano gasta menos energía y funciona mejor con conexiones lentas. Optimizo imágenes y código para que las páginas pesen lo justo.",
        ],
      },
      {
        heading: "Uso responsable de la inteligencia artificial",
        paragraphs: [
          "Uso herramientas de inteligencia artificial como apoyo en procesos creativos y de producción, nunca para reemplazar el criterio ni la decisión de diseño. Me comprometo a ser transparente con mis clientes sobre cuándo y cómo se usan, y a cuidar los derechos de autor y la privacidad en cada caso.",
        ],
      },
      {
        heading: "Respeto por el trabajo de otros",
        paragraphs: [
          "No copio ni plagio trabajos ajenos. Uso tipografías, imágenes y recursos con la licencia correspondiente y acredito la autoría cuando es necesario.",
        ],
      },
      {
        heading: "Lenguaje y representación",
        paragraphs: [
          "Cuido que lo que diseño y escribo sea respetuoso, inclusivo y honesto, sin estereotipos ni promesas engañosas.",
        ],
      },
      {
        heading: "Cómo escuchar tus ideas para mejorar",
        paragraphs: [
          "Si creés que puedo hacer algo mejor en cualquiera de estos puntos, escribime. Todo compromiso se mejora escuchando.",
        ],
      },
    ],
  },
];

/** "Qué datos se recopilan" → "que-datos-se-recopilan" (para los enlaces internos de cada sección). */
export function sectionId(heading: string) {
  return heading
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function findPolicy(slug: string) {
  return policies.find((policy) => policy.slug === slug);
}
