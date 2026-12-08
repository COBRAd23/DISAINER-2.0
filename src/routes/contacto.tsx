import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/site/contact-page";
import { contactHead } from "@/lib/page-heads";

export const Route = createFileRoute("/contacto")({
  head: () => contactHead("es"),
  component: ContactPage,
});
