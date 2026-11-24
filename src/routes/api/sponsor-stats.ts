import { createFileRoute } from "@tanstack/react-router";
import { fetchSponsorStats } from "@/src/server/site.server";

export const Route = createFileRoute("/api/sponsor-stats")({
  server: {
    handlers: {
      GET: async () => {
        const stats = await fetchSponsorStats();
        return Response.json(stats, {
          headers: {
            "Cache-Control": "public, max-age=300, s-maxage=900",
          },
        });
      },
    },
  },
});
