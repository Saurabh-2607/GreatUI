import { createFileRoute } from "@tanstack/react-router";
import satori from "@cf-wasm/satori/workerd";
import { Resvg } from "@cf-wasm/resvg/workerd";
import baseImageDataUrl from "@/src/assets/opengraph-image-base.png?inline";
import ttCommonsFontDataUrl from "@/src/assets/tt-commons-medium.ttf?inline";

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(",");
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

let cachedFontBuffer: ArrayBuffer | null = null;

function getFontBuffer(): ArrayBuffer {
  if (!cachedFontBuffer) {
    const bytes = dataUrlToUint8Array(ttCommonsFontDataUrl);
    cachedFontBuffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer;
  }
  return cachedFontBuffer;
}

export const Route = createFileRoute("/api/og")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const { searchParams } = new URL(request.url);
          const rawTitle = searchParams.get("title") || "Great UI";
          const title = rawTitle.replace(/\s*component$/i, "");
          const breadcrumbs = searchParams.get("breadcrumbs");
          const fontData = getFontBuffer();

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
              {baseImageDataUrl && (
                <img
                  src={baseImageDataUrl}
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

          return new Response(new Uint8Array(pngBytes), {
            status: 200,
            headers: {
              "Content-Type": "image/png",
              "Cache-Control": "public, max-age=7776000, immutable",
            },
          });
        } catch (e) {
          const error = e as Error;
          console.error(`OG Generation Error: ${error.stack || error.message}`);

          return Response.redirect(
            new URL("/opengraph-image.png", request.url).toString(),
            307,
          );
        }
      },
    },
  },
});
