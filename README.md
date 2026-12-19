# zweihander-web

Bilingual product tour and documentation built with Svelte 5, SvelteKit, TypeScript and Vite. Use Node.js 24 and the pnpm version pinned in package.json.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm check` for Svelte diagnostics and `pnpm test` to build and test the static site. Use `pnpm preview` to review the build locally.

Publish only `build/` from `pnpm build`. Configure the host to resolve extensionless routes such as /docs to /docs.html. SvelteKit hashes the bootstrap script in each page's CSP. Apply equivalent response headers if the host ignores `_headers`.

## Source

- `src/routes/` prerenders English and Indonesian pages using Tour and Docs in `src/lib/`.
- `Tour.svelte` manages keyboard, wheel, swipe and URL navigation. `motion.js` animates the Exposure Map.
- `Terminal.svelte` and `terminal.js` simulate reports using synthetic data. Keep the keyboard mapping aligned with the CLI. No scan, file editing, export or privilege elevation occurs.
- The sword and wordmark derive from the product's brand v2 assets with a red shield. The external browser scanner remains a link.

## Manual checks

Use the five sections in both languages. Select a Host Finding, open Exposure and change languages. Check that the same example remains selected. Verify the filter, search, help and detail shortcuts. Check the narrow layout with touch controls, the 80, 120 and 160 column layouts, and reduced motion.
