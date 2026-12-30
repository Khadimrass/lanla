import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

/** Précharge les deux polices : le titre arrive tout de suite dans la bonne écriture. */
const precharger: Plugin = {
  name: "precharger",
  transformIndexHtml: {
    order: "post",
    handler: (_html, { bundle }) =>
      Object.keys(bundle ?? {})
        .filter((f) => /(dela-gothic-one-latin-400-normal|figtree-latin-wght-normal).*\.woff2$/.test(f))
        .map((f) => ({ tag: "link", attrs: { rel: "preload", as: "font", type: "font/woff2", href: `/${f}`, crossorigin: true }, injectTo: "head" as const })),
  },
};

export default defineConfig({
  plugins: [react(), precharger],
  worker: { format: "es" },
  test: { environment: "jsdom", globals: true, setupFiles: ["./src/test/preparer.ts"], css: false },
});
