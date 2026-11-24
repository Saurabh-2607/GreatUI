import { createFileRoute } from "@tanstack/react-router";
import Navbar from "@/components/site/Navbar";
import Hero from "@/components/site/Hero";
import ComponentShowcase from "@/components/site/ComponentShowcase";
import Contact from "@/components/site/Contact";
import Footer from "@/components/site/Footer";
import BackgroundGrid from "@/components/site/BackgroundGrid";
import Sponsors from "@/components/site/Sponsors";
import Testimonials from "@/components/site/Testimonials";
import CTASection from "@/components/site/CTASection";
import {
  BASE_URL,
  getLanguageAlternates,
  getAllSeoKeywords,
  ALTERNATE_OG_LOCALES,
} from "@/lib/i18n-seo";
import { getTestimonialsTweetsFn } from "@/src/server/site.functions";

export const Route = createFileRoute("/")({
  loader: () => getTestimonialsTweetsFn(),
  head: () => {
    const baseUrl = BASE_URL.replace(/\/$/, "");
    const title = "Great UI - Accessible React & Tailwind Components";
    const description =
      "A curated collection of beautiful, copy-paste React components built with TypeScript, Tailwind CSS, and Framer Motion. Craft premium interfaces instantly.";

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "keywords", content: getAllSeoKeywords().join(", ") },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: baseUrl },
        { property: "og:locale", content: "en_US" },
        ...ALTERNATE_OG_LOCALES.map((locale) => ({
          property: "og:locale:alternate",
          content: locale,
        })),
      ],
      links: [
        { rel: "canonical", href: baseUrl },
        ...Object.entries(getLanguageAlternates("/")).map(
          ([hrefLang, href]) => ({
            rel: "alternate",
            hrefLang,
            href,
          }),
        ),
      ],
    };
  },
  component: Home,
});

function Home() {
  const tweets = Route.useLoaderData();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-white text-neutral-900 transition-colors dark:bg-neutral-950 dark:text-white">
      <BackgroundGrid />
      <Navbar />
      <Hero />
      <ComponentShowcase />
      <Testimonials tweets={tweets} />
      <Sponsors />
      <CTASection />
      <Contact />
      <Footer />
    </div>
  );
}
