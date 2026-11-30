// Stylesheets first, the layer order ahead of them all: the kit's stylesheets only name their layers, and the
// first stylesheet that names a layer fixes its place.
import "./layers.css";
import "@vc-frontend/ui-kit/styles/index.scss";
import "./style.css";
import { uiKit } from "@vc-frontend/ui-kit";
import { presets, presetStyles } from "@vc-frontend/ui-kit/presets";
import { getLocales } from "@vc-frontend/ui-kit/utilities";
import { createApp } from "vue";
import { createI18n } from "vue-i18n";
import App from "./App.vue";

const LOCALE = "en";
const PRESET = "paprika";

// The app applies a preset: each key becomes a variable on :root (`color_primary_500` → `--color-primary-500`),
// the name goes on <html>, and the preset's own stylesheet, if it has one, loads into `vc.preset`.
const variables = Object.entries(presets[PRESET]).map(([key, value]) => `--${key.replaceAll("_", "-")}: ${value};`);
const presetStyle = document.createElement("style");
presetStyle.textContent = `:root { ${variables.join(" ")} }`;
document.head.append(presetStyle);
document.documentElement.dataset.preset = PRESET;
await presetStyles[PRESET]?.();

const i18n = createI18n({ legacy: false, locale: LOCALE, fallbackLocale: LOCALE });
const { messages } = await getLocales(LOCALE, LOCALE);
i18n.global.mergeLocaleMessage(LOCALE, messages);

createApp(App)
  .use(i18n)
  .use(uiKit, { image: { resolveFileName: (fileName) => `/images/${fileName}` } })
  .mount("#app");
