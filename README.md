# DISAINER — sitio web de marca personal

Sitio público en español (es-AR) de Agustín González Lartigue, diseñador gráfico y desarrollador web. Hecho con TanStack Start: el contenido de cada página sale renderizado desde el servidor y la navegación usa links reales. No tiene backend, autenticación, librería de scroll ni hero animado.

## Páginas

- `/`: inicio
- `/servicios`: resumen de servicios
- `/servicios/diseno-grafico`, `/servicios/branding`, `/servicios/diseno-web`
- `/trabajos`: portfolio de nueve proyectos
- `/trabajos/{slug}`: página de detalle de cada proyecto de la tabla de abajo
- `/contacto`: WhatsApp, Instagram, email de muestra y zonas de servicio

## Reemplazar el contenido de muestra

Las descripciones de proyectos, el detalle de servicios, las preguntas frecuentes y los textos editoriales son de muestra y están rotulados en el sitio. Antes de publicar hay que confirmar los servicios y la descripción de cada proyecto, reemplazar `tu-email@ejemplo.com` por el email real (el de muestra no es un link activo a propósito) y confirmar el texto de disponibilidad. No se inventaron resultados, testimonios de clientes ni datos de rendimiento.

## Imágenes

Reemplazar los archivos WebP neutros de `public/images/` por las imágenes finales. Mantener los nombres y la proporción 4:3 (1200 × 900 px), y optimizar cada WebP antes de subirlo. La portada se ve en el portfolio; portada, 01 y 02 forman la galería de cada proyecto. Al cargar las imágenes reales, actualizar las descripciones (`alt`) en español para que describan lo que se ve, y sacar los rótulos de muestra.

| Proyecto | Portada | Galería 1 | Galería 2 |
|---|---|---|---|
| Ales | `ales-cover.webp` | `ales-01.webp` | `ales-02.webp` |
| DAAB | `daab-cover.webp` | `daab-01.webp` | `daab-02.webp` |
| Hierro Negro | `hierro-negro-cover.webp` | `hierro-negro-01.webp` | `hierro-negro-02.webp` |
| Kamala | `kamala-cover.webp` | `kamala-01.webp` | `kamala-02.webp` |
| Laurel | `laurel-cover.webp` | `laurel-01.webp` | `laurel-02.webp` |
| Mucamo | `mucamo-cover.webp` | `mucamo-01.webp` | `mucamo-02.webp` |
| Nico | `nico-cover.webp` | `nico-01.webp` | `nico-02.webp` |
| Queseamasa | `queseamasa-cover.webp` | `queseamasa-01.webp` | `queseamasa-02.webp` |
| Wonder | `wonder-cover.webp` | `wonder-01.webp` | `wonder-02.webp` |

## Tema

Las variables de color están en `src/styles.css`: `--bg`, `--fg`, `--gold`, `--muted` y `--muted-foreground`. Los colores usan equivalentes OKLCH de los hex originales. La tipografía de títulos es Barlow Condensed y la de texto es Inter, cargadas desde los links del head de la ruta raíz, nunca con imports de CSS remotos. El scroll es nativo, la imagen que sigue al puntero es solo para escritorio, en pantallas táctiles las imágenes quedan visibles y con `prefers-reduced-motion` el efecto se desactiva.

## SEO

- **Metadatos:** cada página define título, descripción, canonical, Open Graph y Twitter Card con `pageHead()`, en `src/lib/site-seo.ts`. El dominio está en la constante `SITE_URL` (`https://iamdisainer.com`) y todas las URLs salen absolutas.
- **Imagen para compartir:** crear `public/og-image.jpg` (1200 × 630) y pasar `OG_IMAGE_READY` a `true` en `src/lib/site-seo.ts`. Mientras esté en `false`, no se emiten `og:image` ni `twitter:image`.
- **Datos estructurados:** las páginas internas llevan BreadcrumbList. El inicio lleva ProfessionalService con la URL, Instagram y siete zonas de servicio, sin dirección postal.
- **H1 del inicio:** muestra "DISAINER." en grande y suma, oculto visualmente, el texto "Diseñador gráfico, branding y diseño web en Zárate".
- **Sitemap y robots:** `public/sitemap.xml` es un archivo fijo con todas las páginas, incluidas las nueve de proyectos. Al agregar o quitar una página o un proyecto hay que actualizarlo a mano. `public/robots.txt` permite todos los rastreadores e incluye la línea `Sitemap:`.
- **Antes de enviar el sitemap a Search Console:** publicar el sitio nuevo en el dominio, porque hoy `iamdisainer.com` todavía muestra la web anterior.

## Desarrollo

```
npm install
npm run dev      # servidor local en http://localhost:8080
npm run test     # tests
npm run build    # build de producción (salida en .output)
npm run preview  # probar el build localmente
```

El build genera una salida para Cloudflare (preset `cloudflare-module`). El lugar donde se aloja el sitio todavía está por definir.

Las carpetas `.output`, `.wrangler`, `.tanstack` y `node_modules` no se suben a git. `src/routeTree.gen.ts` lo regenera solo el servidor de desarrollo: no editarlo a mano.