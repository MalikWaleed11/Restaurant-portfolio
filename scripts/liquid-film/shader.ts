/*
 * The liquid film's shader. There's no 3D model: every pixel asks "what does
 * a ray from the camera through here hit?" and the answer comes from distance
 * functions (sphere-tracing), which is what lets the liquid melt from one
 * shape into the next.
 *
 * It's far too heavy to run live on a phone, so it isn't shipped: the render
 * script next to it (render.mts) draws every frame ahead of time, and the
 * page plays those pictures as you scroll (components/liquid-film).
 *
 * One shader per site (`SCENE`), so each only carries its own object:
 *   0  portfolio  — an "M" in the puddle, builds a laptop that opens on my site
 *   1  restaurant — a flame, builds a cloche that lifts off a glowing flame
 *   2  gym        — a bolt, builds a kettlebell whose bolt lights up
 *   3  real estate — a house, builds a house whose windows light up
 *
 * The stages and how far along each is come from lib/liquid-film.ts.
 */

export const VERTEX_SHADER = /* glsl */ `#version 300 es
void main() {
  // One triangle that covers the whole screen.
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const COMMON = /* glsl */ `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec4 uA;          // emblem, rise, swirl, merge
uniform vec4 uB;          // spikes, gather, build, finish
uniform float uProg;      // the whole film, 0 to 1
uniform vec3 uFrame;      // where the object sits in the frame (x, y) and how far the camera is (scale)
uniform float uQuality;   // 1: shadows and floor reflections, 0: without
uniform vec3 uBg;         // page colour (as shown)
uniform vec3 uBgGlow;     // soft light behind the object (as shown)
uniform vec3 uFloorShade; // shadow colour on the floor (as shown)
uniform vec3 uEnvLow;     // the studio around the object (light, linear)
uniform vec3 uEnvHigh;
uniform vec3 uEnvFloor;
uniform vec3 uKey;        // the big soft lights
uniform vec3 uRim;        // the coloured strip light behind
uniform vec3 uAccent;     // the emblem's metal
uniform vec3 uGlow;       // what lights up at the end
uniform float uFloorRefl; // how glossy the floor is
uniform sampler2D uScreen;

out vec4 outColor;

#define PI 3.14159265
#define M_LIQUID 1.0
#define M_ACCENT 2.0
#define M_SCREEN 3.0
#define M_WARM 4.0
#define M_GLOW 5.0

const vec3 BOUND_C = vec3(0.0, 0.6, 0.0);
const float BOUND_R = 1.62;
const vec3 KEY_DIR = vec3(-0.5345, 0.7289, 0.4277);

float gEmblem, gRise, gSwirl, gMerge, gSpikes, gGather, gBuild, gFinish, gProg, gT;
vec3 gCore;
float gCoreScale;

float ease(float x) { x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k) {
  k = max(k, 1e-4);
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
vec2 sminM(vec2 a, vec2 b, float k) { return vec2(smin(a.x, b.x, k), a.x < b.x ? a.y : b.y); }
vec2 minM(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

float sdSphere(vec3 p, float r) { return length(p) - r; }
float sdEllipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / max(k1, 1e-5);
}
float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}
float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
float sdTorus(vec3 p, vec2 t) { return length(vec2(length(p.xz) - t.x, p.y)) - t.y; }
float sdCylinder(vec3 p, float r, float h) {
  vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}
float sdRoundCone(vec3 p, vec3 a, vec3 b, float r1, float r2) {
  vec3 ba = b - a;
  float l2 = dot(ba, ba);
  float rr = r1 - r2;
  float a2 = l2 - rr * rr;
  float il2 = 1.0 / l2;
  vec3 pa = p - a;
  float y = dot(pa, ba);
  float z = y - l2;
  vec3 xv = pa * l2 - ba * y;
  float x2 = dot(xv, xv);
  float y2 = y * y * l2;
  float z2 = z * z * l2;
  float k = sign(rr) * rr * rr * x2;
  if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
  if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
  return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}
