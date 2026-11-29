import React from "react";
import {useCurrentFrame} from "remotion";

export type Pose = "idle" | "walk" | "sit" | "give" | "angry" | "cheer";

type PersonProps = {
  position?: [number, number, number];
  rotation?: number;
  scale?: number;
  skin?: string;
  shirt?: string;
  pants?: string;
  hair?: string;
  pose?: Pose;
  speed?: number;
  phase?: number;
};

export const Person: React.FC<PersonProps> = ({
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
  skin = "#c98b62",
  shirt = "#2f6fb0",
  pants = "#26303f",
  hair = "#1a1412",
  pose = "idle",
  speed = 0.18,
  phase = 0,
}) => {
  const frame = useCurrentFrame();
  const t = frame * speed + phase;

  const swing = pose === "walk" ? Math.sin(t) * 0.7 : 0;
  const bob = pose === "walk" ? Math.abs(Math.sin(t)) * 0.04 : Math.sin(t * 0.5) * 0.015;
  const sit = pose === "sit";
  const give = pose === "give";
  const angry = pose === "angry";

  const armL = give ? -1.9 : angry ? -0.5 + Math.sin(t * 4) * 0.15 : -swing;
  const armR = give ? -0.15 : angry ? -0.5 - Math.sin(t * 4) * 0.15 : swing;
  const legL = sit ? 1.5 : swing;
  const legR = sit ? 1.5 : -swing;

  return (
    <group position={[position[0], position[1] + (sit ? -0.28 : bob), position[2]]} rotation={[0, rotation, 0]} scale={scale}>
      <mesh position={[0, 1.62, 0]}>
        <sphereGeometry args={[0.17, 20, 16]} />
        <meshStandardMaterial color={skin} roughness={0.75} />
      </mesh>

      <mesh position={[0, 1.7, -0.02]} scale={[1.02, 0.78, 1.02]}>
        <sphereGeometry args={[0.175, 20, 16]} />
        <meshStandardMaterial color={hair} roughness={0.9} />
      </mesh>

      <mesh position={[-0.055, 1.64, 0.15]}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshStandardMaterial color="#12100f" />
      </mesh>
      <mesh position={[0.055, 1.64, 0.15]}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshStandardMaterial color="#12100f" />
      </mesh>
      <mesh position={[0, 1.565, 0.155]} scale={[angry ? 0.9 : 1, 1, 1]}>
        <boxGeometry args={[0.055, 0.012, 0.01]} />
        <meshStandardMaterial color="#6b3a2e" />
      </mesh>

      <mesh position={[0, 1.24, 0]} scale={[1, 1, 0.6]}>
        <capsuleGeometry args={[0.15, 0.34, 6, 12]} />
        <meshStandardMaterial color={shirt} roughness={0.85} />
      </mesh>

      <group position={[-0.21, 1.42, 0]} rotation={[0, 0, armL]}>
        <mesh position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.05, 0.3, 5, 10]} />
          <meshStandardMaterial color={shirt} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.42, 0]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color={skin} />
        </mesh>
      </group>

      <group position={[0.21, 1.42, 0]} rotation={[0, 0, armR]}>
        <mesh position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.05, 0.3, 5, 10]} />
          <meshStandardMaterial color={shirt} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.42, 0]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color={skin} />
        </mesh>
      </group>

      <group position={[-0.09, 0.86, 0]} rotation={[legL, 0, 0]}>
        <mesh position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.06, 0.42, 5, 10]} />
          <meshStandardMaterial color={pants} roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.56, 0.03]}>
          <boxGeometry args={[0.1, 0.06, 0.2]} />
          <meshStandardMaterial color="#161a20" />
        </mesh>
      </group>

      <group position={[0.09, 0.86, 0]} rotation={[legR, 0, 0]}>
        <mesh position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.06, 0.42, 5, 10]} />
          <meshStandardMaterial color={pants} roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.56, 0.03]}>
          <boxGeometry args={[0.1, 0.06, 0.2]} />
          <meshStandardMaterial color="#161a20" />
        </mesh>
      </group>
    </group>
  );
};

export const SpeakerGlow: React.FC<{active: boolean; position?: [number, number, number]; color?: string}> = ({
  active,
  position = [0, 0.02, 0],
  color = "#ffd166",
}) => {
  const frame = useCurrentFrame();
  if (!active) return null;
  const pulse = 1 + Math.sin(frame * 0.16) * 0.12;
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} scale={pulse}>
      <ringGeometry args={[0.3, 0.4, 40]} />
      <meshBasicMaterial color={color} transparent opacity={0.55} />
    </mesh>
  );
};
