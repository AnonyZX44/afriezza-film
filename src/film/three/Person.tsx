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
}) => {
  const frame = useCurrentFrame();
  const t = frame * speed + phase;

  const walking = pose === "walk";
  const sitting = pose === "sit";
  const giving = pose === "give";
  const angry = pose === "angry";

  const swing = walking ? Math.sin(t) * 0.55 : 0;
  const bob = walking ? Math.abs(Math.sin(t)) * 0.035 : Math.sin(t * 0.6) * 0.012;
  const armL = giving ? -1.75 : angry ? -0.75 + Math.sin(t * 5) * 0.12 : -swing * 0.8 - 0.12;
  const armR = giving ? -0.2 : angry ? -0.75 - Math.sin(t * 5) * 0.12 : swing * 0.8 + 0.12;
  const legL = sitting ? 1.45 : swing * 0.6;
  const legR = sitting ? 1.45 : -swing * 0.6;

  const blink = frame % 96 < 5;
  const talk = speaking ? 0.35 + Math.abs(Math.sin(frame * 0.55)) * 0.85 : 0.3;
  const brow = angry ? -0.28 : speaking ? -0.06 : 0.02;
  const headNod = speaking ? Math.sin(frame * 0.35) * 0.035 : 0;

  const belly = 0.34 * chubby;

  return (
    <group position={[position[0], position[1] + (sitting ? -0.3 : bob), position[2]]} rotation={[0, rotation, 0]} scale={scale}>
      <mesh position={[0, 1.72 + headNod, 0]} scale={[1, 0.97, 0.96]}>
        <sphereGeometry args={[0.3, 22, 18]} />
        <meshStandardMaterial color={skin} roughness={0.62} />
      </mesh>

      <mesh position={[-0.29, 1.72, 0]} scale={[0.6, 1, 1]}>
        <sphereGeometry args={[0.07, 12, 10]} />
        <meshStandardMaterial color={skin} roughness={0.62} />
      </mesh>
      <mesh position={[0.29, 1.72, 0]} scale={[0.6, 1, 1]}>
        <sphereGeometry args={[0.07, 12, 10]} />
        <meshStandardMaterial color={skin} roughness={0.62} />
      </mesh>

      <mesh position={[0, 1.82 + headNod, -0.03]} scale={[1.03, 0.72, 1.03]}>
        <sphereGeometry args={[0.305, 22, 16]} />
        <meshStandardMaterial color={hair} roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.86 + headNod, 0.16]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.34, 0.1, 0.14]} />
        <meshStandardMaterial color={hair} roughness={0.88} />
      </mesh>

      {[-0.105, 0.105].map((x) => (
        <group key={x} position={[x, 1.745 + headNod, 0.235]}>
          <mesh scale={[1, blink ? 0.12 : 1, 1]}>
            <sphereGeometry args={[0.072, 14, 12]} />
            <meshStandardMaterial color="#fbf7f2" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.045]} scale={[1, blink ? 0.12 : 1, 1]}>
            <sphereGeometry args={[0.037, 12, 10]} />
            <meshStandardMaterial color="#2a1f1a" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.012, 0.062]} scale={[1, blink ? 0.12 : 1, 1]}>
            <sphereGeometry args={[0.013, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}

      {[-0.105, 0.105].map((x) => (
        <mesh key={`b${x}`} position={[x, 1.845 + headNod, 0.225]} rotation={[0, 0, brow * (x > 0 ? -1 : 1)]}>
          <boxGeometry args={[0.1, 0.022, 0.02]} />
          <meshStandardMaterial color={hair} />
        </mesh>
      ))}

      <mesh position={[0, 1.675 + headNod, 0.27]}>
        <sphereGeometry args={[0.032, 10, 8]} />
        <meshStandardMaterial color="#c98560" roughness={0.7} />
      </mesh>

      <mesh position={[0, 1.585 + headNod, 0.255]} scale={[1, talk, 1]}>
        <boxGeometry args={[0.11, 0.05, 0.03]} />
        <meshStandardMaterial color="#7d3b32" roughness={0.55} />
      </mesh>

      {[-0.175, 0.175].map((x) => (
        <mesh key={`c${x}`} position={[x, 1.645 + headNod, 0.2]} scale={[1, 0.7, 0.5]}>
          <sphereGeometry args={[0.06, 12, 10]} />
          <meshStandardMaterial color="#e08a7a" transparent opacity={0.45} />
        </mesh>
      ))}

      <mesh position={[0, 1.46, 0]}>
        <cylinderGeometry args={[0.085, 0.1, 0.09, 12]} />
        <meshStandardMaterial color={skin} roughness={0.7} />
      </mesh>

      <mesh position={[0, 1.1, 0]} scale={[belly * 1.05, 1, belly * 0.92]}>
        <sphereGeometry args={[1, 22, 18]} />
        <meshStandardMaterial color={shirt} roughness={0.82} />
      </mesh>

      <mesh position={[0, 0.83, 0.02]} scale={[belly * 1.02, 0.62, belly * 0.95]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshStandardMaterial color={shirt} roughness={0.82} />
      </mesh>

      <group position={[-belly * 0.95, 1.24, 0]} rotation={[0, 0, armL]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.075, 0.26, 6, 12]} />
          <meshStandardMaterial color={shirt} roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.38, 0]}>
          <sphereGeometry args={[0.078, 12, 10]} />
          <meshStandardMaterial color={skin} roughness={0.65} />
        </mesh>
      </group>

      <group position={[belly * 0.95, 1.24, 0]} rotation={[0, 0, armR]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.075, 0.26, 6, 12]} />
          <meshStandardMaterial color={shirt} roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.38, 0]}>
          <sphereGeometry args={[0.078, 12, 10]} />
          <meshStandardMaterial color={skin} roughness={0.65} />
        </mesh>
      </group>

      <group position={[-0.12, 0.62, 0]} rotation={[legL, 0, 0]}>
        <mesh position={[0, -0.22, 0]}>
          <capsuleGeometry args={[0.088, 0.3, 6, 12]} />
          <meshStandardMaterial color={pants} roughness={0.88} />
        </mesh>
        <mesh position={[0, -0.44, 0.05]}>
          <boxGeometry args={[0.14, 0.08, 0.24]} />
          <meshStandardMaterial color="#242a32" roughness={0.8} />
        </mesh>
      </group>

      <group position={[0.12, 0.62, 0]} rotation={[legR, 0, 0]}>
        <mesh position={[0, -0.22, 0]}>
          <capsuleGeometry args={[0.088, 0.3, 6, 12]} />
          <meshStandardMaterial color={pants} roughness={0.88} />
        </mesh>
        <mesh position={[0, -0.44, 0.05]}>
          <boxGeometry args={[0.14, 0.08, 0.24]} />
          <meshStandardMaterial color="#242a32" roughness={0.8} />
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
