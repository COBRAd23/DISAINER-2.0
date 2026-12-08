import { createFileRoute } from "@tanstack/react-router";
import { PhilosophyPage } from "@/components/site/philosophy";
import { philosophyHead } from "@/lib/page-heads";

export const Route = createFileRoute("/en/philosophy")({
  head: () => philosophyHead("en"),
  component: PhilosophyPage,
});
