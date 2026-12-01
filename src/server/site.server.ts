import { getTweet } from "react-tweet/api";
import { components } from "@/lib/registry";
import { getAllCategorySlugs } from "@/lib/categories";
import { getLanguageAlternates, BASE_URL } from "@/lib/i18n-seo";
import { FALLBACK_TESTIMONIAL_TWEETS } from "./testimonials-fallback";

export interface SerializedTweet {
  id_str: string;
  text: string;
  user: {
    name: string;
    screen_name: string;
    profile_image_url_https: string;
  };
}

export const TESTIMONIAL_TWEET_IDS = [
  "2091470939993026659",
  "2089264606384627798",
  "2095816273397719083",
  "2094845114480750628",
  "2084908414040481799",
  "2100009370960679267",
  "2098245083061539075",
  "2099242588071244040",
  "2083541727026065695",
  "2079152951814496560",
  "2089635313861959946",
  "2095711222578749723",
];

let githubStarsCache: { value: number | null; expiresAt: number } | null = null;

export async function fetchGithubStars(): Promise<number | null> {
  const now = Date.now();
  if (githubStarsCache && now < githubStarsCache.expiresAt) {
    return githubStarsCache.value;
  }

  let starCount: number | null = githubStarsCache?.value ?? null;
  try {
    const response = await fetch(
      "https://api.github.com/repos/Saurabh-2607/GreatUI",
      {
        signal: AbortSignal.timeout(2000),
      },
    );
    if (response.ok) {
      const data = await response.json();
      if (data && typeof data.stargazers_count === "number") {
        starCount = data.stargazers_count;
      }
    }
  } catch {}

  githubStarsCache = {
    value: starCount,
    expiresAt: now + 3600 * 1000,
  };
  return starCount;
}

let tweetsCache: {
  value: Record<string, SerializedTweet | null>;
  expiresAt: number;
} | null = null;

export async function fetchTestimonialsTweets(): Promise<
  Record<string, SerializedTweet | null>
> {
  const now = Date.now();
  if (tweetsCache && now < tweetsCache.expiresAt) {
    return tweetsCache.value;
  }

  const entries = await Promise.all(
    TESTIMONIAL_TWEET_IDS.map(async (id) => {
      try {
        const tweet = await getTweet(id);
        if (!tweet) {
          return [id, FALLBACK_TESTIMONIAL_TWEETS[id] ?? null] as const;
        }
        return [
          id,
          {
            id_str: tweet.id_str,
            text: tweet.text,
            user: {
              name: tweet.user.name,
              screen_name: tweet.user.screen_name,
              profile_image_url_https: tweet.user.profile_image_url_https,
            },
          },
        ] as const;
      } catch {
        return [id, FALLBACK_TESTIMONIAL_TWEETS[id] ?? null] as const;
      }
    }),
  );

  const result = Object.fromEntries(entries);
  tweetsCache = {
    value: result,
    expiresAt: now + 3600 * 1000,
  };
  return result;
}

interface PostHogResultItem {
  label?: string;
  aggregated_value?: number;
}

interface PostHogTile {
  insight?: {
    name?: string;
    result?: PostHogResultItem[];
  };
}

export interface SponsorStatsPayload {
  totalViews: string;
  views30d: string;
  visitors30d: string;
  githubStars: string;
  totalComponents: string;
  countries: { name: string; percentage: number; label: string }[];
  routes: { path: string; views: string }[];
}

const formatNumber = (num: number) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return num.toString();
};

let sponsorStatsCache: {
  value: SponsorStatsPayload;
  expiresAt: number;
} | null = null;

