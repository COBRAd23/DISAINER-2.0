// Texto de la página de Filosofía. BORRADOR armado con lo que se sabe de Agustín y de DISAINER:
// revisá cada frase para que suene a vos y para que los datos de tu trayectoria sean los que querés mostrar.

export const philosophy = {
  intro:
    "Diseñar es decidir. Lo demás sobra. Esta es la forma de pensar detrás de cada marca y cada sitio que hago.",
  /** Las dos primeras frases son las del inicio; el resto completa la historia. */
  who: [
    "Soy Agustín González Lartigue, diseñador gráfico y desarrollador web independiente. Desde Zárate, Buenos Aires, ayudo a marcas a encontrar su identidad y llevarla al mundo digital.",
    "Creo en las ideas claras, el diseño con intención y el trabajo mano a mano. Sin fórmulas mágicas. Con oficio, criterio y ganas.",
    "Llevo 20 años en el diseño gráfico y el branding. Pasé por la gráfica de gran formato, con mi propio negocio de impresión, y de ahí me quedó una costumbre: pensar cómo va a verse y a funcionar lo que diseño en el mundo real, no solo en la pantalla.",
    "Hoy trabajo con emprendedores, comercios y empresas que quieren una marca clara, coherente y bien resuelta, desde el logo hasta el sitio web.",
  ],
  /**
   * Desde cuándo diseña: de acá sale el contador de días (se actualiza solo, día a día).
   * Cambiá la fecha si querés que cuente desde otro momento.
   */
  careerStart: "2006-12-01",
  facts: [
    // "days": el número son los días desde careerStart y se anima contando al aparecer
    { value: "days", label: "días de oficio" },
    { value: "+150", label: "casos de éxito" },
    { value: "Zárate", label: "Buenos Aires, Argentina, al mundo" },
  ],
  principles: [
    {
      title: "Ideas claras",
      text: "Antes de dibujar, entender. Una buena idea se explica en una frase; si no, todavía no está lista.",
    },
    {
      title: "Diseño con intención",
      text: "Cada decisión tiene un porqué. Nada está para rellenar ni para seguir una moda.",
    },
    {
      title: "Mano a mano",
      text: "Hablás conmigo de principio a fin. Sin intermediarios, sin traducciones y sin sorpresas.",
    },
    {
      title: "Oficio",
      text: "Veinte años enseñan que el detalle importa: la grilla, el espacio, el archivo bien preparado.",
    },
    {
      title: "Sin fórmulas mágicas",
      text: "No hay plantillas ni promesas de resultados garantizados. Hay criterio, proceso y trabajo.",
    },
    {
      title: "Tecnología al servicio",
      text: "La tecnología es una herramienta, no el objetivo: tiene que hacer más claro, más rápido y más humano lo que tu marca quiere decir.",
    },
  ],
  path: [
    {
      title: "Gráfica y gran formato",
      text: "Años de producción real: archivos, materiales, tintas, medidas y plazos. Ahí se aprende que un diseño tiene que salir bien a la primera.",
    },
    {
      title: "Branding e identidad",
      text: "Marcas con estrategia: nombre, logo, sistema visual y la forma de usarlos para que todo hable en el mismo idioma.",
    },
    {
      title: "Diseño y desarrollo web",
      text: "Sitios con carácter, livianos y pensados para que te encuentren y te escriban. Del diseño al código, sin perder nada por el camino.",
    },
  ],
  practice:
    "Si querés ver cómo se traduce todo esto en el día a día (el proceso, los tiempos, las revisiones y los pagos), lo explico en mi Filosofía de Trabajo.",
} as const;
