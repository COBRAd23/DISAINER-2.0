import { createFileRoute, notFound } from "@tanstack/react-router";
import { PolicyPage } from "@/components/site/policies";
import { findPolicyIn } from "@/lib/localized";
import { policyHead } from "@/lib/page-heads";

export const Route = createFileRoute("/en/policies/$slug")({
  loader: ({ params }) => {
    const policy = findPolicyIn(params.slug, "en");
    if (!policy) throw notFound();
    return { slug: policy.slug };
  },
  head: ({ loaderData }) =>
    policyHead(loaderData ? findPolicyIn(loaderData.slug, "en") : undefined, "en"),
  component: PolicyRoute,
});

function PolicyRoute() {
  const { slug } = Route.useLoaderData();
  const policy = findPolicyIn(slug, "en");
  return policy ? <PolicyPage policy={policy} /> : null;
}
