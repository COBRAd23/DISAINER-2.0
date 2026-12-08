import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/site/contact-page";
import { contactHead } from "@/lib/page-heads";

export const Route = createFileRoute("/en/contact")({
  head: () => contactHead("en"),
  component: ContactPage,
});
