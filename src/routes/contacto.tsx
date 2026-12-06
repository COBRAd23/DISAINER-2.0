import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/site/contact-page";
import { pageHead } from "@/lib/site-seo";

export const Route = createFileRoute("/contacto")({
  head: () =>
    pageHead(
      "Contacto — DISAINER | Diseñador gráfico y desarrollador web en Zárate",
      "Escribime por el formulario, por WhatsApp o por Instagram. Diseño gráfico, branding y diseño web desde Zárate, Buenos Aires. Respuesta directa, sin vueltas.",
      "/contacto",
    ),
  component: ContactPage,
});
