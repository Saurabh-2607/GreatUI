import { createServerFn } from "@tanstack/react-start";
import { getRegistryComponent } from "@/lib/registry-server";
import { fetchGithubStars, fetchTestimonialsTweets } from "./site.server";

export const getGithubStarsFn = createServerFn({ method: "GET" }).handler(
  async () => {
    return fetchGithubStars();
  },
);

export const getTestimonialsTweetsFn = createServerFn({
  method: "GET",
}).handler(async () => {
  return fetchTestimonialsTweets();
});

export const getRegistryComponentFn = createServerFn({ method: "GET" })
  .validator((data: { slug: string }) => {
    if (!data || typeof data.slug !== "string") {
      throw new Error("Invalid slug");
    }
    return { slug: data.slug };
  })
  .handler(async ({ data }) => {
    return getRegistryComponent(data.slug);
  });
