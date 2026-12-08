import { createFileRoute } from "@tanstack/react-router";
import { WorksPage } from "@/components/site/works-page";
import { worksHead } from "@/lib/page-heads";

export const Route = createFileRoute("/en/work")({
  head: () => worksHead("en"),
  component: WorksPage,
});