export async function fetchSponsorStats(): Promise<SponsorStatsPayload> {
  const now = Date.now();
  if (sponsorStatsCache && now < sponsorStatsCache.expiresAt) {
    return sponsorStatsCache.value;
  }

  const defaultData: SponsorStatsPayload = {
    totalViews: "0",
    views30d: "0",
    visitors30d: "0",
    githubStars: "0",
    totalComponents: `${components.length}+`,
    countries: [],
    routes: [],
  };

  try {
    const [posthogRes, starCount] = await Promise.all([
      fetch(
        "https://us.posthog.com/shared/VFBMUO1GCWXUdU5plQvAvxtR5mfgKA.json",
        {
          signal: AbortSignal.timeout(6000),
        },
      ).catch(() => null),
      fetchGithubStars(),
    ]);

    const posthogData = posthogRes?.ok ? await posthogRes.json() : null;
    const tiles: PostHogTile[] = posthogData?.dashboard?.tiles || [];

    let totalViews = defaultData.totalViews;
    let views30d = defaultData.views30d;
    let visitors30d = defaultData.visitors30d;
    const githubStars =
      starCount !== null ? formatNumber(starCount) : defaultData.githubStars;
    let countries = defaultData.countries;
    let routes = defaultData.routes;

    for (const tile of tiles) {
      const name = tile.insight?.name;
      const results = tile.insight?.result || [];

      if (
        name === "Total views (all time)" &&
        results.length > 0 &&
        typeof results[0].aggregated_value === "number"
      ) {
        totalViews = formatNumber(results[0].aggregated_value);
      } else if (name === "Page views (last 30 days)") {
        const val = results.find((r) => typeof r.aggregated_value === "number");
        if (val?.aggregated_value)
          views30d = formatNumber(val.aggregated_value);
      } else if (name === "Visitors (last 30 days)") {
        const val = results.find((r) => typeof r.aggregated_value === "number");
        if (val?.aggregated_value)
          visitors30d = formatNumber(val.aggregated_value);
      } else if (name === "Views by country (last 30 days)") {
        const validResults = results.filter(
          (
            r,
          ): r is PostHogResultItem & {
            label: string;
            aggregated_value: number;
          } =>
            Boolean(
              r.label &&
              r.label !== "$$_posthog_breakdown_other_$$" &&
              typeof r.aggregated_value === "number",
            ),
        );
        const sorted = validResults
          .sort((a, b) => b.aggregated_value - a.aggregated_value)
          .slice(0, 7);
        if (sorted.length > 0) {
          const max = sorted[0].aggregated_value;
          countries = sorted.map((r) => ({
            name: r.label,
            percentage: Math.round((r.aggregated_value / max) * 100),
            label: formatNumber(r.aggregated_value),
          }));
        }
      } else if (name === "Routes visited (last 30 days)") {
        const validResults = results.filter(
          (
            r,
          ): r is PostHogResultItem & {
            label: string;
            aggregated_value: number;
          } =>
            Boolean(
              r.label &&
              r.label !== "$$_posthog_breakdown_other_$$" &&
              typeof r.aggregated_value === "number",
            ),
        );
        const sorted = validResults
          .sort((a, b) => b.aggregated_value - a.aggregated_value)
          .slice(0, 7);
        if (sorted.length > 0) {
          routes = sorted.map((r) => ({
            path: r.label,
            views: formatNumber(r.aggregated_value),
          }));
        }
      }
    }

    const payload: SponsorStatsPayload = {
      totalViews,
      views30d,
      visitors30d,
      githubStars,
      totalComponents: `${components.length}+`,
      countries,
      routes,
    };

    sponsorStatsCache = {
      value: payload,
      expiresAt: now + 900 * 1000,
    };
    return payload;
  } catch {
    return defaultData;
  }
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildSitemapXml(): string {
  const baseUrl = BASE_URL.replace(/\/$/, "");
  const lastmod = new Date().toISOString();

  const entries: Array<{
    url: string;
    changefreq: string;
    priority: string;
    alternates: Record<string, string>;
  }> = [
    {
      url: baseUrl,
      changefreq: "daily",
      priority: "1.0",
      alternates: getLanguageAlternates("/"),
    },
    {
      url: `${baseUrl}/components`,
      changefreq: "daily",
      priority: "0.9",
      alternates: getLanguageAlternates("/components"),
    },
    ...getAllCategorySlugs().map((slug) => {
      const path = `/components/category/${slug}`;
      return {
        url: `${baseUrl}${path}`,
        changefreq: "weekly",
        priority: "0.85",
        alternates: getLanguageAlternates(path),
      };
    }),
    {
      url: `${baseUrl}/logo`,
      changefreq: "monthly",
      priority: "0.5",
      alternates: getLanguageAlternates("/logo"),
    },
    {
      url: `${baseUrl}/changelog`,
      changefreq: "weekly",
      priority: "0.7",
      alternates: getLanguageAlternates("/changelog"),
    },
    {
      url: `${baseUrl}/sponsors`,
      changefreq: "weekly",
      priority: "0.8",
      alternates: getLanguageAlternates("/sponsors"),
    },
    {
      url: `${baseUrl}/terms`,
      changefreq: "monthly",
      priority: "0.5",
      alternates: getLanguageAlternates("/terms"),
    },
    ...components.map((c) => {
      const path = `/components/${c.slug}`;
      return {
        url: `${baseUrl}${path}`,
        changefreq: "weekly",
        priority: "0.8",
        alternates: getLanguageAlternates(path),
      };
    }),
  ];

  const urlBlocks = entries
    .map((entry) => {
      const altLinks = Object.entries(entry.alternates)
        .map(
          ([lang, href]) =>
            `    <xhtml:link rel="alternate" hreflang="${escapeXml(lang)}" href="${escapeXml(href)}" />`,
        )
        .join("\n");
      return `  <url>\n    <loc>${escapeXml(entry.url)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n${altLinks}\n  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlBlocks}\n</urlset>\n`;
}

export function buildRobotsTxt(): string {
  return [
    "User-Agent: *",
    "Allow: /",
    "Disallow: /r/",
    "Disallow: /api/",
    "Disallow: /ingest/",
    "",
    "Sitemap: https://www.great-ui.com/sitemap.xml",
    "",
  ].join("\n");
}
