import type { Handle } from "@sveltejs/kit/hooks";
export const handle: Handle = ({ event, resolve }) =>
  resolve(event, {
    transformPageChunk: ({ html }) =>
      event.url.pathname.startsWith("/id") ||
      event.url.pathname.startsWith("/docs-id")
        ? html.replace('<html lang="en">', '<html lang="id">')
        : html,
  });