float sdSeg2(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
}
float sdBox2(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}
float sdUnevenCapsule(vec2 p, float r1, float r2, float h) {
  p.x = abs(p.x);
  float b = (r1 - r2) / h;
  float a = sqrt(1.0 - b * b);
  float k = dot(p, vec2(-b, a));
  if (k < 0.0) return length(p) - r1;
  if (k > a * h) return length(p - vec2(0.0, h)) - r2;
  return dot(p, vec2(a, b)) - r1;
}
float sdPoly(vec2 p, vec2 v[6], int n) {
  float d = dot(p - v[0], p - v[0]);
  float s = 1.0;
  for (int i = 0; i < 6; i++) {
    if (i >= n) break;
    int j = (i + n - 1) % n;
    vec2 e = v[j] - v[i];
    vec2 w = p - v[i];
    vec2 b = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
    d = min(d, dot(b, b));
    bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * w.y > e.y * w.x);
    if (all(c) || all(not(c))) s *= -1.0;
  }
  return s * sqrt(d);
}
// A flat 2D shape given some thickness.
float extrude(vec3 p, float d2, float h) {
  vec2 w = vec2(d2, abs(p.z) - h);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0));
}
vec2 sphIntersect(vec3 ro, vec3 rd, vec3 c, float r) {
  vec3 oc = ro - c;
  float b = dot(oc, rd);
  float h = b * b - dot(oc, oc) + r * r;
  if (h < 0.0) return vec2(-1.0);
  h = sqrt(h);
  return vec2(-b - h, -b + h);
}
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

const vec2 boltPts[6] = vec2[6](vec2(0.08, 0.32), vec2(-0.18, -0.02), vec2(-0.01, -0.02),
                          vec2(-0.08, -0.32), vec2(0.18, 0.06), vec2(0.01, 0.06));

/* ---------- the liquid ---------- */

float sdPuddle(vec3 p) {
  float r = mix(0.92, 0.6, ease(gGather)) * (1.0 - ease(gBuild));
  if (r < 0.03) return 1e3;
  float a = atan(p.z, p.x);
  float edge = 1.0 + 0.09 * sin(a * 3.0 + 1.3) + 0.05 * sin(a * 5.0 - 0.7 + gT * 0.25) + 0.03 * sin(a * 9.0 + 2.1);
  float h = 0.05 * min(1.0, r * 2.5);
  float wave = 0.006 * sin(length(p.xz) * 20.0 - gT * 2.2) * smoothstep(r, 0.0, length(p.xz));
  return sdEllipsoid(p - vec3(0.0, -0.01, 0.0), vec3(r * edge, h, r * edge)) * 0.9 + wave;
}

float glyph(vec2 p);

vec2 emblem(vec3 p) {
  float e = ease(gEmblem);
  if (e < 0.002) return vec2(1e3, M_ACCENT);
  vec3 q = p - vec3(0.0, mix(-0.5, 0.33, e), 0.0);
  q.xz *= rot(0.3 * sin(gT * 0.45) - 0.2);
  return vec2(extrude(q, glyph(q.xy), 0.05) - 0.014, M_ACCENT);
}

// The drops: the pool throws up a big drop with a ring of small ones that
// circle it like moons, then they all pour back into the middle of the pool
// (which then bursts into spikes).
float sdDrops(vec3 p) {
  float rise = ease(gRise);
  float back = ease(gMerge);
  float bound = length(p - vec3(0.0, 0.42, 0.0)) - 1.08;
  if (bound > 0.2) return bound;
  vec3 pool = vec3(0.0, 0.02, 0.0);
  // The big drop in the middle, wobbling as it floats.
  vec3 c = vec3(0.0, mix(-0.14, 0.58, rise) + 0.03 * sin(gT * 1.1), 0.0);
  c = mix(c, pool, back);
  float rc = mix(0.06, 0.22, rise) * (1.0 - 0.75 * back);
  vec3 w = p - c;
  float d = length(w * vec3(1.0, 1.0 + 0.08 * sin(gT * 2.1), 1.0)) - rc;
  d += 0.01 * sin(w.x * 14.0 + gT * 2.3) * sin(w.y * 12.0 - gT * 1.7) * sin(w.z * 13.0 + gT * 1.3);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    // Each leaves the pool a moment after the one before.
    float up = ease(clamp(gRise * 1.6 - fi * 0.09, 0.0, 1.0));
    float a = fi * 0.8976 + gSwirl * (3.4 + 0.5 * sin(fi * 1.3));
    float rad = mix(0.12, 0.5 + 0.1 * sin(fi * 2.4 + 0.7), up);
    float h = mix(-0.1, 0.56 + 0.2 * sin(fi * 1.7 + 0.3), up) + 0.035 * sin(gT * 1.3 + fi * 2.1);
    // The ring is tipped a little, so it reads as a circle around the drop.
    vec3 o = vec3(cos(a) * rad, h + 0.12 * sin(a) * up, sin(a) * rad);
    float pour = ease(clamp(gMerge * 1.35 - fi * 0.05, 0.0, 1.0));
    o = mix(o, pool, pour);
    float r = mix(0.03, 0.075 + 0.03 * sin(fi * 3.7 + 1.1), up) * (1.0 - 0.6 * pour);
    d = smin(d, length(p - o) - r, 0.09);
  }
  return d;
}

