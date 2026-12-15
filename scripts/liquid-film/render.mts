/*
 * Draws the liquid films ahead of time: each site's scene, frame by frame,
 * as WebP pictures the page plays while you scroll (see
 * src/components/liquid-film/liquid-film.tsx). Drawn live, the film made
 * phones and tablets struggle; pictures play smoothly everywhere, and here
 * there's time to draw them properly (four samples a pixel, more steps).
 *
 *   NODE_PATH=$(npm root -g) npx tsx scripts/liquid-film/render.mts [scene ...]
 *       every frame of the named scenes (all four if none), into public/film,
 *       and the last frame as the still in src/assets/film
 *   ... render.mts studio --stills 0.2,0.3,0.5 --out /some/folder
 *       just those moments, as PNGs, to look at while tuning
 *
 * Needs Playwright (installed globally, hence NODE_PATH) and its Chromium,
 * which draws on the processor here (SwiftShader), so it takes a while.
 * sharp comes with Next.js.
 */

import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { FILM_LOOKS, type FilmSceneName, hexToLinear, hexToRgb } from "../../src/components/liquid-film/scenes";
import { FILM_FRAMES, FILM_SIZES, filmFramePath, filmPhases } from "../../src/lib/liquid-film";
import { fragmentShader, VERTEX_SHADER } from "./shader";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
// Playwright isn't one of the project's packages (it's only needed here).
const { chromium } = createRequire(import.meta.url)("playwright") as {
  chromium: { launch(options: object): Promise<{ newPage(): Promise<Page>; close(): Promise<void> }> };
};
type Page = {
  setContent(html: string): Promise<void>;
  evaluate<T>(fn: string): Promise<T>;
  on(event: "console", listener: (message: { text(): string }) => void): void;
};

/** Each pixel is drawn from this many across and down (then averaged). */
const SUPERSAMPLE = 2;
/** The film's clock (for the ripples), given the scroll: it runs as it plays. */
const clock = (progress: number) => 3 + progress * 14;

/**
 * Where the object sits in each square frame (x, y: positive moves it left
 * and down) and how far back the camera is (1 as in the shader).
 */
const FRAMING: Record<FilmSceneName, [number, number, number]> = {
  studio: [0, 0.06, 1.0],
  hearth: [0, 0.06, 1.0],
  forge: [0, 0.06, 1.0],
  home: [0, 0.06, 1.0],
};

const args = process.argv.slice(2);
const option = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? undefined : args.splice(i, 2)[1];
};
const stills = option("stills")?.split(",").map(Number);
const out = option("out");
const scenes = (args.length ? args : Object.keys(FILM_LOOKS)) as FilmSceneName[];
for (const name of scenes) if (!(name in FILM_LOOKS)) throw new Error(`No scene called "${name}"`);

