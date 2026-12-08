import { createFileRoute } from "@tanstack/react-router";
import { HomePage, homeHead } from "@/components/site/home-page";

export const Route = createFileRoute("/en/")({
  head: () => homeHead("en"),
  component: HomePage,
});