float spikeRing(vec3 q, float elev, float n, float offs, float len, vec3 r) {
  float a = atan(q.z, q.x) - offs;
  float sector = 2.0 * PI / n;
  float ai = floor(a / sector + 0.5) * sector + offs;
  vec3 dir = vec3(cos(elev) * cos(ai), sin(elev), cos(elev) * sin(ai));
  float rr = 1.0 / length(dir / r);
  return sdRoundCone(q, dir * rr * 0.55, dir * (rr + len), 0.085, 0.004);
}

// The ball of liquid: a spiky dome first, then a floating ball the object is
// made from.
vec2 core(vec3 p) {
  if (gCoreScale < 0.01) return vec2(1e3, M_LIQUID);
  vec3 q = p - gCore;
  float g = ease(gGather);
  vec3 r = mix(vec3(0.52, 0.27, 0.52), vec3(0.34), g) * gCoreScale;
  float d = sdEllipsoid(q, r);
  d += 0.018 * gCoreScale * sin(q.x * 7.0 + gT * 1.9) * sin(q.y * 8.0 - gT * 1.4) * sin(q.z * 6.5 + gT * 1.1);
  float s = ease(gSpikes);
  if (s > 0.002) {
    q.xz *= rot(gT * 0.12);
    float len = 0.62 * s;
    float sp = spikeRing(q, 1.5708, 1.0, 0.0, len * 1.05, r);
    sp = min(sp, spikeRing(q, 1.08, 6.0, 0.0, len, r));
    sp = min(sp, spikeRing(q, 0.62, 10.0, 0.31, len * 0.9, r));
    sp = min(sp, spikeRing(q, 0.2, 14.0, 0.11, len * 0.72, r));
    d = smin(d, sp, 0.07);
  }
  return vec2(d, M_LIQUID);
}

/* ---------- building the object out of the ball ---------- */

// How far part i of n has got: 0 still in the ball, 1 in place.
float partT(float i, float n) { return clamp((gBuild * (n + 1.5) - i) / 1.5, 0.0, 1.0); }

// A point in the frame of a part that's still flowing out of the ball: the
// part starts small, inside the ball, and slides and swells into place.
vec3 partSpace(vec3 p, vec3 c, float t, out float s) {
  float e = ease(t);
  s = mix(0.12, 1.0, e);
  return c + (p - mix(gCore, c, e)) / s;
}
float wobble(vec3 q, float t) {
  return (1.0 - ease(t)) * 0.035 * sin(q.x * 8.0 + gT * 3.0) * sin(q.y * 9.0 - gT * 2.3) * sin(q.z * 7.0 + gT * 1.7);
}
float blendK(float t, float kEnd) { return mix(0.3, kEnd, ease(t)); }
`;

const SCENES: Record<number, string> = {
  0: /* glsl */ `
#define TARGET_Y 0.42
#define CAM_DIST 3.5
#define YAW0 -0.95
#define YAW1 -0.32
#define GLOW_POS vec3(0.0, 0.55, -0.55)
#define GLOW_LIGHT 0.35
#define HALO 0.0

float glyph(vec2 p) {
  float d = sdSeg2(p, vec2(-0.25, -0.27), vec2(-0.25, 0.27));
  d = min(d, sdSeg2(p, vec2(-0.25, 0.27), vec2(0.0, -0.03)));
  d = min(d, sdSeg2(p, vec2(0.0, -0.03), vec2(0.25, 0.27)));
  d = min(d, sdSeg2(p, vec2(0.25, 0.27), vec2(0.25, -0.27)));
  return d - 0.055;
}

