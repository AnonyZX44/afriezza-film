import * as THREE from "three";
import { Cards, makeChar, makeFx, drawPerson, OUTFITS } from "./sprites";
import { Pen } from "./toon";
import { twoTone } from "./shade";
import { ctex, grassHD, stoneHD, planks, roof as roofTex, rep } from "./paint";
import { flashAmount } from "./story";

const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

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
  gr.addColorStop(0, "#1d2a44");
  gr.addColorStop(0.42, "#33456b");
  gr.addColorStop(0.68, "#6d7fa0");
  gr.addColorStop(0.86, "#9fa9b8");
  gr.addColorStop(1, "#b8b3a4");
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 768);
  for (let i = 0; i < 26; i++) {
    const x = (i * 197) % 1024, y = 90 + ((i * 131) % 330), w = 180 + ((i * 73) % 260), h = 34 + ((i * 41) % 46);
    g.fillStyle = `rgba(${52 + (i % 4) * 8},${62 + (i % 5) * 7},${86 + (i % 6) * 8},0.62)`;
    g.beginPath();
    g.ellipse(x, y, w * 0.5, h, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(x + w * 0.22, y - h * 0.5, w * 0.3, h * 0.8, 0, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(255,255,255,${0.02 + ((i * 37) % 10) / 400})`;
    g.fillRect((i * 811) % 1024, (i * 577) % 700, 1.6, 1.6);
  }
}, "sky");

const hillCanvas = () => canvasTex(1024, 256, (g) => {
  g.fillStyle = "#2c3a4e";
  g.beginPath();
  g.moveTo(0, 256);
  for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 120 + Math.sin(x * 0.006) * 42 + Math.sin(x * 0.017 + 2) * 20);
  g.lineTo(1024, 256);
  g.closePath();
  g.fill();
  g.fillStyle = "#222d3d";
  g.beginPath();
  g.moveTo(0, 256);
  for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 170 + Math.sin(x * 0.004 + 1) * 30 + Math.sin(x * 0.011) * 14);
  g.lineTo(1024, 256);
  g.closePath();
  g.fill();
}, "hills");

const boltCanvas = () => canvasTex(256, 1600, (g) => {
  const seg = 14;
  const pts: [number, number][] = [[128, 0]];
  for (let i = 1; i <= seg; i++) pts.push([128 + Math.sin(i * 2.7) * 44 + (i % 2 ? 26 : -18), (1600 / seg) * i]);
  g.lineJoin = "round";
  for (const [w, col] of [[46, "rgba(190,220,255,0.18)"], [22, "rgba(220,238,255,0.45)"], [9, "#eef6ff"]] as [number, string][]) {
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
  target = new THREE.Vector3(4, 1.2, 0);
  private cards = new Cards();
  private sun = new THREE.DirectionalLight(0xcfd8f2, 1.5);
  private hemi = new THREE.HemisphereLight(0x8b9cc4, 0x3a3a3c, 0.7);
  private lamp = new THREE.PointLight(0xffa85c, 0.0, 14, 2);
  private rain: THREE.Points;
  private rainBase: Float32Array;
  private bolt: THREE.Mesh;
  private rian: THREE.Mesh | null = null;
  private nenek: THREE.Mesh | null = null;
  private palms: THREE.Mesh[] = [];
  private skyMat: THREE.MeshBasicMaterial;
  private sky: THREE.Mesh;
  private t = 0;
  private lastKey = "";

  constructor() {
    this.root.add(new THREE.AmbientLight(0x8090b0, 0.25));
    this.sun.position.set(-12, 20, 10);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -30; this.sun.shadow.camera.right = 30;
    this.sun.shadow.camera.top = 30; this.sun.shadow.camera.bottom = -30;
    this.sun.shadow.bias = -0.0004;
    this.root.add(this.sun, this.sun.target, this.hemi, this.lamp);

    const grassMap = grassHD();
    rep(grassMap, 26, 26);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(220, 220),
      twoTone(new THREE.MeshLambertMaterial({ map: grassMap, color: 0xa8b8a0 })),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.root.add(ground);

    const roadMap = stoneHD("road", ["#8d857a", "#7d766c", "#968e82", "#6f6a62"], "#5c574f");
    rep(roadMap, 8, 40);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(9, 150), twoTone(new THREE.MeshLambertMaterial({ map: roadMap, color: 0xb9b4a8 })));
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = Math.PI / 2;
    road.position.set(0, 0.02, 0);
    road.receiveShadow = true;
    this.root.add(road);

    const wallMap = planks();
    rep(wallMap, 2, 1);
    const rRoof = roofTex("#8a4a3a");

    const house = (x: number, z: number, w: number, d: number, h: number, tone: number, face = 0) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), twoTone(new THREE.MeshLambertMaterial({ map: wallMap, color: tone })));
      body.position.y = h / 2;
      body.castShadow = true; body.receiveShadow = true;
      g.add(body);
      const ang = 0.42;
      const slope = (h * 0.5) / Math.cos(ang);
      for (const side of [-1, 1]) {
        const r = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.16, slope), twoTone(new THREE.MeshLambertMaterial({ map: rRoof, color: 0xbf8a72 })));
        r.position.set(0, h + Math.sin(ang) * slope * 0.5, side * Math.cos(ang) * slope * 0.5);
        r.rotation.x = side * ang;
        r.castShadow = true; r.receiveShadow = true;
        g.add(r);
      }
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.14, 0.22), twoTone(new THREE.MeshLambertMaterial({ color: 0x6d4034 })));
      ridge.position.y = h + Math.sin(ang) * slope;
      g.add(ridge);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.95), new THREE.MeshBasicMaterial({ color: 0xffc07a }));
      win.position.set(-w * 0.24, h * 0.58, d / 2 + 0.02);
      g.add(win);
      const win2 = win.clone();
      win2.position.x = w * 0.24;
      g.add(win2);
      const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.75), new THREE.MeshLambertMaterial({ color: 0x4a352a }));
      door.position.set(0, 0.9, d / 2 + 0.02);
      g.add(door);
      g.position.set(x, 0, z);
      g.rotation.y = face;
      this.root.add(g);
      return g;
    };

    house(-10.5, -8, 7.5, 5.6, 3.4, 0xd9c9b4);
    house(-2.5, -9, 8.2, 6, 3.8, 0xcdb8a0);
    house(6.5, -8.4, 7.2, 5.4, 3.3, 0xd3b7a6);
    house(14.5, -9.5, 8.5, 6, 3.9, 0xc7b9a8);
    house(-18.5, -10, 7, 5.2, 3.2, 0xc9b2a0);

    const porch = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.34, 3.4), twoTone(new THREE.MeshLambertMaterial({ map: planks(), color: 0xb99470 })));
    deck.position.set(6.5, 0.17, -2.6);
    deck.receiveShadow = true;
    porch.add(deck);
    for (const px of [3.5, 9.5]) for (const pz of [-1.15, -4.05]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.7, 0.18), twoTone(new THREE.MeshLambertMaterial({ color: 0x6c4a36 })));
      post.position.set(px, 1.35, pz);
      post.castShadow = true;
      porch.add(post);
    }
    const roofP = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 3.9), twoTone(new THREE.MeshLambertMaterial({ map: roofTex("#7a4436"), color: 0xc08a70 })));
    roofP.position.set(6.5, 2.75, -2.6);
    roofP.rotation.x = -0.12;
    roofP.castShadow = true;
    porch.add(roofP);
    this.root.add(porch);

    this.lamp.position.set(6.5, 2.3, -2.2);

    const palmGeo = () => new THREE.PlaneGeometry(3.1, 6.2);
    for (const [x, z, s] of [[-14, 2, 1], [-8.5, 5, 0.85], [16, 1.5, 0.95], [10, 6, 0.8], [-20, 4, 0.8]] as [number, number, number][]) {
      const m = makeFx(this.cards, "palm" + x, 360, 720, 1, (p) => { /* drawn by texture */ }, { soft: false });
      m.material = new THREE.MeshBasicMaterial({ map: palmCanvas(x), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
      m.geometry = palmGeo();
      m.position.set(x, 3.1 * s, z);
      m.scale.setScalar(s);
      m.layers.set(2);
      this.root.add(m);
      this.palms.push(m);
    }

    this.sky = new THREE.Mesh(new THREE.PlaneGeometry(320, 150), new THREE.MeshBasicMaterial({ map: skyCanvas(), depthWrite: false, fog: false }));
    this.sky.position.set(0, 34, -78);
    this.skyMat = this.sky.material as THREE.MeshBasicMaterial;
    this.root.add(this.sky);

    const hills = new THREE.Mesh(new THREE.PlaneGeometry(240, 44), new THREE.MeshBasicMaterial({ map: hillCanvas(), transparent: true, depthWrite: false }));
    hills.position.set(0, 9, -70);
    this.root.add(hills);

    const boltTex = boltCanvas();
    this.bolt = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 26), new THREE.MeshBasicMaterial({ map: boltTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    this.bolt.position.set(-4.5, 15, -44);
    this.bolt.visible = false;
    this.root.add(this.bolt);

    const N = 1400;
    this.rainBase = new Float32Array(N * 3);
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const x = (Math.random() - 0.5) * 70, y = Math.random() * 32, z = (Math.random() - 0.5) * 70;
      this.rainBase[i * 3] = x; this.rainBase[i * 3 + 1] = y; this.rainBase[i * 3 + 2] = z;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.rain = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xaec4e0, size: 0.045, transparent: true, opacity: 0.55, depthWrite: false }));
    this.root.add(this.rain);
  }

  private exprAt(t: number) {
    let rian: string = "neutral", nenek: string = "neutral";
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

  private blink(t: number, seed: number) {
    const cycle = 2.4 + (seed % 3) * 0.4;
    const p = (t + seed * 0.37) % cycle;
    return p < 0.14;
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
    if (!this.rian) { this.rian = makeChar(this.cards, "rian|" + key, mk(OUTFITS.rian, e.rian, rb, 3), 1.12); this.root.add(this.rian); this.rian.position.set(5.35, 0.34, -2.4); this.rian.rotation.y = 0.42; }
    else apply(this.rian, texOf("rian", OUTFITS.rian, e.rian, rb, 3));
    if (!this.nenek) { this.nenek = makeChar(this.cards, "nenek|" + key, mk(OUTFITS.nenek, e.nenek, nb, 6), 1.58); this.root.add(this.nenek); this.nenek.position.set(7.5, 0.34, -2.9); this.nenek.rotation.y = -0.32; }
    else apply(this.nenek, texOf("nenek", OUTFITS.nenek, e.nenek, nb, 6));
  }

  update(t: number, cam: THREE.PerspectiveCamera, look: THREE.Vector3) {
    this.t = t;
    const f = flashAmount(t);
    const storm = 1 - 0.25 * Math.min(1, t / 6);
    this.sun.intensity = (1.15 + 7.5 * f.flash) * storm;
    this.hemi.intensity = (0.62 + 1.6 * f.flash) * storm;
    this.sun.color.setRGB(0.72 + 0.28 * f.flash, 0.78 + 0.22 * f.flash, 0.95);
    this.skyMat.color.setScalar(1 + 1.8 * f.flash);
    this.bolt.visible = f.bolt === 1;
    this.bolt.position.x = -4.5 + Math.sin(Math.floor(t) * 2.1) * 2.4;
    this.bolt.scale.y = 0.8 + 0.4 * ((Math.floor(t * 8) % 3) / 2);

    this.lamp.intensity = 3.2 * Math.min(1, Math.max(0, (t - 3) / 3));

    const pos = this.rain.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const camX = cam.position.x, camZ = cam.position.z;
    for (let i = 0; i < arr.length; i += 3) {
      const y = this.rainBase[i + 1] - ((t * 17) % 32);
      arr[i] = camX + this.rainBase[i];
      arr[i + 1] = y < 0 ? y + 32 : y;
      arr[i + 2] = camZ + this.rainBase[i + 2];
    }
    pos.needsUpdate = true;

    for (let i = 0; i < this.palms.length; i++) {
      const m = this.palms[i];
      m.rotation.z = Math.sin(t * 0.9 + i) * 0.02;
    }

    this.ensureChars(t);
    if (this.nenek) this.nenek.visible = t >= 20.4;
    if (this.nenek) {
      if (t >= 20.4 && t < 22.4) {
        const u = Math.min(1, (t - 20.4) / 2);
        this.nenek.position.x = 7.5 + (1 - u) * 3.4;
      } else this.nenek.position.x = 7.5;
    }

    for (const m of [this.rian, this.nenek]) {
      if (!m) continue;
      m.rotation.y = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z);
    }
    if (this.rian) this.rian.rotation.y = Math.atan2(cam.position.x - this.rian.position.x, cam.position.z - this.rian.position.z) + 0.28;
    if (this.nenek) this.nenek.rotation.y = Math.atan2(cam.position.x - this.nenek.position.x, cam.position.z - this.nenek.position.z) - 0.22;

    this.target.copy(look);
    this.sun.target.position.set(look.x, 0, look.z);
    return this.target;
  }
}
