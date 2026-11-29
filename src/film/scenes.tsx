import React from "react";
import {interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {useThree} from "@react-three/fiber";
import {Person, SpeakerGlow} from "./three/Person";
import {Angkot, Boxes, Bridge, Bunting, Building, Car, Cart, Crowd, Ground, Lamp, Road, Stall, Tree} from "./three/Props";

export type Line = {id: string; speaker: string; text: string; startMs: number; endMs: number; file: string};
export type SceneData = {index: number; startMs: number; endMs: number; lines: Line[]};

export const useSpeaker = (lines: Line[], sceneStartMs: number) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = sceneStartMs + (frame / fps) * 1000;
  return lines.find((l) => ms >= l.startMs && ms <= l.endMs)?.speaker ?? null;
};

const CameraRig: React.FC<{from: [number, number, number]; to: [number, number, number]; look?: [number, number, number]; dur: number}> = ({
  from,
  to,
  look = [0, 1.2, 0],
  dur,
}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const p = interpolate(frame, [0, dur], [0, 1], {extrapolateRight: "clamp"});
  camera.position.set(
    from[0] + (to[0] - from[0]) * p,
    from[1] + (to[1] - from[1]) * p,
    from[2] + (to[2] - from[2]) * p
  );
  camera.position.y += 0.3;
  camera.position.z += 1.0;
  camera.lookAt(look[0], look[1], look[2]);
  return null;
};

const DayLights: React.FC<{sun?: string; intensity?: number}> = ({sun = "#fff0d0", intensity = 2.1}) => (
  <>
    <ambientLight intensity={1.05} color="#cfe2ff" />
    <directionalLight position={[6, 10, 6]} intensity={intensity} color={sun} />
    <directionalLight position={[-6, 4, -4]} intensity={0.55} color="#a9c8ff" />
  </>
);

const Sky: React.FC<{color: string; fog: string}> = ({color, fog}) => (
  <>
    <color attach="background" args={[color]} />
    <fog attach="fog" args={[fog, 24, 70]} />
  </>
);

const Scene1: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  return (
    <>
      <Sky color="#a9d6f2" fog="#bfe0f5" />
      <CameraRig from={[0.6, 1.9, 7.4]} to={[-0.4, 1.6, 5.6]} look={[-0.4, 1.1, 0]} dur={dur} />
      <DayLights sun="#fff2cf" intensity={2.2} />
      <Ground color="#9aa6b2" />
      <Road />
      <Bridge />
      <Tree position={[-5.2, 0, -1.5]} scale={1.2} />
      <Tree position={[4.8, 0, -2.2]} scale={1.05} leaf="#5aa96b" />
      <Building position={[-7.5, 4, -14]} size={[3.2, 8, 3]} />
      <Building position={[-3.4, 3, -16]} size={[2.6, 6, 2.6]} />
      <Building position={[2.6, 3.6, -15]} size={[3, 7, 2.8]} />
      <Building position={[7, 2.6, -13]} size={[3.4, 5, 3]} />
      <Car position={[-6, 0, 2.4]} rotation={0} body="#e2574c" speed={0.03} />
      <Car position={[6, 0, 3.2]} rotation={Math.PI} body="#4aa3df" speed={-0.025} />
      <Crowd position={[-3.6, 0, 1.4]} count={4} spread={2.4} />
      <group position={[-0.6, 0, 0]}>
        <Person position={[0, 0, 0]} rotation={0.5} pose="sit" shirt="#5b6b7f" pants="#3a4450" skin="#b8805a" hair="#15100e" />
        <SpeakerGlow active={active === "afriezza"} position={[0, 0.02, 0]} />
      </group>
      <Boxes position={[0.9, 0, 0.7]} count={4} />
    </>
  );
};

