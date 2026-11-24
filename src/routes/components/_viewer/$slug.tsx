import { createFileRoute, notFound } from "@tanstack/react-router";
import ComponentPreviewRenderer from "@/components/site/ComponentPreviewRenderer";
import ComponentRegistrar from "@/components/site/ComponentRegistrar";
import {
  BASE_URL,
  getLanguageAlternates,
  ALTERNATE_OG_LOCALES,
  generateComponentLdJsonGraph,
} from "@/lib/i18n-seo";
import { getRegistryComponentFn } from "@/src/server/site.functions";

export const Route = createFileRoute("/components/_viewer/$slug")({
  loader: async ({ params }) => {
    const component = await getRegistryComponentFn({
      data: { slug: params.slug },
    });
    if (!component) {
      throw notFound();
    }
    return { component };
  },
  head: ({ loaderData, params }) => {
    const component = loaderData?.component;
    if (!component) {
      return {
        meta: [{ title: "Component Not Found | Great UI" }],
      };
    }

    const baseUrl = BASE_URL.replace(/\/$/, "");
    const title = `${component.name} Component`;
    const fullTitle = `${title} | Great UI`;
    const description = `${component.description} Copy and paste this accessible React component built with Tailwind CSS into your project.`;
    const ogImageUrl = `${baseUrl}/api/og?title=${encodeURIComponent(component.name)}&breadcrumbs=Components,${encodeURIComponent(component.category)}`;
    const path = `/components/${params.slug}`;

    return {
      meta: [
        { title: fullTitle },
        { name: "description", content: description },
        { property: "og:title", content: fullTitle },
        { property: "og:description", content: description },
        { property: "og:url", content: `${baseUrl}${path}` },
        { property: "og:type", content: "article" },
        { property: "og:locale", content: "en_US" },
        ...ALTERNATE_OG_LOCALES.map((locale) => ({
          property: "og:locale:alternate",
          content: locale,
        })),
        { property: "og:image", content: ogImageUrl },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: `${component.name} - Great UI` },
        { property: "og:image:type", content: "image/png" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: fullTitle },
        { name: "twitter:description", content: description },
        { name: "twitter:site", content: "@GreatUIHQ" },
        { name: "twitter:creator", content: "@GreatUIHQ" },
        { name: "twitter:image", content: ogImageUrl },
      ],
      links: [
        { rel: "canonical", href: `${baseUrl}${path}` },
        ...Object.entries(getLanguageAlternates(path)).map(
          ([hrefLang, href]) => ({
            rel: "alternate",
            hrefLang,
            href,
          }),
        ),
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(
            generateComponentLdJsonGraph(
              component.slug,
              component.name,
              component.description,
              component.category,
            ),
          ),
        },
      ],
    };
  },
  component: ComponentPage,
});

function ComponentPage() {
  const { component } = Route.useLoaderData();

  return (
    <>
      <ComponentRegistrar component={component} />
      <ComponentPreviewRenderer slug={component.slug} />
    </>
  );
}
