import type { FilmPhases } from "@/lib/liquid-film";
import { type FilmLook, hexToLinear, hexToRgb } from "./scenes";
import { fragmentShader, VERTEX_SHADER } from "./shader";

export type FilmStatus = "compiling" | "ready" | "failed";

export type Film = {
  /** Whether the shader has finished compiling (it compiles in the background). */
  status(): FilmStatus;
  /** Draws one frame: the stages, the scroll (0 to 1), the clock and the detail level. */
  draw(phases: FilmPhases, progress: number, seconds: number, quality: number): void;
  dispose(): void;
};

const UNIFORMS = [
  "uRes", "uTime", "uA", "uB", "uQuality", "uBg", "uBgGlow", "uFloorShade", "uEnvLow", "uEnvHigh",
  "uEnvFloor", "uKey", "uRim", "uAccent", "uGlow", "uFloorRefl", "uScreen",
] as const;

/**
 * Whether the browser draws WebGL on the processor rather than a graphics
 * card. It would manage a few frames a second and stall the page while it
 * compiles, so the still picture is better there.
 */
function drawsInSoftware(gl: WebGL2RenderingContext) {
  let name = String(gl.getParameter(gl.RENDERER));
  // Chrome hides the real name behind a generic one; Firefox and Safari don't
  // (and Firefox warns when asked for the extension).
  if (/^webkit webgl$/i.test(name)) {
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    if (info) name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  }
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

/**
 * Sets up the film on a canvas, or returns null when the browser can't draw
 * it well (no WebGL 2, or no graphics card to draw it with), so the page
 * shows the still picture instead. The shader compiles in the background
 * where the browser allows it, so the page doesn't stall: draw() does nothing
 * until status() is "ready".
 *
 * `screenSrc` is the picture shown on the laptop's screen (portfolio only).
 */
export function createFilm(canvas: HTMLCanvasElement, look: FilmLook, screenSrc?: string): Film | null {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;
  if (drawsInSoftware(gl)) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }

  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const program = gl.createProgram();
  const shaders = [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, fragmentShader(look.scene)],
  ].map(([type, source]) => {
    const shader = gl.createShader(type as number)!;
    gl.shaderSource(shader, source as string);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  gl.linkProgram(program);

  const vao = gl.createVertexArray();
  const at: Partial<Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>> = {};
  let state: FilmStatus = "compiling";
  let disposed = false;

  const onLost = (event: Event) => {
    event.preventDefault();
    state = "failed";
  };
  canvas.addEventListener("webglcontextlost", onLost);

  let texture: WebGLTexture | null = null;
  if (screenSrc && look.scene === 0) {
    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    // Black until the picture arrives.
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (disposed || gl.isContextLost()) return;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    };
    image.src = screenSrc;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }

  function status(): FilmStatus {
    if (state !== "compiling") return state;
    if (parallel && !gl!.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) return state;
    if (!gl!.getProgramParameter(program, gl!.LINK_STATUS)) {
      console.warn(
        "Liquid film: the shader didn't compile, so the still picture shows instead.",
        shaders.map((s) => gl!.getShaderInfoLog(s)).join("\n") || gl!.getProgramInfoLog(program),
      );
      state = "failed";
      return state;
    }
    gl!.useProgram(program);
    for (const name of UNIFORMS) at[name] = gl!.getUniformLocation(program, name);
    const v3 = (name: (typeof UNIFORMS)[number], value: number[]) => gl!.uniform3fv(at[name] ?? null, value);
    v3("uBg", hexToRgb(look.bg));
    v3("uBgGlow", look.bgGlow);
    v3("uFloorShade", hexToRgb(look.floorShade));
    v3("uEnvLow", look.envLow);
    v3("uEnvHigh", look.envHigh);
    v3("uEnvFloor", look.envFloor);
    v3("uKey", look.key);
    v3("uRim", look.rim);
    v3("uAccent", hexToLinear(look.accent));
    v3("uGlow", look.glow);
    gl!.uniform1f(at.uFloorRefl ?? null, look.floorReflection);
    gl!.uniform1i(at.uScreen ?? null, 0);
    state = "ready";
    return state;
  }

  return {
    status,
    draw(phases, progress, seconds, quality) {
      if (status() !== "ready" || gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      if (texture) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
      }
      gl.uniform2f(at.uRes ?? null, canvas.width, canvas.height);
      gl.uniform1f(at.uTime ?? null, seconds);
      gl.uniform4f(at.uA ?? null, phases.emblem, phases.hand, phases.open, phases.spikes);
      gl.uniform4f(at.uB ?? null, phases.gather, phases.build, phases.finish, progress);
      gl.uniform1f(at.uQuality ?? null, quality);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      disposed = true;
      canvas.removeEventListener("webglcontextlost", onLost);
      if (gl.isContextLost()) return;
      gl.deleteProgram(program);
      shaders.forEach((s) => gl.deleteShader(s));
      gl.deleteVertexArray(vao);
      if (texture) gl.deleteTexture(texture);
    },
  };
}
