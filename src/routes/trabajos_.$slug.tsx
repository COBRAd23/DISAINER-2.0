import { createFileRoute, notFound } from "@tanstack/react-router";
import { findProjectPair, ProjectPage } from "@/components/site/works-page";
import { getProjects } from "@/lib/localized";
import { projectHead } from "@/lib/page-heads";

export const Route = createFileRoute("/trabajos_/$slug")({
  loader: ({ params }) => {
    const pair = findProjectPair(params.slug);
    if (!pair) throw notFound();
    return pair;
  },
  head: ({ loaderData }) =>
    projectHead(
      loaderData ? getProjects("es").find((item) => item.slug === loaderData.slug) : undefined,
      "es",
    ),
  component: Page,
});

function Page() {
  const { slug, next } = Route.useLoaderData();
  return <ProjectPage slug={slug} nextSlug={next} />;
}