const Scene2: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  return (
    <>
      <Sky color="#bfe2f7" fog="#cfe9fa" />
      <CameraRig from={[0.4, 1.9, 6.8]} to={[0.9, 1.6, 4.9]} look={[0, 1.15, 0]} dur={dur} />
      <DayLights sun="#ffe6b8" intensity={2.3} />
      <Ground color="#a3aeb8" />
      <Road />
      <Building position={[-6.2, 3, -9]} size={[3.2, 6, 2.4]} color="#e8dcc8" window="#8fb6d6" />
      <Building position={[6.2, 3.4, -10]} size={[3.2, 7, 2.4]} color="#d8e6d4" window="#8fb6d6" />
      <Building position={[0, 2.4, -13]} size={[3.6, 5, 2.2]} color="#e6d8d0" window="#8fb6d6" />
      <Tree position={[-3.8, 0, -1.2]} scale={1.1} />
      <Tree position={[4.2, 0, -1.6]} scale={1.25} leaf="#59a86c" />
      <Stall position={[0.1, 0, -0.8]} color="#e2574c" />
      <Cart position={[0, 0, -0.5]} />
      <Bunting position={[0, 3.1, 0.4]} count={14} span={9} />
      <Car position={[-7, 0, 2.8]} body="#f2b134" speed={0.04} />
      <Car position={[7, 0, 3.6]} rotation={Math.PI} body="#5ec27a" speed={-0.03} />
      <Crowd position={[-3.4, 0, 1.6]} count={5} spread={2.6} />
      <Person position={[0.05, 0, -1.35]} rotation={0} pose="idle" shirt="#e2574c" pants="#4a3a30" skin="#c98b62" hair="#2b1d17" />
      <SpeakerGlow active={active === "sari"} position={[0.05, 0.02, -1.35]} color="#ffb066" />
      <Person position={[0, 0, 1.5]} rotation={Math.PI} pose={active === "afriezza" ? "give" : "idle"} speaking={active === "afriezza"} shirt="#5b6b7f" pants="#3a4450" skin="#b8805a" hair="#15100e" />
      <SpeakerGlow active={active === "afriezza"} position={[0, 0.02, 1.5]} />
      <Boxes position={[0.85, 0, 0.7]} count={5} />
    </>
  );
};

const Scene3: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  return (
    <>
      <Sky color="#b7dcf4" fog="#cbe6f7" />
      <CameraRig from={[-1.8, 2.1, 7.6]} to={[0.4, 1.7, 5.4]} look={[0.4, 1.15, 0]} dur={dur} />
      <DayLights sun="#ffeccb" intensity={2.2} />
      <Ground color="#98a4b0" />
      <Road />
      <Angkot position={[2.8, 0, -1.4]} rotation={-0.32} />
      <Car position={[-6.5, 0, 3]} body="#e2574c" speed={0.035} />
      <Car position={[7.5, 0, 3.8]} rotation={Math.PI} body="#a87fd0" speed={-0.03} />
      <Lamp position={[-3.4, 0, -1]} color="#ffe2ae" />
      <Building position={[-7, 3.2, -11]} size={[3.4, 6.4, 2.2]} color="#e4e0d2" window="#8fb6d6" />
      <Building position={[7.5, 3, -10]} size={[3.2, 6, 2.2]} color="#dbe8f0" window="#8fb6d6" />
      <Tree position={[-5.2, 0, 0.6]} scale={1.1} />
      <Tree position={[5.4, 0, 0.2]} scale={1.2} leaf="#5aa96b" />
      <Crowd position={[-4.4, 0, 1.8]} count={6} spread={3.2} />
      <Crowd position={[1.2, 0, 3.4]} count={4} spread={2.4} colors={["#4aa3df", "#f2b134", "#5ec27a", "#e07fb5"]} />
      <Person position={[1.0, 0, 0]} rotation={-0.9} pose={active === "darto" ? "give" : "idle"} speaking={active === "darto"} shirt="#2f7d8c" pants="#2b3540" skin="#a9744f" hair="#1c1512" />
      <SpeakerGlow active={active === "darto"} position={[1.0, 0.02, 0]} color="#7fd1ff" />
      <Person position={[-0.5, 0, 1.2]} rotation={Math.PI - 0.3} pose={active === "afriezza" ? "give" : "idle"} speaking={active === "afriezza"} shirt="#5b6b7f" pants="#3a4450" skin="#b8805a" hair="#15100e" />
      <SpeakerGlow active={active === "afriezza"} position={[-0.5, 0.02, 1.2]} />
    </>
  );
};