const page = (scene: FilmSceneName) => {
  const look = FILM_LOOKS[scene];
  const colours = {
    uBg: hexToRgb(look.bg),
    uBgGlow: look.bgGlow,
    uFloorShade: hexToRgb(look.floorShade),
    uEnvLow: look.envLow,
    uEnvHigh: look.envHigh,
    uEnvFloor: look.envFloor,
    uKey: look.key,
    uRim: look.rim,
    uAccent: hexToLinear(look.accent),
    uGlow: look.glow,
  };
  // The page draws one frame at a time into a big canvas, a strip at a time
  // (so no single draw takes too long), shrinks it into the frame's size and
  // hands it back as a PNG.
  return `<!doctype html><html><body><canvas id="gl"></canvas><canvas id="out"></canvas><script>
const VS = ${JSON.stringify(VERTEX_SHADER)};
const FS = ${JSON.stringify(fragmentShader(look.scene))};
const COLOURS = ${JSON.stringify(colours)};
const canvas = document.getElementById("gl");
const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false, alpha: false });
let program;
const at = (name) => gl.getUniformLocation(program, name);
window.setup = async (screen) => {
  program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  for (const [name, value] of Object.entries(COLOURS)) gl.uniform3fv(at(name), value);
  gl.uniform1f(at("uFloorRefl"), ${look.floorReflection});
  gl.uniform1f(at("uQuality"), 1);
  gl.uniform1i(at("uScreen"), 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  if (screen) {
    const image = new Image();
    image.src = screen;
    await image.decode();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 16);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
};
window.frame = async (u, size, supersample) => {
  const big = size * supersample;
  canvas.width = canvas.height = big;
  gl.viewport(0, 0, big, big);
  gl.uniform2f(at("uRes"), big, big);
  gl.uniform1f(at("uTime"), u.time);
  gl.uniform4fv(at("uA"), u.a);
  gl.uniform4fv(at("uB"), u.b);
  gl.uniform1f(at("uProg"), u.progress);
  gl.uniform3fv(at("uFrame"), u.frame);
  gl.enable(gl.SCISSOR_TEST);
  for (let y = 0; y < big; y += 96) {
    gl.scissor(0, y, big, 96);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  }
  const out = document.getElementById("out");
  out.width = out.height = size;
  const ctx = out.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(canvas, 0, 0, size, size);
  const blob = await new Promise((resolve) => out.toBlob(resolve, "image/png"));
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let text = "";
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
};
</script></body></html>`;
};

const browser = await chromium.launch({
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const biggest = Math.max(...FILM_SIZES);
const screen = `data:image/jpeg;base64,${readFileSync(join(root, "src/assets/portfolio/portfolio-desktop.jpg")).toString("base64")}`;

for (const scene of scenes) {
  const tab = await browser.newPage();
  tab.on("console", (message) => {
    if (!/GL Driver Message/.test(message.text())) console.log(`[${scene}] ${message.text()}`);
  });
  await tab.setContent(page(scene));
  await tab.evaluate(`setup(${scene === "studio" ? JSON.stringify(screen) : "null"})`);

  const draw = async (progress: number) => {
    const p = filmPhases(progress);
    const u = {
      time: clock(progress),
      a: [p.emblem, p.rise, p.swirl, p.merge],
      b: [p.spikes, p.gather, p.build, p.finish],
      progress,
      frame: FRAMING[scene],
    };
    const png = await tab.evaluate<string>(`frame(${JSON.stringify(u)}, ${biggest}, ${SUPERSAMPLE})`);
    return Buffer.from(png, "base64");
  };

  if (stills) {
    const folder = out ?? join(root, "film-stills");
    mkdirSync(folder, { recursive: true });
    for (const progress of stills) {
      const started = Date.now();
      await sharp(await draw(progress)).toFile(join(folder, `${scene}-${progress}.png`));
      console.log(`${scene} ${progress}: ${((Date.now() - started) / 1000).toFixed(1)}s`);
    }
  } else {
    rmSync(join(root, "public", dirname(dirname(filmFramePath(scene, biggest, 0)))), { recursive: true, force: true });
    const started = Date.now();
    let bytes = 0;
    for (let i = 0; i < FILM_FRAMES; i++) {
      const png = await draw(i / (FILM_FRAMES - 1));
      for (const size of FILM_SIZES) {
        const file = join(root, "public", filmFramePath(scene, size, i));
        mkdirSync(dirname(file), { recursive: true });
        const info = await sharp(png)
          .resize(size, size, { kernel: "lanczos3" })
          .webp({ quality: size < biggest ? 78 : 80, effort: 6, smartSubsample: true })
          .toFile(file);
        bytes += info.size;
      }
      // The last frame is also the still, for reduced motion.
      if (i === FILM_FRAMES - 1) {
        await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toFile(join(root, "src/assets/film", `${scene}.jpg`));
      }
      const each = (Date.now() - started) / (i + 1) / 1000;
      process.stdout.write(`\r${scene}: ${i + 1}/${FILM_FRAMES} (${each.toFixed(1)}s a frame)   `);
    }
    console.log(`\n${scene}: ${(bytes / 1e6).toFixed(1)} MB in all sizes`);
  }
}
await browser.close();
