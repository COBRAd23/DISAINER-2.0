import { createFileRoute } from "@tanstack/react-router";
import { PoliciesIndexPage } from "@/components/site/policies";
import { pageHead } from "@/lib/site-seo";

export const Route = createFileRoute("/politicas/")({
  head: () =>
    pageHead(
      "Políticas — DISAINER",
      "Filosofía de trabajo, política de privacidad, términos y condiciones y responsabilidad social de DISAINER, diseñador gráfico y desarrollador web en Zárate.",
      "/politicas",
    ),
  component: PoliciesIndexPage,
});
