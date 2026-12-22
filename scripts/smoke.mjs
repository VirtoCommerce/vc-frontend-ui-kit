// Installs the packed package into a clean Vite + Vue app (smoke/) outside the repo, so nothing resolves from
// the repo's own node_modules, then type-checks and builds it. The app shadows one kit composable that kit
// components import and the stylesheets of VcButton; the build must carry the app's copies, not the package's.
//
// Run `node scripts/pack.mjs` first: the tarball is packed from dist/ as it is.

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { cp, mkdtemp, readdir, readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");

function run(command, args, cwd) {
  return execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
}

if (!existsSync(path.join(ROOT, "dist"))) {
  throw new Error("dist/ is missing: run `node scripts/pack.mjs` first");
}

const app = await mkdtemp(path.join(os.tmpdir(), "ui-kit-smoke-"));
await cp(path.join(ROOT, "smoke"), app, { recursive: true });

const [{ filename }] = JSON.parse(run("npm", ["pack", "--ignore-scripts", "--json", "--pack-destination", app], ROOT));
console.log(`Smoke app: ${app}`);

run("npm", ["install", "--no-audit", "--no-fund", `./${filename}`], app);
console.log(run("npx", ["vue-tsc", "--noEmit"], app) || "vue-tsc: no errors");
console.log(run("npx", ["vite", "build"], app));

const assets = path.join(app, "dist/assets");
const files = await readdir(assets);
const read = async (ext) =>
  (await Promise.all(files.filter((file) => file.endsWith(ext)).map((file) => readFile(path.join(assets, file), "utf8")))).join("\n");
const [js, css] = await Promise.all([read(".js"), read(".css")]);

const checks = {
  "the app's useComponentId replaced the package's": js.includes("smoke-shadow-"),
  "VcInput styles are in the CSS": css.includes(".vc-input"),
  "the app's vc-button.scss replaced the package's": css.includes("--smoke-shadow-base"),
  "the app's dark vc-button.scss replaced the package's": css.includes("--smoke-shadow-dark"),
  "the app's print vc-button.scss replaced the package's": css.includes("--smoke-shadow-print"),
  "none of the package's VcButton variant rules are left": !css.includes(".vc-button--solid"),
  "Tailwind utilities from kit templates are in the CSS": css.includes(".flex"),
  "the kit's global styles are in the CSS": css.includes("--color-primary-500"),
  "the kit's English messages are in the bundle": js.includes("Loading..."),
  "the stock presets are in the bundle": js.includes("color_primary_500"),
  "the paprika preset's stylesheet is in the CSS": /data-preset=["']?paprika/.test(css),
};

for (const [name, ok] of Object.entries(checks)) {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}`);
}

if (Object.values(checks).includes(false)) {
  process.exit(1);
}
