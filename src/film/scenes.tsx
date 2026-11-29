import React from "react";
import {interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {useThree} from "@react-three/fiber";
import {Person, SpeakerGlow} from "./three/Person";
import {Angkot, Boxes, Bridge, Building, Cart, Crowd, Ground, Lamp, Rain} from "./three/Props";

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
  camera.lookAt(look[0], look[1], look[2]);
  return null;
};

const Scene1: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  const frame = useCurrentFrame();
  const shiver = Math.sin(frame * 0.2) * 0.01;
  return (
    <>
      <color attach="background" args={["#101a2c"]} />
      <fog attach="fog" args={["#16233a", 10, 30]} />
      <CameraRig from={[0.4, 1.9, 7.2]} to={[-0.4, 1.6, 5.4]} look={[-0.4, 1.1, 0]} dur={dur} />
      <ambientLight intensity={0.62} color="#9fbde8" />
      <directionalLight position={[-4, 8, 2]} intensity={1.25} color="#c2d8ff" />
      <pointLight position={[2.5, 2.5, 2]} intensity={18} color="#ffc27a" />
      <pointLight position={[-3, 1.6, 3]} intensity={9} color="#6f9fd8" />
      <Ground color="#1e2836" />
      <Bridge />
      <Rain count={150} />
      <Building position={[-6, 3, -10]} size={[3, 6, 3]} />
      <Building position={[-2.6, 4, -12]} size={[2.4, 8, 2.4]} />
      <Building position={[2.4, 3.4, -11]} size={[2.8, 7, 2.8]} />
      <Building position={[6.4, 2.6, -9]} size={[3.2, 5, 3]} />
      <group position={[-0.6, 0, 0]}>
        <Person
          position={[0, 0, 0]}
          rotation={0.5}
          pose="sit"
          shirt="#3d4a5c"
          pants="#2a3038"
          skin="#b8805a"
          hair="#15100e"
          scale={1}
        />
        <SpeakerGlow active={active === "afriezza"} position={[0, 0.02, 0]} />
      </group>
      <Boxes position={[0.9, 0, 0.7]} count={4} />
      <mesh position={[-2.2, 0.01, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.1, 24]} />
        <meshBasicMaterial color="#1b3a5c" transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, 1.62 + shiver, 0]} visible={false}>
        <boxGeometry args={[0.01, 0.01, 0.01]} />
      </mesh>
    </>
  );
};

const Scene2: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  return (
    <>
      <color attach="background" args={["#1d2a35"]} />
      <fog attach="fog" args={["#25333f", 10, 30]} />
      <CameraRig from={[0.2, 1.8, 6.4]} to={[0.9, 1.5, 4.6]} look={[0, 1.1, 0]} dur={dur} />
      <ambientLight intensity={0.55} color="#ffd9a8" />
      <directionalLight position={[4, 7, 4]} intensity={1.1} color="#ffd0a0" />
      <Ground color="#39424c" />
      <Building position={[-5, 2.4, -7]} size={[3, 5, 2.4]} window="#ffe2a8" />
      <Building position={[5, 2.8, -8]} size={[3, 6, 2.4]} window="#ffe2a8" />
      <Cart position={[0, 0, -0.6]} lit />
      <Person position={[0.05, 0, -1.15]} rotation={0} pose="idle" shirt="#c4553f" pants="#3a2f2a" skin="#c98b62" hair="#2b1d17" />
      <SpeakerGlow active={active === "sari"} position={[0.05, 0.02, -1.15]} color="#ff9f6b" />
      <Person position={[0, 0, 1.35]} rotation={Math.PI} pose={active === "afriezza" ? "give" : "idle"} shirt="#3d4a5c" pants="#2a3038" skin="#b8805a" hair="#15100e" />
      <SpeakerGlow active={active === "afriezza"} position={[0, 0.02, 1.35]} />
      <Boxes position={[0.75, 0, 0.6]} count={5} />
    </>
  );
};

const Scene3: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  return (
    <>
      <color attach="background" args={["#2a2233"]} />
      <fog attach="fog" args={["#3a2f3d", 12, 34]} />
      <CameraRig from={[-1.6, 2.0, 7.4]} to={[0.4, 1.7, 5.2]} look={[0.4, 1.1, 0]} dur={dur} />
      <ambientLight intensity={0.45} color="#ffb98a" />
      <directionalLight position={[-3, 6, 5]} intensity={0.9} color="#ffc9a0" />
      <Ground color="#3b3a44" />
      <Angkot position={[2.6, 0, -1.6]} rotation={-0.35} />
      <Lamp position={[-3.2, 0, -1]} color="#ffb457" />
      <Building position={[-6, 3, -10]} size={[3.4, 6, 2]} window="#ffcf8a" />
      <Building position={[7, 2.6, -9]} size={[3, 5, 2]} window="#ffcf8a" />
      <Person position={[0.9, 0, 0]} rotation={-0.9} pose={active === "darto" ? "give" : "idle"} shirt="#2f5d6b" pants="#22292f" skin="#a9744f" hair="#1c1512" />
      <SpeakerGlow active={active === "darto"} position={[0.9, 0.02, 0]} color="#7fd1ff" />
      <Person position={[-0.5, 0, 1.1]} rotation={Math.PI - 0.3} pose={active === "afriezza" ? "give" : "idle"} shirt="#3d4a5c" pants="#2a3038" skin="#b8805a" hair="#15100e" />
      <SpeakerGlow active={active === "afriezza"} position={[-0.5, 0.02, 1.1]} />
      <Crowd position={[-4.4, 0, 1.6]} count={4} color="#242a33" />
    </>
  );
};

