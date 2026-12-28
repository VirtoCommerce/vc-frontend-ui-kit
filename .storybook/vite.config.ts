import vue from "@vitejs/plugin-vue";
import tailwindcss from "tailwindcss";
import { defineConfig } from "vite";
import { uiKitPreset } from "../src/tailwind-preset";
import { uiKitVitePlugin } from "../vite/index.js";
import type { Plugin } from "postcss";

/**
 * Component styles come without a layer, the kit's dark and print rules sit in `vc.kit` and `vc.print`: unlayered,
 * a component would beat them. Same as the storefront's PostCSS plugin.
 */
const kitLayer: Plugin = {
  postcssPlugin: "vc-kit-layer",
  Once(root, { result, AtRule }) {
    if (
      !root.nodes.length ||
      !/\?vue&type=style/.test(result.opts.from ?? "")
    ) {
      return;
    }

    const isPrint = (node: (typeof root.nodes)[number]) =>
      node.type === "atrule" &&
      node.name === "media" &&
      node.params === "print";
    const print = root.nodes.filter(isPrint);
    const rest = root.nodes.filter((node) => !isPrint(node));

    root.append(new AtRule({ name: "layer", params: "vc.kit" }).append(rest));

    if (print.length) {
      root.append(
        new AtRule({ name: "layer", params: "vc.print" }).append(print),
      );
    }
  },
};

export default defineConfig({
  // The package's own plugin with src/ as the local folder, as in vitest.config.ts.
  plugins: [uiKitVitePlugin({ local: "src" }), vue()],
  css: {
    postcss: {
      plugins: [
        tailwindcss({
          presets: [uiKitPreset],
          content: ["./src/**/*.{vue,ts}", "./src/components/**/*.scss"],
        }),
        kitLayer,
      ],
    },
  },
});
