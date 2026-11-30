import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";

const Cube: React.FC = () => (
  <>
    <ambientLight intensity={1.2} />
    <directionalLight position={[3, 5, 4]} intensity={2} />
    <mesh rotation={[0.4, 0.7, 0]}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color="#ff3b30" />
    </mesh>
  </>
);

export const PetirTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#223344" }}>
    <ThreeCanvas width={1080} height={1920} gl={{ antialias: false }} camera={{ fov: 40, position: [0, 1, 6] }}>
      <Cube />
    </ThreeCanvas>
  </AbsoluteFill>
);