// The lid turns on its hinge along the back of the base.
vec3 lidSpace(vec3 p) {
  vec3 w = p - vec3(0.0, 0.075, -0.49);
  float th = 1.83 * ease(smoothstep(0.0, 0.7, gFinish));
  float c = cos(th), s = sin(th);
  return vec3(w.x, w.y * c - w.z * s, w.y * s + w.z * c);
}
float sdBase(vec3 p) {
  float d = sdRoundBox(p - vec3(0.0, 0.04, 0.0), vec3(0.75, 0.035, 0.5), 0.02);
  return max(d, -sdBox(p - vec3(0.0, 0.076, 0.3), vec3(0.2, 0.004, 0.12)));
}
float sdKeys(vec3 p) {
  vec3 q = p - vec3(0.05, 0.078, -0.3);
  float ix = clamp(floor(q.x / 0.1 + 0.5), -6.0, 5.0);
  float iz = clamp(floor(q.z / 0.085 + 0.5), 0.0, 4.0);
  q.x -= ix * 0.1;
  q.z -= iz * 0.085;
  return sdRoundBox(q, vec3(0.04, 0.008, 0.035), 0.006);
}

vec2 buildObject(vec3 p, vec2 res) {
  float s, t;
  vec3 q;
  t = partT(0.0, 3.0);
  if (t > 0.0) {
    q = partSpace(p, vec3(0.0, 0.04, 0.0), t, s);
    res = sminM(res, vec2(sdBase(q) * s + wobble(q, t), M_LIQUID), blendK(t, 0.01));
  }
  t = partT(1.0, 3.0);
  if (t > 0.0) {
    q = partSpace(p, vec3(0.0, 0.08, -0.12), t, s);
    res = sminM(res, vec2(sdKeys(q) * s + wobble(q, t), M_LIQUID), blendK(t, 0.004));
  }
  t = partT(2.0, 3.0);
  if (t > 0.0) {
    q = partSpace(p, vec3(0.0, 0.095, 0.0), t, s);
    vec3 l = lidSpace(q);
    float d = sdRoundBox(l - vec3(0.0, 0.02, 0.49), vec3(0.75, 0.018, 0.49), 0.014) * s + wobble(q, t);
    bool screen = l.y < 0.012 && abs(l.x) < 0.72 && l.z > 0.04 && l.z < 0.94;
    res = sminM(res, vec2(d, screen ? M_SCREEN : M_LIQUID), blendK(t, 0.006));
  }
  return res;
}

vec3 screenColor(vec3 p) {
  vec3 l = lidSpace(p);
  vec2 uv = vec2(l.x / 1.44 + 0.5, 1.0 - (l.z - 0.04) / 0.9);
  return pow(texture(uScreen, uv).rgb, vec3(2.2));
}
`,
  1: /* glsl */ `
#define TARGET_Y 0.62
#define CAM_DIST 3.8
#define YAW0 -0.8
#define YAW1 -0.18
#define GLOW_POS vec3(0.0, 0.3, 0.0)
#define GLOW_LIGHT 1.0
#define HALO 1.0

float glyph(vec2 p) {
  vec2 q = p - vec2(0.0, -0.2);
  q.x -= 0.16 * q.y * q.y;
  return sdUnevenCapsule(q, 0.17, 0.012, 0.44);
}

float sdPlate(vec3 p) {
  vec3 q = p - vec3(0.0, 0.03, 0.0);
  float d = sdCylinder(q, 0.9, 0.01) - 0.02;
  return smin(d, sdTorus(q - vec3(0.0, 0.02, 0.0), vec2(0.88, 0.032)), 0.04);
}
// The dome lifts and tips back on its back edge to show the flame.
vec3 domeSpace(vec3 p) {
  float f = ease(gFinish);
  vec3 w = p - vec3(0.0, 0.07 + 0.42 * f, -0.7);
  w.yz *= rot(0.42 * f);
  return w + vec3(0.0, 0.0, -0.7);
}
float sdDome(vec3 q) {
  float shell = max(abs(length(q) - 0.7) - 0.016, -q.y);
  return min(shell, sdTorus(q, vec2(0.7, 0.026)));
}
float sdKnob(vec3 q) {
  return smin(sdSphere(q - vec3(0.0, 0.83, 0.0), 0.07), sdCapsule(q, vec3(0.0, 0.68, 0.0), vec3(0.0, 0.8, 0.0), 0.03), 0.04);
}

