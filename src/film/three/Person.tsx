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
  speaking?: boolean;
  chubby?: number;
  headTurn?: number;
};

export const Person: React.FC<PersonProps> = ({
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
  skin = "#d99b6c",
  shirt = "#3f7fb8",
  pants = "#2f3a48",
  hair = "#241a15",
  pose = "idle",
  speed = 0.16,
  phase = 0,
  speaking = false,
  chubby = 1,
  headTurn = 0,
}) => {
  const frame = useCurrentFrame();
  const t = frame * speed + phase;

  const walking = pose === "walk";
  const sitting = pose === "sit";
  const giving = pose === "give";
  const angry = pose === "angry";

  const swing = walking ? Math.sin(t) * 0.5 : 0;
  const breathe = Math.sin(t * 0.8) * 0.012;
  const sway = walking ? 0 : Math.sin(t * 0.5) * 0.02;
  const armL = giving ? -1.65 : angry ? -0.7 + Math.sin(t * 5) * 0.1 : -swing * 0.75 - 0.1 + sway;
  const armR = giving ? -0.25 : angry ? -0.7 - Math.sin(t * 5) * 0.1 : swing * 0.75 + 0.1 - sway;
  const legL = sitting ? 1.35 : swing * 0.55;
  const legR = sitting ? 1.35 : -swing * 0.55;

  const blink = frame % 104 < 5;
  const talk = speaking ? 0.35 + Math.abs(Math.sin(frame * 0.5)) * 0.9 : 0.28;
  const brow = angry ? -0.3 : speaking ? -0.07 : 0.03;
  const nod = speaking ? Math.sin(frame * 0.32) * 0.03 : 0;
  const turn = headTurn + (speaking ? Math.sin(frame * 0.22) * 0.09 : Math.sin(frame * 0.08) * 0.05);

  const hipY = sitting ? 0.36 : 0.58;
  const bodyScale = chubby;
  const drop = sitting ? 0.24 : 0;

  return (
    <group position={[position[0], position[1], position[2]]} rotation={[0, rotation, 0]} scale={scale}>
      <mesh position={[0, 0.012, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[sitting ? 0.42 : 0.5, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.16} />
      </mesh>
      <group position={[0, hipY, 0]}>
        <group rotation={[legL, 0, 0]}>
          <mesh position={[0, -0.245, 0]}>
            <capsuleGeometry args={[0.088, 0.3, 6, 12]} />
            <meshStandardMaterial color={pants} roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.535, 0.05]}>
            <boxGeometry args={[0.16, 0.09, 0.26]} />
            <meshStandardMaterial color="#242a32" roughness={0.8} />
          </mesh>
        </group>
        <group position={[0.24 * bodyScale, 0, 0]} rotation={[legR, 0, 0]}>
          <mesh position={[0, -0.245, 0]}>
            <capsuleGeometry args={[0.088, 0.3, 6, 12]} />
            <meshStandardMaterial color={pants} roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.535, 0.05]}>
            <boxGeometry args={[0.16, 0.09, 0.26]} />
            <meshStandardMaterial color="#242a32" roughness={0.8} />
          </mesh>
        </group>
        <group position={[-0.24 * bodyScale, 0, 0]} rotation={[legR, 0, 0]}>
          <mesh position={[0, -0.245, 0]}>
            <capsuleGeometry args={[0.088, 0.3, 6, 12]} />
            <meshStandardMaterial color={pants} roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.535, 0.05]}>
            <boxGeometry args={[0.16, 0.09, 0.26]} />
            <meshStandardMaterial color="#242a32" roughness={0.8} />
          </mesh>
        </group>
        <group position={[0.24 * bodyScale, 0, 0]} rotation={[legL, 0, 0]}>
          <mesh position={[0, -0.245, 0]}>
            <capsuleGeometry args={[0.088, 0.3, 6, 12]} />
            <meshStandardMaterial color={pants} roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.535, 0.05]}>
            <boxGeometry args={[0.16, 0.09, 0.26]} />
            <meshStandardMaterial color="#242a32" roughness={0.8} />
          </mesh>
        </group>
      </group>

      <mesh position={[0, 0.9 - drop + breathe, 0]} scale={[0.37 * bodyScale, 0.35 * bodyScale, 0.31 * bodyScale]}>
        <sphereGeometry args={[1, 22, 18]} />
        <meshStandardMaterial color={shirt} roughness={0.82} />
      </mesh>

      <mesh position={[0, 0.72 - drop + breathe, 0.03]} scale={[0.34 * bodyScale, 0.26 * bodyScale, 0.29 * bodyScale]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshStandardMaterial color={shirt} roughness={0.82} />
      </mesh>

      <mesh position={[0, 1.27 - drop, 0]}>
        <cylinderGeometry args={[0.088, 0.105, 0.16, 14]} />
        <meshStandardMaterial color={skin} roughness={0.68} />
      </mesh>

      <group position={[0, 1.34 - drop, 0]} rotation={[0, turn, 0]}>
        <mesh position={[0, 0.31 + nod, 0]} scale={[1, 0.98, 0.97]}>
          <sphereGeometry args={[0.3, 24, 20]} />
          <meshStandardMaterial color={skin} roughness={0.6} />
        </mesh>

        <mesh position={[0, 0.29 + nod, -0.03]} scale={[1.03, 0.66, 1.03]}>
          <sphereGeometry args={[0.305, 22, 16]} />
          <meshStandardMaterial color={hair} roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.455 + nod, 0.14]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[0.28, 0.075, 0.12]} />
          <meshStandardMaterial color={hair} roughness={0.88} />
        </mesh>

        {[-0.265, 0.265].map((x) => (
          <mesh key={x} position={[x, 0.31 + nod, 0]} scale={[0.55, 1, 1]}>
            <sphereGeometry args={[0.062, 12, 10]} />
            <meshStandardMaterial color={skin} roughness={0.6} />
          </mesh>
        ))}

        {[-0.098, 0.098].map((x) => (
          <group key={x} position={[x, 0.34 + nod, 0.222]}>
            <mesh scale={[1, blink ? 0.1 : 1, 1]}>
              <sphereGeometry args={[0.075, 16, 12]} />
              <meshStandardMaterial color="#fbf7f2" roughness={0.32} />
            </mesh>
            <mesh position={[0, 0, 0.041]} scale={[1, blink ? 0.1 : 1, 1]}>
              <sphereGeometry args={[0.038, 12, 10]} />
              <meshStandardMaterial color="#2a1f1a" roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.011, 0.058]} scale={[1, blink ? 0.1 : 1, 1]}>
              <sphereGeometry args={[0.012, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}

        {[-0.098, 0.098].map((x) => (
          <mesh key={`b${x}`} position={[x, 0.432 + nod, 0.203]} rotation={[0, 0, brow * (x > 0 ? -1 : 1)]}>
            <boxGeometry args={[0.092, 0.02, 0.018]} />
            <meshStandardMaterial color={hair} />
          </mesh>
        ))}

        <mesh position={[0, 0.29 + nod, 0.245]}>
          <sphereGeometry args={[0.03, 10, 8]} />
          <meshStandardMaterial color="#c98560" roughness={0.7} />
        </mesh>

        <mesh position={[0, 0.215 + nod, 0.235]} scale={[1, talk, 1]}>
          <boxGeometry args={[0.1, 0.045, 0.028]} />
          <meshStandardMaterial color="#7d3b32" roughness={0.55} />
        </mesh>

        {[-0.165, 0.165].map((x) => (
          <mesh key={`c${x}`} position={[x, 0.27 + nod, 0.185]} scale={[1, 0.68, 0.45]}>
            <sphereGeometry args={[0.055, 12, 10]} />
            <meshStandardMaterial color="#e08a7a" transparent opacity={0.4} />
          </mesh>
        ))}
      </group>

      <group position={[-0.34 * bodyScale, 1.16 - drop, 0]} rotation={[0, 0, armL]}>
        <mesh position={[0, -0.17, 0]}>
          <capsuleGeometry args={[0.078, 0.24, 6, 12]} />
          <meshStandardMaterial color={shirt} roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.36, 0]}>
          <sphereGeometry args={[0.08, 12, 10]} />
          <meshStandardMaterial color={skin} roughness={0.64} />
        </mesh>
      </group>

      <group position={[0.34 * bodyScale, 1.16 - drop, 0]} rotation={[0, 0, armR]}>
        <mesh position={[0, -0.17, 0]}>
          <capsuleGeometry args={[0.078, 0.24, 6, 12]} />
          <meshStandardMaterial color={shirt} roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.36, 0]}>
          <sphereGeometry args={[0.08, 12, 10]} />
          <meshStandardMaterial color={skin} roughness={0.64} />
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
  const pulse = 1 + Math.sin(frame * 0.14) * 0.1;
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} scale={pulse}>
      <ringGeometry args={[0.42, 0.56, 44]} />
      <meshBasicMaterial color={color} transparent opacity={0.45} />
    </mesh>
  );
};