const Scene4: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  const frame = useCurrentFrame();
  const hit = interpolate(frame, [0, 20, 200], [0, 1, 1], {extrapolateRight: "clamp"});
  return (
    <>
      <color attach="background" args={["#1a1620"]} />
      <fog attach="fog" args={["#241d2a", 10, 30]} />
      <CameraRig from={[1.2, 1.9, 6.6]} to={[-0.6, 1.5, 4.8]} look={[0, 1.0, 0]} dur={dur} />
      <ambientLight intensity={0.32} color="#c08a8a" />
      <directionalLight position={[2, 6, 3]} intensity={0.8} color="#ff9a8a" />
      <Ground color="#2c2732" />
      <Building position={[-5.5, 2.6, -9]} size={[3, 5, 2]} window="#ff9a8a" />
      <Building position={[6, 3, -10]} size={[3.2, 6, 2]} window="#ff9a8a" />
      <group position={[1.1, 0.15, -0.4]} rotation={[0, 0.4, -1.35 * hit]}>
        <Cart position={[0, 0, 0]} rotation={0} lit={false} />
      </group>
      <Boxes position={[-0.2, 0.01, 1.3]} count={3} />
      <Boxes position={[0.9, 0.01, 1.6]} count={2} />
      <Person position={[1.3, 0, -1.2]} rotation={-0.5} pose={active === "preman" ? "angry" : "idle"} shirt="#1e2027" pants="#14161a" skin="#9c6a45" hair="#0f0c0a" scale={1.08} />
      <SpeakerGlow active={active === "preman"} position={[1.3, 0.02, -1.2]} color="#ff6b6b" />
      <Person position={[-1.2, -0.15, 1.2]} rotation={0.6} pose="sit" shirt="#3d4a5c" pants="#2a3038" skin="#b8805a" hair="#15100e" />
      <SpeakerGlow active={active === "afriezza"} position={[-1.2, 0.02, 1.2]} />
    </>
  );
};

const Scene5: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  return (
    <>
      <color attach="background" args={["#0b1220"]} />
      <fog attach="fog" args={["#0e1626", 9, 28]} />
      <CameraRig from={[-1.4, 1.8, 6.2]} to={[0.8, 1.6, 4.6]} look={[0.2, 1.1, 0]} dur={dur} />
      <ambientLight intensity={0.28} color="#8fb2ff" />
      <directionalLight position={[3, 7, 2]} intensity={0.6} color="#b8d4ff" />
      <Lamp position={[-1.8, 0, -1.2]} color="#ffc266" />
      <Ground color="#1a2029" />
      <Building position={[-6, 3, -10]} size={[3, 6, 2]} window="#9fd0ff" />
      <Building position={[5.5, 2.8, -9]} size={[3, 5.5, 2]} window="#9fd0ff" />
      <Person position={[0.2, 0, 0]} rotation={0.9} pose="idle" shirt="#1f3a5f" pants="#1a2430" skin="#8f6342" hair="#12100f" scale={1.05} />
      <SpeakerGlow active={active === "roy"} position={[0.2, 0.02, 0]} color="#7fd1ff" />
      <Person position={[-1.3, -0.28, 1.0]} rotation={0.2} pose="sit" shirt="#3d4a5c" pants="#2a3038" skin="#b8805a" hair="#15100e" />
      <SpeakerGlow active={active === "afriezza"} position={[-1.3, 0.02, 1.0]} />
      <Boxes position={[-2.1, 0, 1.6]} count={3} />
    </>
  );
};

