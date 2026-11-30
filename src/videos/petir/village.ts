import * as THREE from "three";
import { Cards, makeChar, makeFx, drawPerson, OUTFITS } from "./sprites";
import { Pen } from "./toon";
import { twoTone } from "./shade";
import { grassHD, wetDirt, stoneHD, planks, pebbles, roof as roofTex, rep } from "./paint";
import { flashAmount } from "./story";

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, key = "") => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.name = key;
  return t;
};

const skyCanvas = () => canvasTex(1024, 768, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 768);
  gr.addColorStop(0, "#0e1730");
  gr.addColorStop(0.3, "#1b2a49");
  gr.addColorStop(0.55, "#33486c");
  gr.addColorStop(0.78, "#5c6f8c");
  gr.addColorStop(1, "#8f938f");
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 768);
  const puff = (x: number, y: number, r: number, a: number, tone: string) => {
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, `rgba(${tone},${a})`);
    rg.addColorStop(0.55, `rgba(${tone},${a * 0.55})`);
    rg.addColorStop(1, `rgba(${tone},0)`);
    g.fillStyle = rg;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  for (let i = 0; i < 46; i++) {
    const x = (i * 233) % 1150 - 60, y = 90 + ((i * 137) % 330);
    const r = 90 + ((i * 71) % 150);
    const dark = i % 3 !== 0;
    puff(x, y, r, dark ? 0.3 : 0.16, dark ? "26,34,56" : "96,108,132");
  }
  for (let i = 0; i < 26; i++) {
    const x = (i * 151) % 1100 - 40, y = 330 + ((i * 89) % 220);
    puff(x, y, 120 + ((i * 53) % 120), 0.26, "116,124,138");
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(210,224,255,${0.03 + ((i * 37) % 10) / 700})`;
    g.fillRect((i * 811) % 1024, (i * 577) % 620, 1.2, 1.2);
  }
}, "sky");

const hillCanvas = () => canvasTex(1024, 256, (g) => {
  g.fillStyle = "#26344a";
  g.beginPath();
  g.moveTo(0, 256);
  for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 118 + Math.sin(x * 0.006) * 44 + Math.sin(x * 0.017 + 2) * 20);
  g.lineTo(1024, 256);
  g.closePath();
  g.fill();
  g.fillStyle = "#1c2738";
  g.beginPath();
  g.moveTo(0, 256);
  for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 172 + Math.sin(x * 0.004 + 1) * 30 + Math.sin(x * 0.011) * 14);
  g.lineTo(1024, 256);
  g.closePath();
  g.fill();
}, "hills");

const boltCanvas = () => canvasTex(256, 1600, (g) => {
  const seg = 14;
  const pts: [number, number][] = [[128, 0]];
  for (let i = 1; i <= seg; i++) pts.push([128 + Math.sin(i * 2.7) * 44 + (i % 2 ? 26 : -18), (1600 / seg) * i]);
  g.lineJoin = "round";
  for (const [w, col] of [[46, "rgba(190,220,255,0.16)"], [22, "rgba(220,238,255,0.4)"], [9, "#f2f8ff"]] as [number, string][]) {
    g.strokeStyle = col; g.lineWidth = w;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts) g.lineTo(p[0], p[1]);
    g.stroke();
  }
  g.strokeStyle = "rgba(230,242,255,0.5)"; g.lineWidth = 5;
  const br: [number, number][] = [[128, 520], [70, 700], [96, 900]];
  g.beginPath(); g.moveTo(br[0][0], br[0][1]); for (const p of br) g.lineTo(p[0], p[1]); g.stroke();
}, "bolt");

const palmCanvas = (seed: number) => canvasTex(360, 720, (g) => {
  const s = seed * 0.7;
  g.strokeStyle = "#3b2f27";
  g.lineWidth = 22;
  g.beginPath();
  g.moveTo(180, 720);
  g.quadraticCurveTo(150 + Math.sin(s) * 26, 420, 176, 250);
  g.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.92 + (i / 6) * Math.PI * 0.86 + Math.sin(s + i) * 0.08;
    const len = 150 + ((i * 37) % 60);
    g.strokeStyle = i % 2 ? "#2f5a3c" : "#3f7148";
    g.lineWidth = 15;
    g.beginPath();
    g.moveTo(176, 250);
    g.quadraticCurveTo(176 + Math.cos(a) * len * 0.7, 250 + Math.sin(a) * len * 0.4 - 26, 176 + Math.cos(a) * len, 250 + Math.sin(a) * len * 0.6);
    g.stroke();
  }
  g.fillStyle = "#2c4a34";
  g.beginPath(); g.arc(176, 250, 16, 0, Math.PI * 2); g.fill();
}, "palm" + seed);

export class Village {
  root = new THREE.Group();
  target = new THREE.Vector3(5.9, 1.3, -2.4);
  private cards = new Cards();
  private sun = new THREE.DirectionalLight(0xcfd8f2, 1.4);
  private hemi = new THREE.HemisphereLight(0x8b9cc4, 0x3a3a3c, 0.62);
  private lamp = new THREE.PointLight(0xffb066, 0, 15, 2);
  private rain: THREE.LineSegments;
  private rainBase: Float32Array;
  private bolt: THREE.Mesh;
  private rian: THREE.Mesh | null = null;
  private nenek: THREE.Mesh | null = null;
  private warga: THREE.Mesh | null = null;
  private palms: THREE.Mesh[] = [];
  private splashes: THREE.Mesh[] = [];
  private sRian: THREE.Mesh | null = null;
  private sNenek: THREE.Mesh | null = null;
  private sWarga: THREE.Mesh | null = null;
  private skyMat: THREE.MeshBasicMaterial;
  private lastKey = "";
  private t = 0;

  constructor() {
    this.root.add(new THREE.AmbientLight(0x7f8fb0, 0.22));
    this.sun.position.set(-14, 22, 12);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -40; this.sun.shadow.camera.right = 40;
    this.sun.shadow.camera.top = 40; this.sun.shadow.camera.bottom = -40;
    this.sun.shadow.bias = -0.0004;
    this.root.add(this.sun, this.sun.target, this.hemi, this.lamp);

    const grassMap = grassHD();
    rep(grassMap, 30, 30);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240),
      twoTone(new THREE.MeshLambertMaterial({ map: grassMap, color: 0xa2ab8a })),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.root.add(ground);

    const pebbleMap = pebbles();
    const grit = new THREE.Mesh(new THREE.PlaneGeometry(70, 46), twoTone(new THREE.MeshLambertMaterial({ map: pebbleMap, transparent: true, color: 0xbdb8a6, depthWrite: false })));
    grit.rotation.x = -Math.PI / 2;
    grit.position.set(2, 0.012, 2);
    this.root.add(grit);

    const roadMap = rep(wetDirt(), 2, 40);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 160), twoTone(new THREE.MeshLambertMaterial({ map: roadMap, color: 0xb3aa98 })));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.02, 0);
    road.receiveShadow = true;
    this.root.add(road);

    const curbMat = twoTone(new THREE.MeshLambertMaterial({ map: stoneHD("curb", ["#9a9384", "#8b8477", "#a49c8c"], "#6d675c"), color: 0xb5ad9c }));
    for (const cx of [-4.5, 4.5]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 160), curbMat);
      curb.position.set(cx, 0.09, 0);
      curb.receiveShadow = true;
      this.root.add(curb);
    }

    const puddleMat = new THREE.MeshBasicMaterial({ color: 0x62789b, transparent: true, opacity: 0.38 });
    for (const [px, pz, pw, ph] of [[-2.5, 3, 1.6, 0.5], [3.2, -1, 1.1, 0.4], [-1, -6, 1.4, 0.45], [5.5, 5, 1.8, 0.55]] as [number, number, number, number][]) {
      const pud = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), puddleMat);
      pud.rotation.x = -Math.PI / 2;
      pud.position.set(px, 0.03, pz);
      this.root.add(pud);
    }

    const wallMap = rep(planks(), 4, 3);
    const rRoof = rep(roofTex("#7a3f34"), 3, 2);
    const rRoof2 = rep(roofTex("#8a5a3a"), 4, 2);
    const woodDark = twoTone(new THREE.MeshLambertMaterial({ color: 0x4a3428 }));
    const woodMid = twoTone(new THREE.MeshLambertMaterial({ color: 0x6b4a34 }));
    const stoneBase = twoTone(new THREE.MeshLambertMaterial({ map: stoneHD("base", ["#8f8678", "#7f766a", "#9a9184"], "#5f5a52"), color: 0xb0a898 }));
    const winMat = new THREE.MeshBasicMaterial({ color: 0xffc98a });
    const winMat2 = new THREE.MeshBasicMaterial({ color: 0xffb46a });

    const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      mesh.position.set(x, y, z);
      mesh.castShadow = true; mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    const windowUnit = (parent: THREE.Object3D, x: number, y: number, z: number, w = 1.0, h = 1.1, lit = 0) => {
      box(w + 0.18, h + 0.18, 0.08, woodDark, x, y, z - 0.02, parent);
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit ? winMat : winMat2);
      glass.position.set(x, y, z + 0.03);
      parent.add(glass);
      box(0.06, h, 0.03, woodDark, x, y, z + 0.05, parent);
      box(w, 0.06, 0.03, woodDark, x, y, z + 0.05, parent);
      box(w + 0.3, 0.08, 0.18, woodMid, x, y - h / 2 - 0.11, z + 0.04, parent);
      for (const s of [-1, 1]) {
        const sh = box(w * 0.42, h * 0.96, 0.05, woodMid, x + s * (w * 0.5 + w * 0.24 + 0.06), y, z - 0.05, parent);
        sh.rotation.y = s * 0.18;
      }
    };

    const house = (x: number, z: number, w: number, d: number, h: number, tone: number, roofCol: number) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), twoTone(new THREE.MeshLambertMaterial({ map: wallMap, color: tone })));
      body.position.y = h / 2;
      body.castShadow = true; body.receiveShadow = true;
      g.add(body);
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.6, d + 0.16), stoneBase);
      plinth.position.y = 0.3;
      plinth.receiveShadow = true; plinth.castShadow = true;
      g.add(plinth);
      const ang = 0.44;
      const slope = (h * 0.52) / Math.cos(ang);
      for (const side of [-1, 1]) {
        const r = new THREE.Mesh(new THREE.BoxGeometry(w + 1.0, 0.16, slope), twoTone(new THREE.MeshLambertMaterial({ map: rRoof, color: roofCol })));
        r.position.set(0, h + Math.sin(ang) * slope * 0.5, side * Math.cos(ang) * slope * 0.5);
        r.rotation.x = side * ang;
        r.castShadow = true; r.receiveShadow = true;
        g.add(r);
        const eave = new THREE.Mesh(new THREE.BoxGeometry(w + 1.1, 0.08, 0.14), woodDark);
        eave.position.set(0, h + 0.05, side * (d / 2 + 0.5));
        g.add(eave);
      }
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(w + 1.05, 0.16, 0.24), woodDark);
      ridge.position.y = h + Math.sin(ang) * slope + 0.02;
      g.add(ridge);
      const chim = box(0.5, 1.5, 0.5, stoneBase, w * 0.28, h + 1.1, -d * 0.18, g);
      chim.castShadow = true;
      box(0.62, 0.12, 0.62, woodDark, w * 0.28, h + 1.88, -d * 0.18, g);

      windowUnit(g, -w * 0.26, h * 0.58, d / 2 + 0.02, 1.0, 1.15, 1);
      windowUnit(g, w * 0.26, h * 0.58, d / 2 + 0.02, 1.0, 1.15, 0);
      const sillY = h * 0.58 - 0.74;
      box(1.3, 0.12, 0.34, woodMid, -w * 0.26, sillY, d / 2 + 0.12, g);
      box(1.02, 0.2, 0.2, twoTone(new THREE.MeshLambertMaterial({ color: 0x7a5238 })), -w * 0.26, sillY + 0.14, d / 2 + 0.2, g);
      for (let fi = 0; fi < 5; fi++) {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), new THREE.MeshBasicMaterial({ color: [0xd9534f, 0xe8a33d, 0xd9534f, 0xcf6b8e, 0xe8a33d][fi] }));
        fl.position.set(-w * 0.26 - 0.4 + fi * 0.2, sillY + 0.28, d / 2 + 0.2);
        g.add(fl);
      }
      box(1.24, 2.12, 0.1, woodMid, 0, 1.62, d / 2 + 0.05, g);
      box(1.05, 1.9, 0.08, woodDark, 0, 0.95 + 0.6, d / 2 + 0.09, g);
      const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8), twoTone(new THREE.MeshLambertMaterial({ color: 0x5a3b2a })));
      door.position.set(0, 1.55, d / 2 + 0.14);
      g.add(door);
      for (const [py, ph] of [[2.02, 0.62], [1.24, 0.7]] as [number, number][]) {
        const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.64, ph), twoTone(new THREE.MeshLambertMaterial({ color: 0x4a3022 })));
        panel.position.set(0, py, d / 2 + 0.15);
        g.add(panel);
        const trim = new THREE.Mesh(new THREE.PlaneGeometry(0.72, ph + 0.08), twoTone(new THREE.MeshLambertMaterial({ color: 0x6a4834 })));
        trim.position.set(0, py, d / 2 + 0.149);
        g.add(trim);
        panel.renderOrder = 1;
      }
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshBasicMaterial({ color: 0xd8b46a }));
      knob.position.set(0.31, 1.5, d / 2 + 0.17);
      g.add(knob);
      box(1.5, 0.18, 0.5, stoneBase, 0, 0.66, d / 2 + 0.28, g);
      box(1.5, 0.18, 0.5, stoneBase, 0, 0.48, d / 2 + 0.5, g);
      g.position.set(x, 0, z);
      this.root.add(g);
      return g;
    };

    house(-13, -9, 8.0, 5.8, 3.3, 0xd8c8b2, 0xbf8a72);
    house(-4, -10, 8.6, 6.2, 3.7, 0xcdb8a0, 0xb47a62);
    house(6.6, -9.2, 8.4, 5.8, 3.4, 0xd3b7a6, 0xc88a6a);
    house(16.5, -10.5, 9.0, 6.2, 3.8, 0xc7b9a8, 0xa9705c);
    house(-22.5, -11, 7.4, 5.4, 3.2, 0xc9b2a0, 0xbb8368);
    house(25.5, -12, 8.2, 5.6, 3.5, 0xd0bfae, 0xb97f66);

    const fence = new THREE.Group();
    for (let fx = -20; fx <= 22; fx += 2.2) {
      box(0.1, 1.0, 0.1, woodMid, fx, 0.5, 9.4, fence);
      box(0.08, 0.12, 2.2, woodMid, fx, 0.72, 8.5, fence);
      box(0.08, 0.12, 2.2, woodMid, fx, 0.38, 8.5, fence);
    }
    this.root.add(fence);

    const porch = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.32, 3.6), twoTone(new THREE.MeshLambertMaterial({ map: rep(planks(), 6, 2), color: 0xb08a62 })));
    deck.position.set(6.5, 0.16, -2.6);
    deck.receiveShadow = true; deck.castShadow = true;
    porch.add(deck);
    for (const px of [3.2, 9.8]) for (const pz of [-1.0, -4.2]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 0.18), woodMid);
      post.position.set(px, 1.4, pz);
      post.castShadow = true;
      porch.add(post);
    }
    for (const px of [3.2, 9.8]) {
      box(0.1, 0.1, 3.2, woodMid, px, 2.0, -2.6, porch);
      box(0.08, 0.08, 3.2, woodMid, px, 1.0, -2.6, porch);
    }
    const roofP = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.16, 4.1), twoTone(new THREE.MeshLambertMaterial({ map: rRoof2, color: 0xb07a5e })));
    roofP.position.set(6.5, 2.85, -2.6);
    roofP.rotation.x = -0.13;
    roofP.castShadow = true;
    porch.add(roofP);
    box(7.4, 0.12, 0.2, woodDark, 6.5, 2.66, -0.62, porch);
    this.root.add(porch);

    this.lamp.position.set(6.5, 2.24, -1.6);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 5), new THREE.MeshBasicMaterial({ color: 0x2a2118 }));
    cord.position.set(6.5, 2.72, -1.6);
    this.root.add(cord);
    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.3, 0.24, 14, 1, true),
      new THREE.MeshLambertMaterial({ color: 0xf2d3a2, emissive: 0xd89a52, emissiveIntensity: 0.55, side: THREE.DoubleSide }),
    );
    lampShade.position.set(6.5, 2.32, -1.6);
    this.root.add(lampShade);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.018, 6, 20), new THREE.MeshLambertMaterial({ color: 0x6b4a34 }));
    rim.position.set(6.5, 2.2, -1.6);
    rim.rotation.x = Math.PI / 2;
    this.root.add(rim);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfff0cc }));
    bulb.position.set(6.5, 2.19, -1.6);
    this.root.add(bulb);

    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.34, 12, 1, true), twoTone(new THREE.MeshLambertMaterial({ color: 0x6f7f88, side: THREE.DoubleSide })));
    bucket.position.set(3.35, 0.5, -1.1);
    this.root.add(bucket);
    const bucketBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 12), twoTone(new THREE.MeshLambertMaterial({ color: 0x5d6b73 })));
    bucketBase.position.set(3.35, 0.34, -1.1);
    this.root.add(bucketBase);
    const broom = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 6), twoTone(new THREE.MeshLambertMaterial({ color: 0x7a5a3a })));
    broom.position.set(9.7, 1.05, -4.05);
    broom.rotation.z = 0.16;
    this.root.add(broom);
    const bristles = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.36, 7), twoTone(new THREE.MeshLambertMaterial({ color: 0x9a8455 })));
    bristles.position.set(9.58, 0.5, -4.05);
    bristles.rotation.z = 0.16;
    this.root.add(bristles);
    const stoolSeat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.42), twoTone(new THREE.MeshLambertMaterial({ color: 0x8a6440 })));
    stoolSeat.position.set(8.7, 0.72, -2.4);
    this.root.add(stoolSeat);
    for (const [sx, sz] of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]] as [number, number][]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 0.05), twoTone(new THREE.MeshLambertMaterial({ color: 0x6d4c30 })));
      leg.position.set(8.7 + sx, 0.51, -2.4 + sz);
      this.root.add(leg);
    }
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.5, 10), twoTone(new THREE.MeshLambertMaterial({ color: 0x9a5f43 })));
    pot.position.set(4.0, 0.58, -1.5);
    this.root.add(pot);
    for (const [lx, ly, lz, s2] of [[0.0, 1.06, 0.0, 0.34], [-0.26, 0.96, 0.12, 0.24], [0.24, 0.98, -0.1, 0.22], [0.06, 0.9, 0.26, 0.18]] as [number, number, number, number][]) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(s2, 7, 5), twoTone(new THREE.MeshLambertMaterial({ color: lx > 0 ? 0x3c6f42 : 0x477f4a })));
      leaf.scale.set(1.15, 0.62, 1.0);
      leaf.position.set(4.0 + lx, ly, -1.5 + lz);
      this.root.add(leaf);
    }

    for (const [x, z, s] of [[-17, 3, 1], [-9.5, 6.5, 0.85], [19, 2.5, 0.95], [12, 7, 0.8], [-25, 5, 0.8], [28, 4, 0.9], [-13.5, 11.5, 1.1], [15.5, 12.5, 1.05], [-30, 10, 1.0], [33, 9.5, 0.95]] as [number, number, number][]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.8), new THREE.MeshBasicMaterial({ map: palmCanvas(x), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }));
      m.position.set(x, 3.4 * s, z);
      m.scale.setScalar(s);
      m.layers.set(2);
      this.root.add(m);
      this.palms.push(m);
    }

    const bushMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x3d6b45 }));
    const bushGeo = new THREE.SphereGeometry(1, 8, 6);
    for (let i = 0; i < 26; i++) {
      const bx = -24 + i * 2.05 + ((i * 13) % 7) / 7;
      const bz = 10.6 + ((i * 29) % 5) / 6;
      const bush = new THREE.Mesh(bushGeo, bushMat);
      bush.position.set(bx, 0.32 + ((i * 7) % 4) / 20, bz);
      bush.scale.set(0.7 + ((i * 11) % 6) / 10, 0.55 + ((i * 5) % 5) / 12, 0.6);
      bush.castShadow = true; bush.receiveShadow = true;
      this.root.add(bush);
    }

    const sky = new THREE.Mesh(new THREE.PlaneGeometry(360, 170), new THREE.MeshBasicMaterial({ map: skyCanvas(), depthWrite: false, fog: false }));
    sky.position.set(0, 38, -88);
    sky.layers.set(2);
    this.skyMat = sky.material as THREE.MeshBasicMaterial;
    this.root.add(sky);

    const hills = new THREE.Mesh(new THREE.PlaneGeometry(280, 52), new THREE.MeshBasicMaterial({ map: hillCanvas(), transparent: true, depthWrite: false }));
    hills.position.set(0, 11, -78);
    hills.layers.set(2);
    this.root.add(hills);

    const boltTex = boltCanvas();
    this.bolt = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 28), new THREE.MeshBasicMaterial({ map: boltTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    this.bolt.position.set(-2.0, 16, -40);
    this.bolt.visible = false;
    this.bolt.layers.set(2);
    this.root.add(this.bolt);

    const splashGeo = new THREE.RingGeometry(0.06, 0.1, 12);
    for (let i = 0; i < 46; i++) {
      const m = new THREE.Mesh(splashGeo, new THREE.MeshBasicMaterial({ color: 0xbcd2e8, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2;
      m.position.set((Math.random() - 0.5) * 7.2, 0.04, (Math.random() - 0.5) * 18 + 4);
      m.layers.set(2);
      this.root.add(m);
      this.splashes.push(m);
    }

    const shadowTex = canvasTex(256, 256, (g) => {
      const rg = g.createRadialGradient(128, 128, 4, 128, 128, 124);
      rg.addColorStop(0, "rgba(0,0,0,0.62)");
      rg.addColorStop(0.5, "rgba(0,0,0,0.34)");
      rg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = rg;
      g.fillRect(0, 0, 256, 256);
    }, "shadow");
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    const mkShadow = (x: number, z: number, w: number, h: number) => {
      const m = new THREE.Mesh(shadowGeo, shadowMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.327, z + 0.06);
      m.scale.set(w, h, 1);
      m.layers.set(2);
      this.root.add(m);
      return m;
    };
    this.sRian = mkShadow(5.05, -1.85, 0.62, 0.4);
    this.sNenek = mkShadow(6.65, -2.05, 0.9, 0.52);
    this.sWarga = mkShadow(-10, 3.2, 0.85, 0.5);

    const N = 900;
    this.rainBase = new Float32Array(N * 6);
    const pos = new Float32Array(N * 6);
    for (let i = 0; i < N; i++) {
      const x = (Math.random() - 0.5) * 80, y = Math.random() * 36, z = (Math.random() - 0.5) * 80;
      this.rainBase[i * 6] = x; this.rainBase[i * 6 + 1] = y; this.rainBase[i * 6 + 2] = z;
      this.rainBase[i * 6 + 3] = x - 0.05; this.rainBase[i * 6 + 4] = y - 0.45; this.rainBase[i * 6 + 5] = z;
      pos[i * 6] = x; pos[i * 6 + 1] = y; pos[i * 6 + 2] = z;
      pos[i * 6 + 3] = x - 0.05; pos[i * 6 + 4] = y - 0.45; pos[i * 6 + 5] = z;
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.rain = new THREE.LineSegments(pg, new THREE.LineBasicMaterial({ color: 0xbfd4ea, transparent: true, opacity: 0.52, depthWrite: false }));
    this.rain.layers.set(2);
    this.root.add(this.rain);
  }

  private exprAt(t: number) {
    let rian = "grin", nenek = "smile_closed";
    if (t >= 26.6 && t < 36.8) rian = "shock";
    if (t >= 36.8 && t < 79.6) rian = "grin";
    if (t >= 79.6 && t < 81.44) rian = "nervous";
    if (t >= 81.44 && t < 96) rian = "shock";
    if (t >= 96) rian = "grin";
    if (t >= 111.2) rian = "relief_open";
    if (t >= 44.3 && t < 65.2) nenek = "smile_closed";
    if (t >= 65.2 && t < 96) nenek = "grin";
    if (t >= 96) nenek = "smile_closed";
    if (t >= 111.2) nenek = "relief_open";
    return { rian, nenek };
  }

  private hop(t: number, at: number, amp: number) {
    const d = t - at;
    if (d < 0 || d > 0.9) return 0;
    return Math.sin((d / 0.9) * Math.PI * 2) * amp * Math.exp(-d * 3);
  }

  private blink(t: number, seed: number) {
    const cycle = 2.4 + (seed % 3) * 0.4;
    return (t + seed * 0.37) % cycle < 0.14;
  }

  private ensureChars(t: number) {
    const e = this.exprAt(t);
    const rb = this.blink(t, 1), nb = this.blink(t, 5);
    const key = `${e.rian}|${e.nenek}|${rb}|${nb}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    const mk = (outfit: any, expr: any, blink: boolean, seed: number) => (p: Pen) => drawPerson(p, outfit, { expr, blink, seed, light: 0.9 });
    const texOf = (name: string, outfit: any, expr: any, blink: boolean, seed: number) => this.cards.texture(name + "|" + key, 1200, 2000, 2, mk(outfit, expr, blink, seed));
    const apply = (mesh: THREE.Mesh | null, tex: THREE.Texture) => { if (!mesh) return; const m = mesh.material as THREE.MeshLambertMaterial; m.map = tex; m.needsUpdate = true; };
    if (!this.rian) { this.rian = makeChar(this.cards, "rian|" + key, mk(OUTFITS.rian, e.rian, rb, 3), 1.3); this.root.add(this.rian); this.rian.position.set(5.05, 0.33, -1.85); }
    else apply(this.rian, texOf("rian", OUTFITS.rian, e.rian, rb, 3));
    if (!this.nenek) { this.nenek = makeChar(this.cards, "nenek|" + key, mk(OUTFITS.nenek, e.nenek, nb, 6), 1.8); this.root.add(this.nenek); this.nenek.position.set(6.65, 0.33, -2.05); }
    else apply(this.nenek, texOf("nenek", OUTFITS.nenek, e.nenek, nb, 6));
    if (!this.warga) { this.warga = makeChar(this.cards, "warga|" + key, mk(OUTFITS.warga, "neutral", false, 9), 1.62); this.root.add(this.warga); this.warga.position.set(-10, 0, 3.2); }
  }

  update(t: number, cam: THREE.PerspectiveCamera, look: THREE.Vector3) {
    this.t = t;
    const f = flashAmount(t);
    const storm = 1 - 0.18 * Math.min(1, t / 5);
    this.sun.intensity = (1.0 + 7.0 * f.flash) * storm;
    this.hemi.intensity = (0.55 + 1.5 * f.flash) * storm;
    this.sun.color.setRGB(0.72 + 0.28 * f.flash, 0.78 + 0.22 * f.flash, 0.95);
    this.skyMat.color.setScalar(1 + 1.7 * f.flash);
    this.bolt.visible = f.bolt === 1;
    this.bolt.position.x = -2.0 + Math.sin(Math.floor(t) * 2.1) * 2.2;

    this.lamp.intensity = 3.6 * Math.min(1, Math.max(0, (t - 2) / 3)) * (0.94 + 0.06 * Math.sin(t * 7.3));

    const pos = this.rain.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const camX = cam.position.x, camZ = cam.position.z;
    for (let i = 0; i < arr.length; i += 6) {
      const y = this.rainBase[i + 1] - ((t * 19) % 36);
      const yy = y < 0 ? y + 36 : y;
      arr[i] = camX + this.rainBase[i]; arr[i + 1] = yy; arr[i + 2] = camZ + this.rainBase[i + 2];
      arr[i + 3] = camX + this.rainBase[i + 3]; arr[i + 4] = yy - 0.45; arr[i + 5] = camZ + this.rainBase[i + 5];
    }
    pos.needsUpdate = true;

    for (let i = 0; i < this.palms.length; i++) this.palms[i].rotation.z = Math.sin(t * 0.9 + i) * 0.02;

    this.ensureChars(t);
    if (this.nenek) this.nenek.visible = t >= 20.4;
    if (this.warga) {
      this.warga.visible = t >= 5.2 && t < 21.4;
      this.warga.position.x = -12 + ((t - 5.2) / 16.2) * 22;
      this.warga.position.z = 3.4;
      this.warga.rotation.y = Math.PI / 2;
    }

    for (const m of [this.rian, this.nenek]) {
      if (!m) continue;
      m.rotation.y = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z);
    }

    if (this.rian) {
      const shock = 26.7, shock2 = 81.44;
      const hop = this.hop(t, shock, 0.16) + this.hop(t, shock2, 0.2);
      const nod = Math.sin(t * 2.1) * 0.012 * (t > 36 ? 1 : 0.4);
      this.rian.position.y = 0.33 + Math.max(0, hop) + Math.abs(nod);
      this.rian.rotation.y += 0.24 + Math.sin(t * 1.7) * 0.02;
      this.rian.rotation.z = Math.sin(t * 1.3) * 0.012 + (t > 26.6 && t < 28.4 ? 0.06 : 0);
    }
    if (this.nenek) {
      const hop = this.hop(t, 23.7, 0.05);
      this.nenek.position.y = 0.33 + Math.abs(hop) + Math.abs(Math.sin(t * 1.8 + 1)) * 0.006;
      this.nenek.rotation.y += -0.2 + Math.sin(t * 1.1) * 0.015;
      this.nenek.rotation.z = Math.sin(t * 0.9 + 2) * 0.01;
    }

    if (this.sRian && this.rian) this.sRian.position.set(this.rian.position.x, 0.327, this.rian.position.z + 0.06);
    if (this.sNenek && this.nenek) this.sNenek.position.set(this.nenek.position.x, 0.327, this.nenek.position.z + 0.06);
    if (this.sWarga && this.warga) this.sWarga.position.set(this.warga.position.x, 0.327, this.warga.position.z + 0.06);

    for (let i = 0; i < this.splashes.length; i++) {
      const m = this.splashes[i];
      const phase = (t * 1.6 + i * 0.137) % 1;
      const sc = 0.6 + phase * 3.2;
      m.scale.setScalar(sc);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.22 * Math.min(1, Math.max(0, (t - 4) / 4));
      m.position.y = 0.035 + (i % 7) * 0.001;
    }

    this.target.copy(look);
    this.sun.target.position.set(look.x, 0, look.z);
    return this.target;
  }
}
