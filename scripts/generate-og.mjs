import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import satori from "@cf-wasm/satori/node";
import { Resvg } from "@cf-wasm/resvg/node";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outDir = path.join(rootDir, "public", "og");

const vite = await createServer({
  configFile: false,
  root: rootDir,
  server: { middlewareMode: true },
  appType: "custom",
});
const { components } = await vite.ssrLoadModule("/lib/registry.ts");
const { getAllCategorySlugs, getCategoryInfo } =
  await vite.ssrLoadModule("/lib/categories.ts");
await vite.close();

const baseImageBytes = fs.readFileSync(
  path.join(rootDir, "src", "assets", "opengraph-image-base.png"),
);
const baseImageDataUrl = `data:image/png;base64,${baseImageBytes.toString("base64")}`;
const fontData = fs.readFileSync(
  path.join(rootDir, "src", "assets", "tt-commons-medium.ttf"),
);

fs.mkdirSync(outDir, { recursive: true });

const pages = [
  { file: "terms.png", title: "Terms of Service", breadcrumbs: null },
  { file: "sponsors.png", title: "Sponsors", breadcrumbs: null },
  { file: "changelog.png", title: "Changelog", breadcrumbs: null },
  { file: "components.png", title: "Components", breadcrumbs: "Great UI" },
  ...getAllCategorySlugs().map((slug) => {
    const info = getCategoryInfo(slug);
    return {
      file: `category-${slug}.png`,
      title: `${info?.name ?? slug} Components`,
      breadcrumbs: "Components",
    };
  }),
  ...components.map((comp) => ({
    file: `component-${comp.slug}.png`,
    title: comp.name.replace(/\s*component$/i, ""),
    breadcrumbs: `Components,${comp.category}`,
  })),
];

for (const page of pages) {
  const outPath = path.join(outDir, page.file);
  const children = [
    {
      type: "img",
      props: {
        src: baseImageDataUrl,
        alt: "",
        style: {
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
        },
      },
    },
    {
      type: "div",
      props: {
        style: {
          position: "absolute",
          bottom: 70,
          left: 70,
          right: 70,
          display: "flex",
          flexDirection: "column",
        },
        children: [
          ...(page.breadcrumbs
            ? [
                {
                  type: "div",
                  props: {
                    style: {
                      color: "rgba(255, 255, 255, 0.6)",
                      fontSize: 28,
                      marginBottom: 4,
                      fontFamily: "TT Commons",
                      fontWeight: 500,
                    },
                    children: page.breadcrumbs,
                  },
                },
              ]
            : []),
          {
            type: "div",
            props: {
              style: {
                color: "#ffffff",
                fontSize: 88,
                fontFamily: "TT Commons",
                fontWeight: 500,
              },
              children: page.title,
            },
          },
        ],
      },
    },
  ];

  const svg = await satori(
    {
      type: "div",
      props: {
        style: {
          display: "flex",
          width: "100%",
          height: "100%",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#000000",
        },
        children,
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: "TT Commons",
          data: fontData,
          weight: 500,
          style: "normal",
        },
      ],
    },
  );

  const resvg = await Resvg.async(svg, {
    fitTo: { mode: "width", value: 1200 },
  });
  const pngBytes = resvg.render().asPng();
  fs.writeFileSync(outPath, pngBytes);
}

console.log(`Generated ${pages.length} OG images in public/og/`);