const Scene4: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  const frame = useCurrentFrame();
  const hit = interpolate(frame, [0, 20, 200], [0, 1, 1], {extrapolateRight: "clamp"});
  return (
    <>
      <Sky color="#f0d3a8" fog="#f6e0c0" />
      <CameraRig from={[1.2, 1.9, 6.8]} to={[-0.6, 1.5, 5.0]} look={[0, 1.05, 0]} dur={dur} />
      <DayLights sun="#ffcf94" intensity={2.4} />
      <Ground color="#a89a86" />
      <Road />
      <Building position={[-6, 3, -10]} size={[3.2, 6, 2.2]} color="#e8d9c4" window="#8fb6d6" />
      <Building position={[6.5, 3.4, -11]} size={[3.2, 6.8, 2.2]} color="#e2d0c0" window="#8fb6d6" />
      <Tree position={[-4.6, 0, -0.6]} scale={1.15} leaf="#63a86a" />
      <Tree position={[4.9, 0, -1.2]} scale={1.05} />
      <Car position={[-8, 0, 3.2]} body="#4aa3df" speed={0.03} />
      <Crowd position={[-3.2, 0, 2.2]} count={5} spread={2.8} colors={["#e2574c", "#f2b134", "#4aa3df", "#5ec27a", "#a87fd0"]} moving={false} />
      <group position={[1.1, 0.15, -0.4]} rotation={[0, 0.4, -1.35 * hit]}>
        <Cart position={[0, 0, 0]} rotation={0} />
      </group>
      <Boxes position={[-0.2, 0.01, 1.4]} count={3} />
      <Boxes position={[0.9, 0.01, 1.7]} count={2} />
      <Person position={[1.3, 0, -1.2]} rotation={-0.5} pose={active === "preman" ? "angry" : "idle"} speaking={active === "preman"} shirt="#3a3f48" pants="#23272e" skin="#9c6a45" hair="#0f0c0a" scale={1.08} />
      <SpeakerGlow active={active === "preman"} position={[1.3, 0.02, -1.2]} color="#ff6b6b" />
      <Person position={[-1.2, -0.15, 1.3]} rotation={0.6} pose="sit" shirt="#5b6b7f" pants="#3a4450" skin="#b8805a" hair="#15100e" />
      <SpeakerGlow active={active === "afriezza"} position={[-1.2, 0.02, 1.3]} />
    </>
  );
};

const Scene5: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  return (
    <>
      <Sky color="#8fb6d9" fog="#a8c6e0" />
      <CameraRig from={[-1.4, 1.9, 6.6]} to={[0.8, 1.6, 4.9]} look={[0.2, 1.1, 0]} dur={dur} />
      <ambientLight intensity={0.95} color="#cfe0ff" />
      <directionalLight position={[4, 7, 5]} intensity={1.5} color="#ffd9a8" />
      <Ground color="#8e9aa6" />
      <Road />
      <Lamp position={[-1.8, 0, -1.2]} color="#ffd79a" />
      <Building position={[-6.4, 3, -10]} size={[3, 6, 2.2]} color="#dfe6ee" window="#ffd98a" />
      <Building position={[5.8, 3.2, -9.4]} size={[3, 6.4, 2.2]} color="#d8e4ee" window="#ffd98a" />
      <Tree position={[-4.4, 0, 0.8]} scale={1.1} />
      <Tree position={[4.6, 0, 0.4]} scale={1.15} leaf="#59a86c" />
      <Car position={[-7.5, 0, 3]} body="#f2b134" speed={0.03} />
      <Car position={[7, 0, 3.6]} rotation={Math.PI} body="#e2574c" speed={-0.035} />
      <Crowd position={[-3.6, 0, 2.2]} count={5} spread={2.6} />
      <Person position={[0.2, 0, 0]} rotation={0.9} pose="idle" shirt="#2f5d8c" pants="#243040" skin="#8f6342" hair="#12100f" scale={1.05} />
      <SpeakerGlow active={active === "roy"} position={[0.2, 0.02, 0]} color="#7fd1ff" />
      <Person position={[-1.3, -0.28, 1.1]} rotation={0.2} pose="sit" shirt="#5b6b7f" pants="#3a4450" skin="#b8805a" hair="#15100e" />
      <SpeakerGlow active={active === "afriezza"} position={[-1.3, 0.02, 1.1]} />
      <Boxes position={[-2.1, 0, 1.7]} count={3} />
    </>
  );
};

