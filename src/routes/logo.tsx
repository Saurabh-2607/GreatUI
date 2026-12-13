import { createFileRoute } from "@tanstack/react-router";
import BackgroundGrid from "@/components/site/BackgroundGrid";
import Container from "@/components/site/Container";
import { BASE_URL, getLanguageAlternates } from "@/lib/i18n-seo";

export const Route = createFileRoute("/logo")({
  head: () => {
    const baseUrl = BASE_URL.replace(/\/$/, "");
    const title = "Logo | Great UI";
    const description =
      "Official Great UI logo assets and typography representation.";

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: "Logo - Great UI" },
        { property: "og:description", content: description },
        { property: "og:url", content: `${baseUrl}/logo` },
      ],
      links: [
        { rel: "canonical", href: `${baseUrl}/logo` },
        ...Object.entries(getLanguageAlternates("/logo")).map(
          ([hrefLang, href]) => ({
            rel: "alternate",
            hrefLang,
            href,
          }),
        ),
      ],
    };
  },
  component: LogoPage,
});

function LogoPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-x-hidden bg-white text-neutral-900 transition-colors dark:bg-neutral-950 dark:text-white">
      <BackgroundGrid />
      <main className="flex w-full flex-1 flex-col justify-center">
        <Container className="flex flex-1 flex-col items-center justify-center">
          <div className="relative flex w-full flex-row items-center justify-center gap-3 py-16 text-4xl leading-none font-extrabold tracking-tight uppercase sm:gap-4 sm:py-20 sm:text-6xl md:gap-5 md:py-24 md:text-7xl">
            <img
              src="/Great-UI.png"
              alt="Great UI Logo"
              className="h-[1em] w-auto object-contain"
            />
            <h1 className="font-[family-name:var(--font-tt-commons)]">
              Great <span className="text-[#f6821f]">UI</span>
            </h1>
          </div>
        </Container>
      </main>
    </div>
  );
}