vec2 buildObject(vec3 p, vec2 res) {
  float s, t;
  vec3 q;
  t = partT(0.0, 3.0);
  if (t > 0.0) {
    q = partSpace(p, vec3(0.0, 0.03, 0.0), t, s);
    res = sminM(res, vec2(sdPlate(q) * s + wobble(q, t), M_LIQUID), blendK(t, 0.01));
  }
  t = partT(1.0, 3.0);
  if (t > 0.0) {
    q = partSpace(p, vec3(0.0, 0.4, 0.0), t, s);
    res = sminM(res, vec2(sdDome(domeSpace(q)) * s + wobble(q, t), M_LIQUID), blendK(t, 0.01));
  }
  t = partT(2.0, 3.0);
  if (t > 0.0) {
    q = partSpace(p, vec3(0.0, 0.9, 0.0), t, s);
    res = sminM(res, vec2(sdKnob(domeSpace(q)) * s + wobble(q, t), M_LIQUID), blendK(t, 0.05));
  }
  // The flame under the dome.
  float f = ease(smoothstep(0.15, 0.9, gFinish));
  if (f > 0.01) {
    vec3 fq = p - vec3(0.0, 0.06, 0.0);
    fq.xz *= rot(gT * 0.6);
    vec2 pr = vec2(length(fq.xz), fq.y) / f;
    pr.x += 0.02 * sin(fq.y * 14.0 - gT * 5.0);
    float d = sdUnevenCapsule(pr, 0.11, 0.008, 0.34) * f;
    res = minM(res, vec2(d, M_GLOW));
  }
  return res;
}
`,
  2: /* glsl */ `
#define TARGET_Y 0.74
#define CAM_DIST 3.8
#define YAW0 -0.85
#define YAW1 -0.12
#define GLOW_POS vec3(0.0, 0.62, 0.68)
#define GLOW_LIGHT 0.8
#define HALO 0.8

float glyph(vec2 p) { return sdPoly(p, boltPts, 6); }

float sdBody(vec3 p) { return max(length(p - vec3(0.0, 0.62, 0.0)) - 0.56, 0.1 - p.y); }
float sdHandle(vec3 p) {
  vec3 q = p - vec3(0.0, 1.3, 0.0);
  float t = max(length(vec2(length(q.xy) - 0.3, q.z)) - 0.066, -q.y);
  float posts = min(sdCapsule(p, vec3(0.3, 1.3, 0.0), vec3(0.27, 1.0, 0.0), 0.072),
                    sdCapsule(p, vec3(-0.3, 1.3, 0.0), vec3(-0.27, 1.0, 0.0), 0.072));
  return min(t, posts);
}
float sdBolt(vec3 p) {
  vec3 q = p - vec3(0.0, 0.62, 0.0);
  float b = sdPoly(q.xy * 1.25, boltPts, 6) / 1.25;
  return max(max(length(q) - 0.573, b), 0.2 - q.z);
}

vec2 buildObject(vec3 p, vec2 res) {
  float s, t;
  vec3 q;
  t = partT(0.0, 3.0);
  if (t > 0.0) {
    q = partSpace(p, vec3(0.0, 0.62, 0.0), t, s);
    res = sminM(res, vec2(sdBody(q) * s + wobble(q, t), M_LIQUID), blendK(t, 0.01));
  }
  t = partT(1.0, 3.0);
  if (t > 0.0) {
    q = partSpace(p, vec3(0.0, 1.3, 0.0), t, s);
    res = sminM(res, vec2(sdHandle(q) * s + wobble(q, t), M_LIQUID), blendK(t, 0.07));
  }
  t = partT(2.0, 3.0);
  if (t > 0.0) {
    q = partSpace(p, vec3(0.0, 0.62, 0.55), t, s);
    res = sminM(res, vec2(sdBolt(q) * s + wobble(q, t), M_GLOW), blendK(t, 0.004));
  }
  return res;
}
`,
  3: /* glsl */ `
#define TARGET_Y 0.52
#define CAM_DIST 4.2
#define YAW0 -1.0
#define YAW1 -0.42
#define GLOW_POS vec3(0.0, 0.42, 0.62)
#define GLOW_LIGHT 0.6
#define HALO 0.6

float glyph(vec2 p) {
  vec2 v[6] = vec2[6](vec2(-0.25, -0.28), vec2(0.25, -0.28), vec2(0.25, 0.05), vec2(0.0, 0.29), vec2(-0.25, 0.05), vec2(0.0));
  return max(sdPoly(p, v, 5), -sdBox2(p - vec2(0.0, -0.17), vec2(0.065, 0.115)));
}