const Scene6: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  return (
    <>
      <Sky color="#b3dbf3" fog="#c8e6f8" />
      <CameraRig from={[-2.2, 2.1, 8.2]} to={[1.2, 1.7, 5.8]} look={[0.6, 1.2, 0]} dur={dur} />
      <DayLights sun="#fff0cc" intensity={2.2} />
      <Ground color="#9da9b4" />
      <Road />
      <mesh position={[0, 1.5, -2.2]}>
        <boxGeometry args={[4.6, 3, 0.4]} />
        <meshStandardMaterial color="#2f8f74" />
      </mesh>
      <mesh position={[0, 2.6, -1.98]}>
        <planeGeometry args={[4, 0.7]} />
        <meshStandardMaterial color="#ffd166" emissive="#ffd166" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 1.15, -1.98]}>
        <planeGeometry args={[3.6, 1.2]} />
        <meshStandardMaterial color="#bfe3f5" />
      </mesh>
      <Building position={[-6, 2.8, -9]} size={[3.2, 5.6, 2.2]} color="#e6ded0" window="#8fb6d6" />
      <Building position={[6, 3, -9.5]} size={[3.2, 6, 2.2]} color="#dbe6ee" window="#8fb6d6" />
      <Building position={[10, 2.4, -8]} size={[2.8, 4.8, 2]} color="#e8e0d6" window="#8fb6d6" />
      <Tree position={[-3.6, 0, 0.4]} scale={1.15} />
      <Tree position={[3.8, 0, 0.2]} scale={1.2} leaf="#5aa96b" />
      <Car position={[-7.5, 0, 3.2]} body="#5ec27a" speed={0.03} />
      <Car position={[7.5, 0, 3.8]} rotation={Math.PI} body="#e07fb5" speed={-0.03} />
      <Crowd position={[3.2, 0, 1.8]} count={4} spread={2.4} />
      <Crowd position={[-3.2, 0, 2.4]} count={3} spread={2} colors={["#4aa3df", "#f2b134", "#e2574c"]} />
      <Person position={[0.5, 0, 1.5]} rotation={Math.PI - 0.25} pose={active === "afriezza" ? "give" : "idle"} speaking={active === "afriezza"} shirt="#3a5169" pants="#2a3644" skin="#b8805a" hair="#15100e" />
      <SpeakerGlow active={active === "afriezza"} position={[0.5, 0.02, 1.5]} />
      <Person position={[-1.4, 0, 0.3]} rotation={0.7} pose={active === "linda" ? "give" : "idle"} speaking={active === "linda"} shirt="#a8446a" pants="#3a2a34" skin="#d2a07a" hair="#241713" />
      <SpeakerGlow active={active === "linda"} position={[-1.4, 0.02, 0.3]} color="#ff9ecb" />
    </>
  );
};

