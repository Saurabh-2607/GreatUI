import { createFileRoute } from "@tanstack/react-router";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import BackgroundGrid from "@/components/site/BackgroundGrid";
import Container from "@/components/site/Container";
import ChangelogTimeline from "@/components/site/ChangelogTimeline";
import CarbonAds from "@/components/site/CarbonAds";
import { BASE_URL, getLanguageAlternates } from "@/lib/i18n-seo";

export const Route = createFileRoute("/changelog")({
  head: () => {
    const baseUrl = BASE_URL.replace(/\/$/, "");
    const title = "Changelog | Great UI";
    const description =
      "Stay up to date with the latest additions, improvements, and fixes in Great UI.";
    const ogImage = `${baseUrl}/api/og?title=Changelog&description=Stay%20up%20to%20date%20with%20the%20latest%20additions%2C%20improvements%2C%20and%20fixes%20in%20Great%20UI.`;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:image", content: ogImage },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: ogImage },
      ],
      links: [
        { rel: "canonical", href: `${baseUrl}/changelog` },
        ...Object.entries(getLanguageAlternates("/changelog")).map(
          ([hrefLang, href]) => ({
            rel: "alternate",
            hrefLang,
            href,
          }),
        ),
      ],
    };
  },
  component: ChangelogPage,
});

function ChangelogPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-white text-neutral-900 transition-colors dark:bg-neutral-950 dark:text-white">
      <BackgroundGrid />
      <Navbar />

      <Container>
        <main className="relative mx-4 py-24 md:py-32">
          <div className="mb-20">
            <h1 className="mb-4 text-4xl leading-[1.1] font-semibold tracking-tight text-balance text-neutral-900 sm:text-5xl md:text-6xl dark:text-neutral-300">
              Changelog
            </h1>
            <p className="max-w-4xl text-base text-balance text-neutral-600 sm:text-lg dark:text-neutral-400">
              New updates and improvements to Great UI.
            </p>
          </div>

          <ChangelogTimeline />

          <div className="mt-20 flex w-full justify-center">
            <CarbonAds className="mx-auto w-full max-w-100" />
          </div>
        </main>
      </Container>

      <Footer />
    </div>
  );
}