const vec2 ROOF_N = vec2(0.6, 0.8);    // outward normal of the roof slopes
const vec2 ROOF_T = vec2(0.8, -0.6);   // down the slope
const float APEX = 1.13;

float sdPlinth(vec3 p) { return sdRoundBox(p - vec3(0.0, 0.025, 0.0), vec3(0.95, 0.025, 0.72), 0.01); }
float sdOpenings(vec3 p) {
  float d = sdBox(p - vec3(0.0, 0.25, 0.48), vec3(0.1, 0.2, 0.035));
  d = min(d, sdBox(vec3(abs(p.x), p.yz) - vec3(0.42, 0.47, 0.48), vec3(0.13, 0.12, 0.035)));
  d = min(d, sdBox(vec3(abs(p.x), p.yz) - vec3(0.7, 0.47, 0.0), vec3(0.035, 0.12, 0.2)));
  return d;
}
float sdWalls(vec3 p) {
  float walls = sdBox(p - vec3(0.0, 0.41, 0.0), vec3(0.7, 0.36, 0.48));
  vec2 g = vec2(abs(p.z), p.y - APEX);
  float gable = max(max(dot(g, ROOF_N), 0.77 - p.y), abs(p.x) - 0.7);
  return max(min(walls, gable), -sdOpenings(p));
}
float sdRoof(vec3 p) {
  vec2 g = vec2(abs(p.z), p.y - APEX);
  float slab = abs(dot(g, ROOF_N) - 0.035) - 0.035;
  float along = dot(g, ROOF_T);
  slab = max(slab, max(-along - 0.02, along - 0.72));
  return max(slab, abs(p.x) - 0.8);
}
float sdChimney(vec3 p) { return sdBox(p - vec3(0.38, 1.05, -0.2), vec3(0.075, 0.2, 0.075)); }

vec2 buildObject(vec3 p, vec2 res) {
  float s, t;
  vec3 q;
  t = partT(0.0, 4.0);
  if (t > 0.0) {
    q = partSpace(p, vec3(0.0, 0.025, 0.0), t, s);
    res = sminM(res, vec2(sdPlinth(q) * s + wobble(q, t), M_LIQUID), blendK(t, 0.01));
  }
  t = partT(1.0, 4.0);
  if (t > 0.0) {
    q = partSpace(p, vec3(0.0, 0.5, 0.0), t, s);
    float d = sdWalls(q) * s + wobble(q, t);
    bool lit = sdOpenings(q) * s < 0.004 && t > 0.99;
    res = sminM(res, vec2(d, lit ? M_WARM : M_LIQUID), blendK(t, 0.006));
  }
  t = partT(2.0, 4.0);
  if (t > 0.0) {
    q = partSpace(p, vec3(0.0, 0.98, 0.0), t, s);
    res = sminM(res, vec2(sdRoof(q) * s + wobble(q, t), M_LIQUID), blendK(t, 0.006));
  }
  t = partT(3.0, 4.0);
  if (t > 0.0) {
    q = partSpace(p, vec3(0.38, 1.05, -0.2), t, s);
    res = sminM(res, vec2(sdChimney(q) * s + wobble(q, t), M_LIQUID), blendK(t, 0.01));
  }
  return res;
}
`,
};

const RENDER = /* glsl */ `
vec2 map(vec3 p) {
  vec2 res = vec2(sdPuddle(p), M_LIQUID);
  vec2 e = emblem(p);
  if (e.x < 1e2) res = sminM(res, e, 0.05);
  if (gRise > 0.001 && gMerge < 0.999) res = sminM(res, vec2(sdDrops(p), M_LIQUID), 0.14);
  res = sminM(res, core(p), 0.12);
  if (gBuild > 0.0 || gFinish > 0.0) res = buildObject(p, res);
  return res;
}

vec2 march(vec3 ro, vec3 rd, float tmin, float tmax, int steps) {
  float t = tmin;
  for (int i = 0; i < 220; i++) {
    if (i >= steps || t > tmax) break;
    vec2 h = map(ro + rd * t);
    if (abs(h.x) < 0.0007 * t) return vec2(t, h.y);
    t += h.x * 0.8;
  }
  return vec2(t, -1.0);
}

