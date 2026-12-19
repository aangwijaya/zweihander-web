# zweihander-web

Bilingual product tour and documentation built with Svelte 5, SvelteKit, TypeScript and Vite. Use Node.js 24 and the pnpm version pinned in package.json.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm check` for Svelte diagnostics and `pnpm test` to build and test the static site. Use `pnpm preview` to review the build locally.

## Cloudflare deployment

Cloudflare Workers Builds deploys the static site to the `zweihander` Worker on pushes to `main`, including merge commits. The build command is `pnpm run build` and the deploy command is `npx wrangler deploy`. The Worker name and asset directory are defined in `wrangler.jsonc`.

Verify `/`, `/id`, `/docs` and `/docs-id` after deployment. The canonical URLs and social cards in `src/lib/Header.svelte` use the public Worker origin. Update it when moving to a custom domain. The localized 1200 × 630 JPEG files live in `static/share/`.

## Product releases

Run `pnpm sync:product` with GitHub CLI and a sibling checkout at `../zweihander` before publishing a product update. The command checks the product README, changelog and TUI workspace version against the latest stable GitHub release before writing `src/lib/product.json`. Review and commit that snapshot with the site changes.

The simulation, Linux download links and Cargo commands use this tag. Building the site needs neither GitHub access nor a product checkout. When a sibling checkout is available, `pnpm test` also checks the snapshot against its metadata.

## Source

- `src/routes/` prerenders English and Indonesian pages using Tour and Docs in `src/lib/`.
- `Tour.svelte` manages keyboard, wheel, swipe and URL navigation. `motion.js` coordinates the sword, camera and ember trail.
- `Terminal.svelte` and `terminal.js` simulate reports using synthetic data. Keep the keyboard mapping aligned with the CLI. No scan, file editing, export or privilege elevation occurs.
- The sword and wordmark derive from the product's brand v2 assets with a red shield. The external browser scanner remains a link.

## Manual checks

Use the five sections in both languages. Select a Host Finding, open Exposure and change languages. Check that the same example remains selected. Verify the filter, search, help and detail shortcuts. Check the narrow layout with touch controls, the 80, 120 and 160 column layouts, and reduced motion.
