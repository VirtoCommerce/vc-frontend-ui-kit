// Stylesheets first, the layer order ahead of them all.
import "./base.scss";
import "@/ui-kit/styles/index.scss";
import "./utilities.css";
import { setup } from "@storybook/vue3-vite";
import { createI18n } from "vue-i18n";
import { createMemoryHistory, createRouter } from "vue-router";
import { uiKit } from "@/ui-kit";
import messages from "@/ui-kit/locales/en.json";
import { darkPresets, presets, presetStyles } from "@/ui-kit/presets";
import { DocsPage } from "./docs-page";
import type { Preview } from "@storybook/vue3-vite";

type PresetNameType = keyof typeof presets;

const page = { render: () => null };

// In memory: a click on a link in a story must not change the preview's own URL. Not at "/", or every link there
// would render as the active one.
const history = createMemoryHistory();
history.replace("/storybook");

const router = createRouter({
  history,
  routes: [
    { path: "/catalog", name: "Catalog", component: page },
    { path: "/product/:id", name: "Product", component: page },
    { path: "/:pathMatch(.*)*", name: "NotFound", component: page },
  ],
});

const i18n = createI18n({
  legacy: false,
  locale: "en",
  fallbackLocale: "en",
  messages: { en: messages },
  numberFormats: { en: { currency: { style: "currency", currency: "USD" } } },
});

setup((app) => {
  app.use(router);
  app.use(i18n);
  app.use(uiKit, {
    image: {
      thumbnails: {
        enabled: true,
        originalFallbackEnabled: true,
        suffixes: { sm: "sm", md: "md", lg: "lg" },
      },
    },
  });
});

const presetElement = document.createElement("style");
document.head.append(presetElement);

function toVariables(preset: Record<string, string>): string {
  return Object.entries(preset)
    .map(([key, value]) => `--${key.replaceAll("_", "-")}: ${value};`)
    .join(" ");
}

function applyPreset(name: PresetNameType): void {
  if (document.documentElement.dataset.preset === name) {
    return;
  }

  document.documentElement.dataset.preset = name;
  presetElement.textContent = `:root { ${toVariables(presets[name])} } html.dark { ${toVariables(darkPresets[name])} }`;
  void presetStyles[name]?.();
}

function toolbarTitle(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1).replaceAll("-", " ");
}

const preview: Preview = {
  globalTypes: {
    darkMode: {
      description: "Color mode",
      toolbar: {
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
    themePreset: {
      description: "Theme preset",
      toolbar: {
        icon: "paintbrush",
        items: Object.keys(presets).map((name) => ({
          value: name,
          title: toolbarTitle(name),
        })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { darkMode: "light", themePreset: "default" },
  parameters: {
    controls: {
      matchers: { color: /(background|color)$/i, date: /Date$/i },
      expanded: true,
    },
    options: {
      storySort: {
        order: [
          "*",
          "Components",
          ["Atoms", "Molecules", "Organisms", "Templates"],
        ],
      },
    },
    a11y: {
      options: {
        runOnly: {
          type: "tag",
          values: [
            "wcag2a",
            "wcag2aa",
            "wcag21a",
            "wcag21aa",
            "wcag22aa",
            "best-practice",
          ],
        },
      },
      // #popover-host: the uiKit plugin adds it to body, VcPopover teleports its panels there.
      context: { include: ["#storybook-root", "#popover-host"] },
    },
    docs: { codePanel: true, page: DocsPage },
  },
  decorators: [
    (story, { globals }) => {
      applyPreset(globals.themePreset as PresetNameType);
      document.documentElement.classList.toggle(
        "dark",
        globals.darkMode === "dark",
      );

      return story();
    },
  ],
  tags: ["autodocs"],
};

export default preview;
