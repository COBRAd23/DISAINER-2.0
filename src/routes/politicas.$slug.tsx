import { createFileRoute, notFound } from "@tanstack/react-router";
import { PolicyPage } from "@/components/site/policies";
import { findPolicy } from "@/lib/policies-data";
import { pageHead } from "@/lib/site-seo";

export const Route = createFileRoute("/politicas/$slug")({
  loader: ({ params }) => {
    const policy = findPolicy(params.slug);
    if (!policy) throw notFound();
    return { slug: policy.slug };
  },
  head: ({ loaderData }) => {
    const policy = loaderData ? findPolicy(loaderData.slug) : undefined;
    return policy
      ? pageHead(`${policy.title} — DISAINER`, policy.description, `/politicas/${policy.slug}`)
      : {};
  },
  component: PolicyRoute,
});

function PolicyRoute() {
  const { slug } = Route.useLoaderData();
  const policy = findPolicy(slug);
  return policy ? <PolicyPage policy={policy} /> : null;
}
