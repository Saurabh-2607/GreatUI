import {
  createCsrfMiddleware,
  createMiddleware,
  createStart,
} from "@tanstack/react-start";

const PERMANENT_REDIRECTS: Record<string, string> = {
  "/sponsor": "/sponsors",
  "/components/category/layout-cards": "/components/category/layout-and-cards",
  "/components/hacienda-gallery": "/components/fluid-dock-carousel",
  "/components/dock-gallery": "/components/fluid-dock-carousel",
};

const redirectMiddleware = createMiddleware().server(
  async ({ next, request, pathname }) => {
    const exactTarget = PERMANENT_REDIRECTS[pathname];
    if (exactTarget) {
      const url = new URL(request.url);
      url.pathname = exactTarget;
      return new Response(null, {
        status: 308,
        headers: { Location: url.toString() },
      });
    }

    const categoryMatch = pathname.match(
      /^\/(?:category|categories)\/([^/]+)$/,
    );
    if (categoryMatch) {
      const url = new URL(request.url);
      url.pathname = `/components/category/${categoryMatch[1]}`;
      return new Response(null, {
        status: 308,
        headers: { Location: url.toString() },
      });
    }

    return next();
  },
);

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware, redirectMiddleware],
}));
