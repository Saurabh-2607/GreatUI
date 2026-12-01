import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/og")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        return Response.redirect(
          new URL("/opengraph-image.png", request.url).toString(),
          307,
        );
      },
    },
  },
});