const Scene7: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  return (
    <>
      <Sky color="#f3c58f" fog="#f7d6a8" />
      <CameraRig from={[0.4, 2.4, 9.2]} to={[-0.8, 1.8, 6.2]} look={[0, 1.3, 0]} dur={dur} />
      <DayLights sun="#ffb877" intensity={2.5} />
      <Ground color="#a09585" />
      <Road />
      <Building position={[-7.5, 4, -13]} size={[3.4, 8, 2.6]} color="#e8d6c0" window="#ffcf8a" />
      <Building position={[-3, 5, -15]} size={[3, 10, 2.6]} color="#dcd0c8" window="#ffcf8a" />
      <Building position={[1.8, 4.2, -14]} size={[3.2, 8.4, 2.6]} color="#e6dcd0" window="#ffcf8a" />
      <Building position={[6.5, 3.4, -12]} size={[3, 6.8, 2.6]} color="#ded6cc" window="#ffcf8a" />
      <Tree position={[-5, 0, 0.6]} scale={1.2} leaf="#5aa96b" />
      <Tree position={[4.8, 0, 0.4]} scale={1.1} />
      <Lamp position={[-2.6, 0, -1.4]} color="#ffd79a" />
      <Cart position={[2.4, 0, -0.8]} lit />
      <Car position={[-8, 0, 3.4]} body="#4aa3df" speed={0.035} />
      <Car position={[8, 0, 3.9]} rotation={Math.PI} body="#e2574c" speed={-0.03} />
      <Crowd position={[-1.8, 0, 2.4]} count={6} spread={3.2} />
      <Crowd position={[2.8, 0, 2.8]} count={4} spread={2.2} colors={["#f2b134", "#5ec27a", "#a87fd0", "#4aa3df"]} />
      <Person position={[0.4, 0, 1.0]} rotation={Math.PI - 0.2} pose="give" shirt="#2f4460" pants="#243040" skin="#b8805a" hair="#15100e" />
      <SpeakerGlow active={active === "afriezza"} position={[0.4, 0.02, 1.0]} />
      <Person position={[2.4, 0, -1.5]} rotation={0} pose="idle" shirt="#e2574c" pants="#4a3a30" skin="#c98b62" hair="#2b1d17" />
      <SpeakerGlow active={active === "sari"} position={[2.4, 0.02, -1.5]} color="#ffb066" />
      <Boxes position={[-0.4, 0, 1.9]} count={6} />
    </>
  );
};

const Scene8: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  const frame = useCurrentFrame();
  const rise = interpolate(frame, [0, dur], [0, 1], {extrapolateRight: "clamp"});
  return (
    <>
      <Sky color="#ffd9a8" fog="#ffe3bc" />
      <CameraRig from={[1.2, 1.7, 9.4]} to={[-0.6, 1.9, 7.2]} look={[0, 1.2, 0]} dur={dur} />
      <DayLights sun="#ffc07a" intensity={2.6} />
      <Ground color="#b0a48f" />
      <Road />
      <mesh position={[0, 3.4 + rise * 0.4, -14]}>
        <circleGeometry args={[6.2, 48]} />
        <meshBasicMaterial color="#ffcf8a" transparent opacity={0.55} />
      </mesh>
      <Building position={[-8, 3, -11]} size={[3.2, 6, 2.2]} color="#e8d8c4" window="#ffcf8a" />
      <Building position={[8, 3.4, -11.5]} size={[3.2, 6.8, 2.2]} color="#e2d4c4" window="#ffcf8a" />
      <Tree position={[-4.2, 0, 1.4]} scale={1.25} leaf="#5aa96b" />
      <Tree position={[4.4, 0, 1.2]} scale={1.15} />
      <Car position={[-7, 0, 3.6]} body="#f2b134" speed={0.03} />
      <Car position={[7, 0, 4]} rotation={Math.PI} body="#4aa3df" speed={-0.03} />
      <Crowd position={[-3.4, 0, 2.8]} count={5} spread={2.8} />
      <Crowd position={[3.2, 0, 3]} count={4} spread={2.4} colors={["#5ec27a", "#e07fb5", "#f2b134", "#4aa3df"]} />
      <Person position={[0.2, 0, 1.4]} rotation={Math.PI} pose="walk" speed={0.05} shirt="#2f4460" pants="#243040" skin="#b8805a" hair="#15100e" scale={0.95} />
      <SpeakerGlow active={active === "narator"} position={[0.2, 0.02, 1.4]} color="#ffd166" />
    </>
  );
};

const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8];

export const FilmScene: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const Comp = SCENES[scene.index - 1] ?? Scene1;
  return <Comp scene={scene} dur={dur} />;
};
