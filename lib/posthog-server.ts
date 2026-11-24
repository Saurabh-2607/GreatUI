import { PostHog } from "posthog-node";

let posthogClient: PostHog | null = null;
let initializedKey: string | null = null;

export default function getPostHogClient(): PostHog {
  const projectToken =
    (typeof process !== "undefined" &&
      (process.env?.POSTHOG_PROJECT_TOKEN ||
        process.env?.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN)) ||
    "";
  const posthogHost =
    (typeof process !== "undefined" &&
      (process.env?.POSTHOG_HOST || process.env?.NEXT_PUBLIC_POSTHOG_HOST)) ||
    "";

  const isDev =
    import.meta.env?.DEV ||
    (typeof process !== "undefined" && process.env?.NODE_ENV === "development");

  if (!projectToken || !posthogHost || isDev) {
    return {
      capture: () => {},
      flush: async () => {},
      shutdown: async () => {},
    } as unknown as PostHog;
  }

  const cacheKey = `${projectToken}:${posthogHost}`;
  if (posthogClient && initializedKey === cacheKey) {
    return posthogClient;
  }

  posthogClient = new PostHog(projectToken, {
    host: posthogHost,
    flushAt: 1,
    flushInterval: 0,
    enableExceptionAutocapture: true,
  });
  initializedKey = cacheKey;

  return posthogClient;
}
