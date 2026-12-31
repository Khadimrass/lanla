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

/** Certains serveurs ne savent pas que « .mjs » est du JavaScript, et le navigateur refuse alors le fichier. */
const assetFileNames = (f: { names: string[] }) => `assets/[name]-[hash]${f.names[0]?.endsWith(".mjs") ? ".js" : "[extname]"}`;

export default defineConfig({
  plugins: [react(), precharger],
  worker: { format: "es", rollupOptions: { output: { assetFileNames } } },
  build: { rollupOptions: { output: { assetFileNames } } },
  // Les mêmes en-têtes que sur Render : le modèle y travaille sur plusieurs cœurs, il faut l'essayer ainsi avant de publier
  preview: { headers: { "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "require-corp" } },
  test: { environment: "jsdom", globals: true, setupFiles: ["./src/test/preparer.ts"], css: false },
});
