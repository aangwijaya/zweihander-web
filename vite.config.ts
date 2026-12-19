import { defineConfig } from "vite";
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter(),
      csp: {
        mode: "hash",
        directives: {
          "default-src": ["none"],
          "script-src": ["self"],
          "style-src": ["self"],
          "img-src": ["self"],
          "font-src": ["self"],
          "connect-src": ["self"],
          "base-uri": ["none"],
          "form-action": ["none"],
          "object-src": ["none"],
        },
      },
    }),
  ],
});
