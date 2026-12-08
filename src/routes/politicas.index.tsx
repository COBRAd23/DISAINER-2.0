import { createFileRoute } from "@tanstack/react-router";
import { PoliciesIndexPage } from "@/components/site/policies";
import { policiesHead } from "@/lib/page-heads";

export const Route = createFileRoute("/politicas/")({
  head: () => policiesHead("es"),
  component: PoliciesIndexPage,
});
