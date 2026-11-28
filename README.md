# DISAINER — personal brand website

Spanish (es-AR) public website for Agustín González Lartigue. TanStack Start renders public page content on the server, with real anchor navigation. No backend, authentication, scroll library or animated hero is included.

## Pages

- `/`: home
- `/servicios`: service overview
- `/servicios/diseno-grafico`, `/servicios/branding`, `/servicios/diseno-web`
- `/trabajos`: nine-project portfolio
- `/trabajos/{slug}`: case detail pages for every project below
- `/contacto`: WhatsApp, Instagram, email placeholder and service areas

## Replace sample content

Project descriptions, service details, FAQs and editorial prose are sample copy, labelled in the website. Confirm all project services and descriptions before publishing. Replace `tu-email@ejemplo.com` with the real email; the sample email is intentionally not a live email link. Availability copy also needs confirmation before launch. No project results, client testimonials or performance claims have been invented.

## Image handoff

Replace the neutral local WebP sample files in `public/images/` with final project imagery. Keep filenames and 1200 × 900 dimensions (4:3); optimize WebP files before replacing them. The cover appears in the portfolio; cover, 01 and 02 form each project gallery. Update the Spanish image descriptions to describe the actual images and remove sample labels when final content is supplied.

| Project | Cover | Gallery 1 | Gallery 2 |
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

## Theme

Edit semantic variables in `src/styles.css`: `--bg`, `--fg`, `--gold`, `--muted`, and `--muted-foreground`. Colors use OKLCH equivalents of the brief's hex values. Display typography is Barlow Condensed; body typography is Inter. Fonts are loaded via root head links, never remote CSS imports. Native scroll; desktop-only pointer-follow imagery; touch images remain visible; reduced-motion settings disable the effect.

## Search setup and domain status

Every public page has its own title, description, canonical, Open Graph and Twitter card metadata. Inner pages include BreadcrumbList JSON-LD. Home includes ProfessionalService JSON-LD with the requested `https://iamdisainer.com` URL, Instagram and seven service areas; no street address. Canonicals and Open Graph page URLs remain relative until a public domain is confirmed. Share-image metadata is intentionally omitted for local sample imagery.

`public/robots.txt` already allows all crawlers; existing user-agent blocks are preserved. **Sitemap installation and its robots directive are pending** because the project has no confirmed public URL; the final-address question was skipped. Do not substitute a preview domain. Once the public domain is confirmed, use Lovable's prescribed router-derived sitemap recipe, include all nine concrete case URLs, exclude not-found pages, and omit `lastmod` unless authoritative page-specific content timestamps exist. Publish after final domain and content changes.

## Development

Use `bun install`, `bun run dev` and `bun run test`. Lovable runs the build and typecheck automatically.
