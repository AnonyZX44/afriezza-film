import * as THREE from "three";
import { Pen, bodyFront, townsfolk, KID, Expr, Outfit } from "./toon";
import { cardShade } from "./cardshade";
import { NOINK } from "./ink";

type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; key: string };

export class Cards {
  private map = new Map<string, Entry>();

  texture(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const full = `${w}x${h}|${key}`;
    const hit = this.map.get(full);
    if (hit) return hit.tex;
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const g = cv.getContext("2d")!;
    g.setTransform(k, 0, 0, k, 0, 0);
    draw(new Pen(g));
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    this.map.set(full, { cv, tex, key: full });
    return tex;
  }
}

const CAP_W = 600, CAP_H = 1000;

export const makeChar = (cards: Cards, key: string, draw: (p: Pen) => void, height: number) => {
  const tex = cards.texture(key, 1200, 2000, 2, draw);
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  const mat = cardShade(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide }));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.set(height * (CAP_W / CAP_H), height, 1);
  mesh.rotation.order = "YXZ";
  mesh.renderOrder = 1;
  mesh.layers.set(NOINK);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  return mesh;
};

export const makeFx = (cards: Cards, key: string, w: number, h: number, k: number, draw: (p: Pen) => void, opts: { soft?: boolean; additive?: boolean } = {}) => {
  const tex = cards.texture(key, w, h, k, draw);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: !!opts.soft,
    alphaTest: opts.soft ? 0 : 0.5,
    side: THREE.DoubleSide,
    depthWrite: !opts.soft,
    blending: opts.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.layers.set(NOINK);
  return mesh;
};

export const OUTFITS = {
  rian: { ...KID, jacket: "#e8853c", hat: "hair", hair: "#241a12", pants: "#3e5f8a", detail: "freckles" as const, build: "kid" as const },
  nenek: { ...townsfolk(2), jacket: "#6f5aa0", dress: "#b8543f", hat: "hijab", hijab: "#7b3f5e", hair: "#e9e4dc", skin: "#e9c39c", detail: "wrinkle" as const, build: "stout" as const },
  warga: { ...townsfolk(0), detail: "mole" as const },
};

export const lightAngle = (sun: THREE.Vector3, right: THREE.Vector3, mirror = false) => {
  const sx = sun.dot(right) * (mirror ? -1 : 1), sy = -sun.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

export const drawPerson = (p: Pen, outfit: Outfit, o: { expr?: Expr; mode?: "stand" | "sit" | "stroll"; look?: number; blink?: number; seed?: number; light?: number }) =>
  bodyFront(p, outfit, {
    expr: o.expr ?? "neutral",
    mode: o.mode ?? "stand",
    look: o.look ?? 0,
    blink: o.blink ?? false,
    seed: o.seed ?? 2,
    light: o.light ?? 0.9,
  });
