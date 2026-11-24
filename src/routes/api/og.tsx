import { createFileRoute } from "@tanstack/react-router";
import { promises as fs } from "node:fs";
import { join } from "node:path";

export const Route = createFileRoute("/api/og")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const [{ default: satori }, { Resvg }] = await Promise.all([
            import("satori"),
            import("@resvg/resvg-js"),
          ]);
          const { searchParams } = new URL(request.url);
          const rawTitle = searchParams.get("title") || "Great UI";
          const title = rawTitle.replace(/\s*component$/i, "");
          const breadcrumbs = searchParams.get("breadcrumbs");

          const imagePath = join(
            process.cwd(),
            "public",
            "opengraph-image-base.png",
          );
          let base64Image = "";
          try {
            const imageData = await fs.readFile(imagePath);
            base64Image = `data:image/png;base64,${imageData.toString("base64")}`;
          } catch (e) {
            console.error("Failed to read base OG image:", e);
          }

          const fontPath = join(
            process.cwd(),
            "public",
            "fonts",
            "TT Commons Medium.ttf",
          );
          let fontData: ArrayBuffer | undefined;
          try {
            const file = await fs.readFile(fontPath);
            fontData = file.buffer.slice(
              file.byteOffset,
              file.byteOffset + file.byteLength,
            );
          } catch (e) {
            console.error("Failed to read font:", e);
          }

          const svg = await satori(
            <div
              style={{
                display: "flex",
                width: "100%",
                height: "100%",
                position: "relative",
                overflow: "hidden",
                backgroundColor: "#000000",
              }}
            >
              {base64Image && (
                <img
                  src={base64Image}
                  alt=""
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                  }}
                />
              )}
              <div
                style={{
                  position: "absolute",
                  bottom: 70,
                  left: 70,
                  right: 70,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                {breadcrumbs && (
                  <div
                    style={{
                      color: "rgba(255, 255, 255, 0.6)",
                      fontSize: 28,
                      marginBottom: 4,
                      fontFamily: "TT Commons",
                      fontWeight: 500,
                    }}
                  >
                    {breadcrumbs}
                  </div>
                )}
                <div
                  style={{
                    color: "#ffffff",
                    fontSize: 88,
                    fontFamily: "TT Commons",
                    fontWeight: 500,
                  }}
                >
                  {title}
                </div>
              </div>
            </div>,
            {
              width: 1200,
              height: 630,
              fonts: fontData
                ? [
                    {
                      name: "TT Commons",
                      data: fontData,
                      weight: 500,
                      style: "normal",
                    },
                  ]
                : [],
            },
          );

          const resvg = new Resvg(svg, {
            fitTo: { mode: "width", value: 1200 },
          });
          const pngBuffer = resvg.render().asPng();

          return new Response(new Uint8Array(pngBuffer), {
            status: 200,
            headers: {
              "Content-Type": "image/png",
              "Cache-Control": "public, max-age=7776000, immutable",
            },
          });
        } catch (e) {
          const error = e as Error;
          console.error(`OG Generation Error: ${error.message}`);

          try {
            const fallbackPath = join(
              process.cwd(),
              "public",
              "opengraph-image.png",
            );
            const fallbackImage = await fs.readFile(fallbackPath);
            return new Response(new Uint8Array(fallbackImage), {
              status: 200,
              headers: {
                "Content-Type": "image/png",
                "Cache-Control": "public, max-age=7776000, immutable",
              },
            });
          } catch {
            return new Response("Failed to generate the image", {
              status: 500,
            });
          }
        }
      },
    },
  },
});
