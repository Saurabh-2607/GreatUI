import posthog from "posthog-js";

let initialized = false;

export function initPostHogClient() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  const projectToken =
    import.meta.env.VITE_POSTHOG_PROJECT_TOKEN ||
    import.meta.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  const posthogHost =
    import.meta.env.VITE_POSTHOG_HOST ||
    import.meta.env.NEXT_PUBLIC_POSTHOG_HOST;

  if (import.meta.env.DEV || !projectToken || !posthogHost) {
    return;
  }

  posthog.init(projectToken, {
    api_host: "/ingest",
    defaults: "2026-01-30",
    capture_exceptions: true,
  });
}
