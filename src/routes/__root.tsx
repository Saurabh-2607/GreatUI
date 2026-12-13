import { useEffect, type ReactNode } from "react";
import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
  Link,
  useRouter,
} from "@tanstack/react-router";
import posthog from "posthog-js";
import ThemeProvider from "@/components/site/ThemeProvider";
import { SearchCommand } from "@/components/site/SearchCommand";
import VideoPreloader from "@/components/site/VideoPreloader";
import Button from "@/components/site/ui/Button";
import {
  BASE_URL,
  getLanguageAlternates,
  getAllSeoKeywords,
  ALTERNATE_OG_LOCALES,
  generateRootLdJsonGraph,
} from "@/lib/i18n-seo";
import { getGithubStarsFn } from "@/src/server/site.functions";
import { initPostHogClient } from "@/src/lib/posthog-client";
import appCss from "@/src/styles/globals.css?url";

function getHreflangLinks(pathname: string) {
  const langs = getLanguageAlternates(pathname);
  return Object.entries(langs).map(([hrefLang, href]) => ({
    rel: "alternate",
    hrefLang,
    href,
  }));
}

export const Route = createRootRoute({
  loader: () => getGithubStarsFn(),
  head: () => {
    const baseUrl = BASE_URL.replace(/\/$/, "");
    const title =
      "Great UI - Craft Premium React Interfaces with Absolute Speed";
    const description =
      "Beautiful, accessible, and high-performance React components built with Tailwind CSS. Copy, paste, and build premium interfaces instantly.";

    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title },
        { name: "description", content: description },
        { name: "keywords", content: getAllSeoKeywords().join(", ") },
        { name: "author", content: "Great UI Team" },
        { name: "creator", content: "Great UI" },
        { name: "publisher", content: "Great UI" },
        {
          name: "robots",
          content:
            "index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1",
        },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: baseUrl },
        { property: "og:site_name", content: "Great UI" },
        { property: "og:image", content: `${baseUrl}/opengraph-image.png` },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: title },
        { property: "og:locale", content: "en_US" },
        ...ALTERNATE_OG_LOCALES.map((locale) => ({
          property: "og:locale:alternate",
          content: locale,
        })),
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        {
          name: "twitter:description",
          content:
            "Beautiful, accessible, and high-performance React components built with Tailwind CSS.",
        },
        { name: "twitter:site", content: "@GreatUIHQ" },
        { name: "twitter:creator", content: "@GreatUIHQ" },
        { name: "twitter:image", content: `${baseUrl}/twitter-image.png` },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "icon", href: "/favicon.ico" },
        { rel: "apple-touch-icon", href: "/Great-UI.png" },
        { rel: "canonical", href: baseUrl },
        ...getHreflangLinks("/"),
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(generateRootLdJsonGraph()),
        },
      ],
    };
  },
  component: RootComponent,
  notFoundComponent: NotFoundPage,
  errorComponent: GlobalErrorPage,
});

function BreakpointIndicator() {
  if (!import.meta.env.DEV) return null;

  return (
    <div className="fixed bottom-1 left-1 z-50 flex size-6 items-center justify-center rounded-full bg-gray-800 p-3 font-mono text-xs text-white">
      <div className="block sm:hidden">xs</div>
      <div className="hidden sm:block md:hidden">sm</div>
      <div className="hidden md:block lg:hidden">md</div>
      <div className="hidden lg:block xl:hidden">lg</div>
      <div className="hidden xl:block 2xl:hidden">xl</div>
      <div className="hidden 2xl:block">2xl</div>
    </div>
  );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <head>
        <HeadContent />
      </head>
      <body className="flex min-h-full flex-col bg-white font-sans text-neutral-900 transition-colors dark:bg-neutral-950 dark:text-neutral-100">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  useEffect(() => {
    initPostHogClient();
  }, []);

  return (
    <RootDocument>
      <ThemeProvider>
        <SearchCommand />
        <Outlet />
        <BreakpointIndicator />
        <VideoPreloader />
      </ThemeProvider>
    </RootDocument>
  );
}

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
      <h1 className="mb-4 text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl dark:text-white">
        404 - Page Not Found
      </h1>
      <p className="mb-8 text-neutral-600 dark:text-neutral-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/">
        <Button variant="primary">Return Home</Button>
      </Link>
    </div>
  );
}

function GlobalErrorPage({ error }: { error: unknown }) {
  const router = useRouter();

  useEffect(() => {
    try {
      posthog.captureException(error, {
        source: "tanstack_start_error_boundary",
      });
    } catch {}
  }, [error]);

  return (
    <RootDocument>
      <main className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
        <h1 className="mb-4 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Something went wrong
        </h1>
        <p className="mb-8 text-neutral-600 dark:text-neutral-400">
          Please refresh the page and try again.
        </p>
        <button
          type="button"
          onClick={() => router.invalidate()}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          Try again
        </button>
      </main>
    </RootDocument>
  );
}
