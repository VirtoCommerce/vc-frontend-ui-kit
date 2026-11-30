// Stylesheets first, the layer order ahead of them all: the kit's stylesheets only name their layers, and the
// first stylesheet that names a layer fixes its place.
import "./layers.css";
import "@vc-frontend/ui-kit/styles/index.scss";
import "./style.css";
import { uiKit } from "@vc-frontend/ui-kit";
import { getLocales } from "@vc-frontend/ui-kit/utilities";
import { createApp } from "vue";
import { createI18n } from "vue-i18n";
import App from "./App.vue";

const LOCALE = "en";

const i18n = createI18n({ legacy: false, locale: LOCALE, fallbackLocale: LOCALE });
const { messages } = await getLocales(LOCALE, LOCALE);
i18n.global.mergeLocaleMessage(LOCALE, messages);

createApp(App)
  .use(i18n)
  .use(uiKit, { image: { resolveFileName: (fileName) => `/images/${fileName}` } })
  .mount("#app");
