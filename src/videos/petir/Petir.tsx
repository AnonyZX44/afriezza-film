import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { Village } from "./village";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { FPS, camAt, flashAmount, lightAt, shotAt } from "./story";

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.45, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

type Toggles = { ink: boolean; lens: boolean; bloom: boolean; grade: boolean; tone: boolean };
const toggles = (): Toggles => ({ ink: true, lens: true, bloom: true, grade: true, tone: true, ...((getInputProps() as { post?: Partial<Toggles> }).post ?? {}) });

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const { camera, scene } = useThree();
  const world = useMemo(() => new Village(), []);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);

  const cam = camera as THREE.PerspectiveCamera;
  const pose = camAt(t, frame);
  cam.fov = pose.fov;
  cam.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
  cam.updateProjectionMatrix();
  const target = new THREE.Vector3(pose.look[0], pose.look[1], pose.look[2]);
  cam.lookAt(target);
  world.update(t, cam, target);
  noInkFallback(world.root);

  const dir = new THREE.Vector3();
  cam.getWorldDirection(dir);
  fx.lens.focus = Math.max(0.4, target.clone().sub(cam.position).dot(dir));
  fx.lens.cInf = shotAt(t).fov > 36 ? 7 : 13;
  gradeFor(fx.grade, lightAt(t));

  return (
    <>
      <primitive object={world.root} dispose={null} />
      <EffectComposer multisampling={4}>
        {on.ink ? <primitive object={fx.ink} dispose={null} /> : null}
        {on.lens ? <primitive object={fx.lens.pre} dispose={null} /> : null}
        {on.lens ? <primitive object={fx.lens.main} dispose={null} /> : null}
        {on.bloom ? <primitive object={fx.bloom} dispose={null} /> : null}
        {on.tone ? <primitive object={fx.tone} dispose={null} /> : null}
        {on.grade ? <primitive object={fx.grade} dispose={null} /> : null}
      </EffectComposer>
    </>
  );
};

const Canvas: React.FC = () => {
  const [handle] = useState(() => delayRender("petir world"));
  useEffect(() => { continueRender(handle); }, [handle]);
  return (
    <AbsoluteFill>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 38, near: 0.2, far: 600 }}>
        <Inner />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const Petir: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const { flash } = flashAmount(t);
  return (
    <AbsoluteFill style={{ background: "#0d1420" }}>
      <Canvas />
      {flash > 0 && <AbsoluteFill style={{ background: "#eaf2ff", opacity: flash * 0.75 }} />}
      <Audio src={staticFile("petir/mix.mp3")} />
    </AbsoluteFill>
  );
};
