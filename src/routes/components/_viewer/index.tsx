import { createFileRoute, Link } from "@tanstack/react-router";
import ComponentCard from "@/components/site/ComponentCard";
import { components } from "@/lib/registry";
import { CATEGORY_ORDER, componentsByCategory } from "@/lib/categories";
import { CarbonCardAd } from "@/components/site/CarbonAds";
import {
  BASE_URL,
  getLanguageAlternates,
  getAllSeoKeywords,
  ALTERNATE_OG_LOCALES,
} from "@/lib/i18n-seo";

export const Route = createFileRoute("/components/_viewer/")({
  head: () => {
    const baseUrl = BASE_URL.replace(/\/$/, "");
    const title = "Components | Great UI";
    const description =
      "Explore our collection of production-grade React & Tailwind CSS components. Copy, paste, and build interfaces instantly.";
    const ogImage = `${baseUrl}/api/og?title=Components&breadcrumbs=Great%20UI`;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "keywords", content: getAllSeoKeywords().join(", ") },
        { property: "og:title", content: "Components - Great UI" },
        { property: "og:description", content: description },
        { property: "og:url", content: `${baseUrl}/components` },
        { property: "og:type", content: "website" },
        { property: "og:locale", content: "en_US" },
        ...ALTERNATE_OG_LOCALES.map((locale) => ({
          property: "og:locale:alternate",
          content: locale,
        })),
        { property: "og:image", content: ogImage },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: "Great UI Components" },
        { property: "og:image:type", content: "image/png" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: "Components - Great UI" },
        { name: "twitter:description", content: description },
        { name: "twitter:site", content: "@GreatUIHQ" },
        { name: "twitter:creator", content: "@GreatUIHQ" },
        { name: "twitter:image", content: ogImage },
      ],
      links: [
        { rel: "canonical", href: `${baseUrl}/components` },
        ...Object.entries(getLanguageAlternates("/components")).map(
          ([hrefLang, href]) => ({
            rel: "alternate",
            hrefLang,
            href,
          }),
        ),
      ],
    };
  },
  component: ComponentsCatalogPage,
});

function ComponentsCatalogPage() {
  const extraCategories = Object.keys(componentsByCategory).filter(
    (catName) => !CATEGORY_ORDER.includes(catName),
  );
  const allCategories = [...CATEGORY_ORDER, ...extraCategories];

  const activeCategories = allCategories.filter(
    (catName) => (componentsByCategory[catName] || []).length > 0,
  );
  const lastCategoryName = activeCategories[activeCategories.length - 1];

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6 md:px-8 md:py-12">
      <div className="flex flex-col items-center justify-center text-center">
        <h1 className="text-3xl leading-[1.1] font-semibold tracking-tight text-balance text-neutral-900 sm:text-4xl md:text-5xl dark:text-neutral-200">
          <span className="text-[#f6821f]">{components.length}</span> Great
          Components
        </h1>
        <p className="mt-3 max-w-2xl text-base text-balance text-neutral-600 sm:text-lg md:text-xl dark:text-neutral-400">
          Explore our collection of production-grade React &amp; Tailwind CSS
          components.{" "}
          <span className="font-medium text-[#f6821f]/80">
            [Hover to Preview]
          </span>
        </p>
      </div>

      <div className="mt-12 flex flex-col gap-16">
        {allCategories.map((catName) => {
          const catComponents = componentsByCategory[catName] || [];
          if (catComponents.length === 0) return null;

          const sortedComponents = [...catComponents].reverse();

          return (
            <section key={catName} className="flex flex-col">
              <div className="mb-6 flex items-baseline justify-between border-b border-neutral-200/60 pb-3 dark:border-neutral-800">
                <h2 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl dark:text-neutral-200">
                  {catName}
                </h2>
                <span className="text-xs font-semibold tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                  {sortedComponents.length}{" "}
                  {sortedComponents.length === 1 ? "Component" : "Components"}
                </span>
              </div>

              <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {sortedComponents.map((c) => (
                  <Link
                    to="/components/$slug"
                    params={{ slug: c.slug }}
                    key={c.slug}
                    aria-label={`View ${c.name} component`}
                    className="group relative block cursor-pointer overflow-hidden rounded-3xl bg-neutral-100 no-underline dark:bg-neutral-900"
                  >
                    <ComponentCard component={c} />
                  </Link>
                ))}
                {catName === lastCategoryName && <CarbonCardAd />}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
