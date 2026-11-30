export const FPS = 60;
export const DURATION = 120.883;
export const TOTAL = Math.ceil(DURATION * FPS);

export type Shot = {
  t0: number; t1: number;
  from: [number, number, number]; to: [number, number, number];
  look: [number, number, number];
  fov: number; light: "day" | "porch";
};

const S = (t0: number, t1: number, from: [number, number, number], to: [number, number, number], look: [number, number, number], fov: number, light: "day" | "porch" = "day"): Shot => ({ t0, t1, from, to, look, fov, light });

export const SHOTS: Shot[] = [
  S(0, 5.2, [0, 3.4, 27], [0, 3.2, 25], [0, 3.0, -6], 54),
  S(5.2, 21.4, [-12, 2.9, 18], [-3, 2.6, 14], [2.5, 2.4, -4], 52),
  S(21.4, 26.7, [3.0, 1.92, 4.4], [3.1, 1.9, 4.2], [5.95, 1.33, -2.1], 34, "porch"),
  S(26.7, 36.8, [4.0, 1.8, 3.6], [4.2, 1.78, 3.3], [5.95, 1.35, -2.2], 36, "porch"),
  S(36.8, 44.3, [6.9, 1.78, 3.0], [6.7, 1.76, 2.7], [4.95, 1.32, -2.1], 36, "porch"),
  S(44.3, 58.8, [3.2, 1.96, 4.5], [3.4, 1.93, 4.2], [5.95, 1.4, -2.2], 36, "porch"),
  S(58.8, 65.2, [2.0, 2.0, 11], [2.3, 2.0, 10], [2.0, 11.5, -30], 48),
  S(65.2, 79.6, [3.4, 1.95, 4.6], [3.6, 1.92, 4.3], [5.95, 1.4, -2.2], 35, "porch"),
  S(79.6, 87.2, [4.6, 1.62, 3.2], [4.8, 1.6, 2.9], [5.45, 1.28, -2.15], 34, "porch"),
  S(87.2, 96.1, [9, 3.4, 16], [8, 3.2, 14], [2.0, 2.6, -4], 55),
  S(96.1, 111.2, [4.1, 1.94, 4.05], [4.2, 1.92, 3.85], [5.95, 1.38, -2.25], 34, "porch"),
  S(111.2, 115.7, [0, 3.6, 20], [0, 3.5, 19], [1.5, 10.5, -30], 57),
  S(115.7, 120.883, [0, 3.5, 28], [0, 3.4, 26], [0, 3.1, -6], 55),
];

export const FLASHES = [26.703, 58.4, 81.444, 104.6, 110.4];
export const THUNDERS = [32.3, 36.8, 61.5, 87.3, 93.9, 105.4, 111.2, 116.0];

export const shotAt = (t: number): Shot => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (t >= SHOTS[i].t0) return SHOTS[i];
  return SHOTS[0];
};

export const shotIndexAt = (t: number) => {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (t >= SHOTS[i].t0) return i;
  return 0;
};

export const ease = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };

export type CamPose = { pos: [number, number, number]; look: [number, number, number]; fov: number };

export const camAt = (t: number, frames: number): CamPose => {
  const s = shotAt(t);
  const u = ease((t - s.t0) / Math.max(0.001, s.t1 - s.t0));
  const lerp = (a: number[], b: number[]) => a.map((v, i) => v + (b[i] - v) * u) as [number, number, number];
  const drift = Math.sin(t * 0.6) * 0.03;
  const pos = lerp(s.from, s.to);
  return { pos, look: [s.look[0], s.look[1] + drift, s.look[2]], fov: s.fov - 0.9 * u };
};

export const flashAmount = (t: number) => {
  let k = 0;
  for (const f of FLASHES) {
    const d = Math.abs(t - f);
    if (d < 0.16) k = Math.max(k, 1 - d / 0.16);
  }
  const bolt = FLASHES.some((f) => t >= f && t < f + 0.34) ? 1 : 0;
  return { flash: k, bolt };
};

export const lightAt = (t: number) => (shotAt(t).light === "porch" ? "golden" : "day") as "day" | "golden";
