/*
 * Draws the homepage's glossy knot ahead of time: one loop of frames, as WebP
 * pictures with see-through backgrounds, which the top section plays (see
 * src/components/portfolio/hero-knot.tsx). Drawn live, a 3D scene made
 * tablets lag; pictures play smoothly everywhere.
 *
 *   npm i --no-save three esbuild
 *   NODE_PATH=$(npm root -g) npx tsx scripts/hero-knot/render.mts
 *       every frame into public/orb/v1 (each size), and the first as the
 *       still in src/assets/hero/knot.webp
 *
 * When you change the look, bump the version in knotFramePath
 * (src/lib/hero-knot.ts) so browsers fetch the new frames. Needs Playwright
 * (installed globally, hence NODE_PATH) and its Chromium, which draws on the
 * processor here (SwiftShader), so it takes a minute or two.
 */

import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { KNOT_FRAMES, KNOT_SIZES, knotFramePath } from "../../src/lib/hero-knot";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const require = createRequire(import.meta.url);
// None of these are the project's packages (they're only needed here).
const { chromium } = require("playwright") as {
  chromium: { launch(options: object): Promise<{ newPage(): Promise<Page>; close(): Promise<void> }> };
};
type Page = {
  setContent(html: string): Promise<void>;
  evaluate<T>(fn: string): Promise<T>;
  on(event: "pageerror", listener: (error: Error) => void): void;
};
const esbuild = require("esbuild") as { build: (o: object) => Promise<{ outputFiles: { text: string }[] }> };

/** Drawn this big, then scaled down to each size, for clean edges. */
const DRAW = 1600;
/** The look that was picked: a warm, dark studio and polished copper. */
const LOOK = { dark: "#5a3b28", darkLevel: 1.8, front: 2.2, key: 9, exposure: 1.15, roughness: 0.1 };

const { outputFiles } = await esbuild.build({
  entryPoints: [join(here, "scene.js")],
  bundle: true,
  format: "iife",
  write: false,
  absWorkingDir: root,
  nodePaths: process.env.NODE_PATH?.split(":").filter(Boolean),
});

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.error("scene error:", e.message));
await page.setContent(`<html><body style="margin:0;background:transparent"><script>${outputFiles[0].text}</script></body></html>`);
await page.evaluate(`window.setup(${DRAW}, ${JSON.stringify(LOOK)})`);

for (const size of KNOT_SIZES) mkdirSync(join(root, "public", dirname(knotFramePath(size, 0))), { recursive: true });
for (let i = 0; i < KNOT_FRAMES; i++) {
  const url = await page.evaluate<string>(`window.draw(${i / KNOT_FRAMES})`);
  const png = Buffer.from(url.split(",")[1], "base64");
  for (const size of KNOT_SIZES) {
    const out = sharp(png).resize(size, size, { kernel: "lanczos3" }).webp({ quality: 80, alphaQuality: 85, effort: 6, smartSubsample: true });
    await out.toFile(join(root, "public", knotFramePath(size, i)));
    if (i === 0 && size === KNOT_SIZES[0]) await out.clone().toFile(join(root, "src/assets/hero/knot.webp"));
  }
  if (i % 8 === 0) console.log(`frame ${i} of ${KNOT_FRAMES}`);
}
await browser.close();
