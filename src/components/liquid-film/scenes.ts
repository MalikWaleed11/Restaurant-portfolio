/*
 * How each site's liquid film looks. Colours "as shown" are the page's own
 * (sRGB hex), so the film's background is exactly the page behind it. The
 * rest is light: linear and allowed above 1, like a photo studio's lamps.
 */

type Vec3 = [number, number, number];

export type FilmLook = {
  /** Which shader scene (see shader.ts). */
  scene: 0 | 1 | 2 | 3;
  /** Page colour behind the film, as shown. */
  bg: string;
  /** Soft light behind the object, added to the page colour, as shown. */
  bgGlow: Vec3;
  /** The object's shadow on the floor, as shown. */
  floorShade: string;
  /** The studio the liquid reflects: dark low, brighter high, the floor. */
  envLow: Vec3;
  envHigh: Vec3;
  envFloor: Vec3;
  /** The big soft lights, and the coloured strip light behind. */
  key: Vec3;
  rim: Vec3;
  /** The emblem's metal, as a colour. */
  accent: string;
  /** What lights up at the end (light). */
  glow: Vec3;
  /** How glossy the floor is, 0 (matte) to 1. */
  floorReflection: number;
};

export type FilmSceneName = "studio" | "hearth" | "forge" | "home";

export const FILM_LOOKS: Record<FilmSceneName, FilmLook> = {
  // The portfolio: dark, with ember light.
  studio: {
    scene: 0,
    bg: "#0f0d0b",
    bgGlow: [0.085, 0.05, 0.022],
    floorShade: "#050403",
    envLow: [0.004, 0.0035, 0.003],
    envHigh: [0.05, 0.042, 0.035],
    envFloor: [0.006, 0.005, 0.004],
    key: [8.5, 7.7, 6.8],
    rim: [5.0, 2.0, 0.6],
    accent: "#e8873a",
    glow: [2.0, 1.05, 0.45],
    floorReflection: 0.24,
  },
  // The restaurant: dark, warmer, with a flame at the end.
  hearth: {
    scene: 1,
    bg: "#0f0d0b",
    bgGlow: [0.08, 0.04, 0.015],
    floorShade: "#050403",
    envLow: [0.004, 0.003, 0.002],
    envHigh: [0.05, 0.036, 0.026],
    envFloor: [0.006, 0.004, 0.003],
    key: [8.2, 7.0, 5.7],
    rim: [5.6, 1.9, 0.4],
    accent: "#e8873a",
    glow: [3.2, 1.3, 0.3],
    floorReflection: 0.24,
  },
  // The gym: near-black with volt green.
  forge: {
    scene: 2,
    bg: "#0a0b09",
    bgGlow: [0.035, 0.05, 0.012],
    floorShade: "#030302",
    envLow: [0.003, 0.0035, 0.003],
    envHigh: [0.04, 0.045, 0.038],
    envFloor: [0.004, 0.005, 0.004],
    key: [7.6, 8.2, 7.6],
    rim: [2.8, 4.6, 0.4],
    accent: "#c6f432",
    glow: [1.7, 2.8, 0.25],
    floorReflection: 0.24,
  },
  // The real estate agency: a bright, warm white studio.
  home: {
    scene: 3,
    bg: "#f6f2ec",
    bgGlow: [0, 0, 0],
    floorShade: "#d6cbbb",
    envLow: [0.1, 0.095, 0.088],
    envHigh: [0.42, 0.4, 0.37],
    envFloor: [0.55, 0.51, 0.45],
    key: [7.0, 6.8, 6.4],
    rim: [1.7, 1.0, 0.45],
    accent: "#b07a3c",
    glow: [2.6, 1.6, 0.6],
    floorReflection: 0,
  },
};

/** "#rrggbb" as three 0–1 numbers, as shown. */
export function hexToRgb(hex: string): Vec3 {
  const n = Number.parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** "#rrggbb" as light (linear), for lighting maths. */
export function hexToLinear(hex: string): Vec3 {
  return hexToRgb(hex).map((c) => c ** 2.2) as Vec3;
}