vec3 calcNormal(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float h = 0.0012;
  return normalize(k.xyy * map(p + k.xyy * h).x + k.yyx * map(p + k.yyx * h).x +
                   k.yxy * map(p + k.yxy * h).x + k.xxx * map(p + k.xxx * h).x);
}

float calcAO(vec3 p, vec3 n) {
  float occ = 0.0, sca = 1.0;
  for (int i = 0; i < 4; i++) {
    float h = 0.02 + 0.09 * float(i);
    occ += (h - map(p + h * n).x) * sca;
    sca *= 0.8;
  }
  return clamp(1.0 - 2.2 * occ, 0.0, 1.0);
}

float softbox(vec3 rd, vec3 dir, vec2 size) {
  float c = dot(rd, dir);
  if (c <= 0.0) return 0.0;
  vec3 up = abs(dir.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 u = normalize(cross(up, dir));
  vec3 v = cross(dir, u);
  vec2 q = vec2(dot(rd, u), dot(rd, v)) / c;
  return smoothstep(0.035, -0.01, sdBox2(q, size));
}

// The studio the shiny surfaces reflect: big soft lights, a coloured strip
// behind, and the floor below the horizon.
vec3 envMap(vec3 rd) {
  vec3 col = mix(uEnvLow, uEnvHigh, smoothstep(-0.1, 0.9, rd.y));
  col += uKey * softbox(rd, KEY_DIR, vec2(0.5, 0.28));
  col += uKey * 0.5 * softbox(rd, normalize(vec3(0.9, 0.3, 0.15)), vec2(0.08, 0.5));
  col += uKey * 0.18 * softbox(rd, normalize(vec3(0.75, 0.45, 0.6)), vec2(0.55, 0.4));
  col += uRim * softbox(rd, normalize(vec3(-0.2, 0.22, -1.0)), vec2(1.1, 0.08));
  col += uKey * 0.35 * softbox(rd, normalize(vec3(0.3, 1.0, -0.2)), vec2(0.7, 0.05));
  return mix(col, uEnvFloor, smoothstep(0.0, -0.2, rd.y));
}

vec3 shade(vec3 p, vec3 rd, float m, bool full) {
  vec3 n = calcNormal(p);
  float ao = full ? calcAO(p, n) : 1.0;
  vec3 r = reflect(rd, n);
  float ndv = clamp(dot(n, -rd), 0.0, 1.0);
  float fres = 0.07 + 0.93 * pow(1.0 - ndv, 5.0);
  vec3 env = envMap(r);
  vec3 col;
  if (m > 1.5 && m < 2.5) {
    col = env * uAccent * (0.45 + 0.55 * fres) + uAccent * (0.06 + 0.35 * max(dot(n, KEY_DIR), 0.0));
  } else {
    col = vec3(0.006) * (0.3 + 0.7 * max(dot(n, KEY_DIR), 0.0)) + env * fres;
  }
  col *= mix(0.25, 1.0, ao);
  float on = ease(gFinish);
#if SCENE == 0
  if (m > 2.5 && m < 3.5) col = col * 0.5 + screenColor(p) * 1.3 * smoothstep(0.55, 1.0, gFinish);
#endif
  if (m > 3.5 && m < 4.5) col += uGlow * 1.7 * on;
  if (m > 4.5) col += uGlow * (0.06 + 2.4 * on) * (0.9 + 0.1 * sin(gT * 6.0));
  // Light thrown by whatever glows at the end.
  vec3 lv = GLOW_POS - p;
  float ld = length(lv);
  lv /= ld;
  float gl = GLOW_LIGHT * on / (1.0 + 10.0 * ld * ld);
  col += uGlow * gl * (0.25 * max(dot(n, lv), 0.0) + 1.2 * pow(max(dot(r, lv), 0.0), 24.0)) * ao;
  return col;
}

float softShadow(vec3 ro, vec3 rd) {
  float res = 1.0, t = 0.03;
  for (int i = 0; i < 18; i++) {
    float h = map(ro + rd * t).x;
    res = min(res, 9.0 * h / t);
    t += clamp(h, 0.04, 0.3);
    if (res < 0.01 || t > 2.6) break;
  }
  return clamp(res, 0.0, 1.0);
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
vec3 toDisplay(vec3 c) { return pow(aces(c), vec3(1.0 / 2.2)); }

// The floor is the page itself, with the object's shadow and (on dark pages)
// a faint reflection.
vec3 floorShade(vec3 fp, vec3 rd, vec3 col) {
  col += uBgGlow * 2.2 * exp(-dot(fp.xz, fp.xz) * 0.45);
  if (dot(fp.xz, fp.xz) > 7.0) return col;
  float d = map(fp + vec3(0.0, 0.015, 0.0)).x;
  float occ = 1.0 - smoothstep(0.0, 0.55, d);
  float sh = uQuality > 0.5 ? softShadow(fp + vec3(0.0, 0.01, 0.0), KEY_DIR) : 1.0;
  col = mix(col, uFloorShade, max(occ * occ * 0.9, (1.0 - sh) * 0.5));
  if (uFloorRefl > 0.0 && uQuality > 0.5) {
    vec3 rr = vec3(rd.x, -rd.y, rd.z);
    vec2 b = sphIntersect(fp, rr, BOUND_C, BOUND_R);
    if (b.y > 0.0) {
      vec2 h = march(fp, rr, max(b.x, 0.004), b.y, 48);
      if (h.y > 0.0) col = mix(col, toDisplay(shade(fp + rr * h.x, rr, h.y, false)), uFloorRefl * exp(-h.x * 1.2));
    }
  }
  return col;
}

void main() {
  gEmblem = uA.x; gRise = uA.y; gSwirl = uA.z; gMerge = uA.w;
  gSpikes = uB.x; gGather = uB.y; gBuild = uB.z; gFinish = uB.w; gProg = uProg;
  gT = uTime;
  float g = ease(gGather);
  float appear = max(ease(min(gSpikes * 2.0, 1.0)), g);
  gCoreScale = appear * (1.0 - 0.7 * ease(gBuild)) * (1.0 - smoothstep(0.8, 1.0, gBuild));
  gCore = vec3(0.0, mix(0.0, 0.62, g), 0.0);

  // The frame is square; the page places it beside or below the headline.
  vec2 uv = (2.0 * gl_FragCoord.xy - uRes) / uRes.y;
  vec2 lens = uv + uFrame.xy;

  vec3 ta = vec3(0.0, TARGET_Y, 0.0);
  float yaw = mix(YAW0, YAW1, gProg) + 0.05 * sin(gT * 0.21);
  float pitch = mix(0.34, 0.2, gProg);
  float dist = CAM_DIST * uFrame.z;
  vec3 ro = ta + dist * vec3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch));
  vec3 ww = normalize(ta - ro);
  vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
  vec3 vv = cross(uu, ww);
  vec3 rd = normalize(lens.x * uu + lens.y * vv + 2.4 * ww);

  vec3 col = uBg + uBgGlow * exp(-dot(lens - vec2(0.0, -0.05), lens - vec2(0.0, -0.05)) * 1.3);
  float tFloor = rd.y < 0.0 ? -ro.y / rd.y : 1e9;
  bool hit = false;
  vec2 b = sphIntersect(ro, rd, BOUND_C, BOUND_R);
  if (b.y > 0.0) {
    vec2 h = march(ro, rd, max(b.x, 0.0), min(b.y, tFloor), uQuality > 0.5 ? 200 : 80);
    if (h.y > 0.0) {
      col = toDisplay(shade(ro + rd * h.x, rd, h.y, true));
      hit = true;
    }
  }
  if (!hit && tFloor < 40.0) col = floorShade(ro + rd * tFloor, rd, col);

  // A soft halo around whatever glows at the end.
  float on = ease(gFinish) * HALO;
  if (on > 0.0) {
    vec3 c = GLOW_POS - ro;
    float along = max(dot(c, rd), 0.0);
    float closest = length(c - rd * along);
    col += pow(aces(uGlow * 0.6), vec3(1.0 / 2.2)) * on * 0.22 * exp(-closest * closest * 9.0);
  }

  // Towards its edges the frame melts into the plain page colour, so it has
  // no visible border wherever the page puts it.
  float inside = 1.0 - smoothstep(0.72, 1.0, length(uv));
  col = mix(uBg, col, inside);
  col += (hash12(gl_FragCoord.xy) - 0.5) / 255.0 * 1.5 * inside;
  outColor = vec4(col, 1.0);
}
`;

/** The fragment shader for one site's scene (see the list at the top). */
export function fragmentShader(scene: number) {
  return `#version 300 es\n#define SCENE ${scene}\n${COMMON}\n${SCENES[scene]}\n${RENDER}`;
}
