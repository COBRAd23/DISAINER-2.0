import { createFileRoute } from "@tanstack/react-router";
import { PhilosophyPage } from "@/components/site/philosophy";
import { instagram } from "@/lib/site-data";
import { pageHead, SITE_URL } from "@/lib/site-seo";

export const Route = createFileRoute("/filosofia")({
  head: () => ({
    ...pageHead(
      "Filosofía — DISAINER | Diseñador gráfico y desarrollador web en Zárate",
      "La forma de pensar detrás de DISAINER: ideas claras, diseño con intención y trabajo mano a mano. 20 años de experiencia en diseño gráfico, branding y web desde Zárate.",
      "/filosofia",
    ),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Agustín González Lartigue",
          alternateName: "DISAINER",
          url: `${SITE_URL}/filosofia`,
          jobTitle: "Diseñador gráfico y desarrollador web",
          sameAs: [instagram],
          address: {
            "@type": "PostalAddress",
            addressLocality: "Zárate",
            addressRegion: "Buenos Aires",
            addressCountry: "AR",
          },
        }),
      },
    ],
  }),
  component: PhilosophyPage,
});