const Scene6: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  return (
    <>
      <color attach="background" args={["#101820"]} />
      <fog attach="fog" args={["#16222c", 12, 32]} />
      <CameraRig from={[-2.2, 2.1, 8]} to={[1.2, 1.7, 5.6]} look={[0.6, 1.2, 0]} dur={dur} />
      <ambientLight intensity={0.5} color="#cfe6ff" />
      <directionalLight position={[-4, 7, 4]} intensity={1} color="#d8ecff" />
      <Ground color="#2a333d" />
      <mesh position={[0, 1.4, -2]}>
        <boxGeometry args={[4.2, 2.8, 0.4]} />
        <meshStandardMaterial color="#1f6b57" />
      </mesh>
      <mesh position={[0, 2.4, -1.78]}>
        <planeGeometry args={[3.6, 0.6]} />
        <meshBasicMaterial color="#ffd166" />
      </mesh>
      <Building position={[-5.5, 2.2, -8]} size={[3, 4.4, 2]} window="#a8ffd8" />
      <Building position={[5.5, 2.4, -8.5]} size={[3, 4.8, 2]} window="#a8ffd8" />
      <Building position={[9, 2, -7]} size={[2.6, 4, 2]} window="#a8ffd8" />
      <Person position={[0.5, 0, 1.4]} rotation={Math.PI - 0.25} pose={active === "afriezza" ? "give" : "idle"} shirt="#2b3b52" pants="#222b36" skin="#b8805a" hair="#15100e" />
      <SpeakerGlow active={active === "afriezza"} position={[0.5, 0.02, 1.4]} />
      <Person position={[-1.4, 0, 0.2]} rotation={0.7} pose={active === "linda" ? "give" : "idle"} shirt="#8a3f5c" pants="#2a2028" skin="#d2a07a" hair="#241713" />
      <SpeakerGlow active={active === "linda"} position={[-1.4, 0.02, 0.2]} color="#ff9ecb" />
      <Crowd position={[3.4, 0, 1.2]} count={3} color="#222a33" />
    </>
  );
};

const Scene7: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  return (
    <>
      <color attach="background" args={["#0a1018"]} />
      <fog attach="fog" args={["#0d1622", 14, 38]} />
      <CameraRig from={[0.4, 2.4, 9]} to={[-0.8, 1.8, 6]} look={[0, 1.3, 0]} dur={dur} />
      <ambientLight intensity={0.35} color="#9ec5ff" />
      <directionalLight position={[5, 8, 3]} intensity={0.8} color="#cfe4ff" />
      <Ground color="#161d27" />
      <Building position={[-7, 3.4, -12]} size={[3.4, 7, 2.4]} window="#ffe08a" />
      <Building position={[-3, 4.4, -14]} size={[3, 9, 2.4]} window="#ffe08a" />
      <Building position={[1.5, 3.8, -13]} size={[3.2, 8, 2.4]} window="#ffe08a" />
      <Building position={[6, 3, -11]} size={[3, 6, 2.4]} window="#ffe08a" />
      <Lamp position={[-2.6, 0, -1.4]} color="#ffc266" />
      <Cart position={[2.4, 0, -0.8]} lit />
      <Person position={[0.4, 0, 0.9]} rotation={Math.PI - 0.2} pose="give" shirt="#1f2b3a" pants="#1a2230" skin="#b8805a" hair="#15100e" />
      <SpeakerGlow active={active === "afriezza"} position={[0.4, 0.02, 0.9]} />
      <Person position={[2.4, 0, -1.5]} rotation={0} pose="idle" shirt="#c4553f" pants="#3a2f2a" skin="#c98b62" hair="#2b1d17" />
      <SpeakerGlow active={active === "sari"} position={[2.4, 0.02, -1.5]} color="#ff9f6b" />
      <Crowd position={[-1.8, 0, 2.2]} count={5} color="#1c222b" />
      <Boxes position={[-0.4, 0, 1.8]} count={6} />
    </>
  );
};

const Scene8: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const active = useSpeaker(scene.lines, scene.startMs);
  const frame = useCurrentFrame();
  const rise = interpolate(frame, [0, dur], [0, 1], {extrapolateRight: "clamp"});
  return (
    <>
      <color attach="background" args={["#1b2a3a"]} />
      <fog attach="fog" args={["#2a3c50", 14, 40]} />
      <CameraRig from={[1.2, 1.6, 9]} to={[-0.6, 1.9, 7]} look={[0, 1.2, 0]} dur={dur} />
      <ambientLight intensity={0.55} color="#ffd9b0" />
      <directionalLight position={[6, 6, 6]} intensity={1.2} color="#ffc48a" />
      <Ground color="#3a4450" />
      <mesh position={[0, 2.2 + rise * 0.3, -12]}>
        <circleGeometry args={[5.5, 48]} />
        <meshBasicMaterial color="#ffb86b" transparent opacity={0.35} />
      </mesh>
      <Building position={[-7, 2, -10]} size={[3, 4, 2]} window="#ffd08a" />
      <Building position={[7, 2.4, -10.5]} size={[3, 4.8, 2]} window="#ffd08a" />
      <Person position={[0.2, 0, 1.2]} rotation={Math.PI} pose="walk" speed={0.06} shirt="#1f2b3a" pants="#1a2230" skin="#b8805a" hair="#15100e" scale={0.95} />
      <SpeakerGlow active={active === "narator"} position={[0.2, 0.02, 1.2]} color="#ffd166" />
      <Crowd position={[-3.2, 0, 2.6]} count={4} color="#252d38" />
    </>
  );
};

const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8];

export const FilmScene: React.FC<{scene: SceneData; dur: number}> = ({scene, dur}) => {
  const Comp = SCENES[scene.index - 1] ?? Scene1;
  return <Comp scene={scene} dur={dur} />;
};
