export const FPS = 60;
export const DURATION = 120.883;
export const TOTAL = Math.ceil(DURATION * FPS);

export type Shot = {
  t0: number; t1: number;
  from: [number, number, number]; to: [number, number, number];
  look: [number, number, number];
  fov: number; light: "day" | "porch";
};

const S = (t0: number, t1: number, from: [number, number, number], look: [number, number, number], fov: number, light: "day" | "porch" = "day", to = from): Shot => ({ t0, t1, from, to, look, fov, light });

export const SHOTS: Shot[] = [
  S(0, 5.2, [0, 2.4, 17], [0, 2.2, -6], 38),
  S(5.2, 21.4, [-7, 2.0, 14], [1, 1.8, -5], 40),
  S(21.4, 26.7, [1.5, 1.9, 6.5], [4.2, 1.25, 0], 34, "porch"),
  S(26.7, 36.8, [0.8, 1.7, 5.6], [4.4, 1.3, 0.4], 30, "porch"),
  S(36.8, 44.3, [5.6, 1.55, 5.2], [3.2, 1.35, 0.2], 30, "porch"),
  S(44.3, 58.8, [0.5, 1.8, 4.4], [4.1, 1.4, 0.1], 32, "porch"),
  S(58.8, 65.2, [-4, 1.4, 9], [2.2, 9, -30], 34),
  S(65.2, 79.6, [2.6, 1.7, 4.6], [4.6, 1.3, 0], 32, "porch"),
  S(79.6, 87.2, [5.2, 1.6, 3.6], [4.0, 1.2, -0.4], 34, "porch"),
  S(87.2, 96.1, [7.2, 2.6, 9.5], [3.0, 2.2, -4], 38),
  S(96.1, 111.2, [0.2, 1.9, 5.0], [4.3, 1.35, 0.2], 31, "porch"),
  S(111.2, 115.7, [-2, 3.0, 14], [2, 3.0, -10], 40),
  S(115.7, 120.883, [0, 2.6, 18], [0, 2.2, -6], 36),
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
  const dx = s.look[0] - pos[0], dy = s.look[1] - pos[1], dz = s.look[2] - pos[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  pos[0] += (dx / len) * 0.32 * u;
  pos[1] += (dy / len) * 0.32 * u;
  pos[2] += (dz / len) * 0.32 * u;
  return { pos, look: [s.look[0], s.look[1] + drift, s.look[2]], fov: s.fov - 1.1 * u };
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
