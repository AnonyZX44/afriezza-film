import React from "react";
import {useCurrentFrame} from "remotion";

export const Ground: React.FC<{color?: string; y?: number}> = ({color = "#1b2230", y = 0}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow={false}>
    <planeGeometry args={[80, 80]} />
    <meshStandardMaterial color={color} roughness={0.95} />
  </mesh>
);

export const Building: React.FC<{
  position: [number, number, number];
  size?: [number, number, number];
  color?: string;
  window?: string;
}> = ({position, size = [2, 6, 2], color = "#232c3d", window = "#ffd98a"}) => {
  const [w, h, d] = size;
  const rows = Math.max(2, Math.floor(h / 1.2));
  const cols = Math.max(1, Math.floor(w / 0.8));
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 3 === 0) continue;
      cells.push(
        <mesh key={`${r}-${c}`} position={[-w / 2 + 0.35 + c * 0.8, -h / 2 + 0.7 + r * 1.2, d / 2 + 0.01]}>
          <planeGeometry args={[0.3, 0.45]} />
          <meshBasicMaterial color={window} transparent opacity={0.55} />
        </mesh>
      );
    }
  }
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      {cells}
    </group>
  );
};

export const Lamp: React.FC<{position: [number, number, number]; color?: string}> = ({
  position,
  color = "#ffb457",
}) => (
  <group position={position}>
    <mesh position={[0, 1.9, 0]}>
      <cylinderGeometry args={[0.05, 0.06, 3.8, 8]} />
      <meshStandardMaterial color="#2b323c" />
    </mesh>
    <mesh position={[0.35, 3.8, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.04, 0.04, 0.8, 8]} />
      <meshStandardMaterial color="#2b323c" />
    </mesh>
    <mesh position={[0.7, 3.72, 0]}>
      <sphereGeometry args={[0.16, 12, 12]} />
      <meshBasicMaterial color={color} />
    </mesh>
    <pointLight position={[0.7, 3.6, 0]} intensity={9} distance={9} color={color} />
  </group>
);

export const Rain: React.FC<{count?: number; area?: number; color?: string}> = ({
  count = 140,
  area = 14,
  color = "#9fc7ff",
}) => {
  const frame = useCurrentFrame();
  const drops: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const seed = i * 12.9898;
    const x = ((Math.sin(seed) * 43758.5453) % 1) * area - area / 2;
    const z = ((Math.cos(seed * 1.7) * 24634.6345) % 1) * area - area / 2;
    const speed = 0.35 + ((i % 7) / 7) * 0.3;
    const y = 8 - ((frame * speed + (i % 23) * 0.4) % 8);
    drops.push(
      <mesh key={i} position={[x, y, z]}>
        <boxGeometry args={[0.012, 0.28, 0.012]} />
        <meshBasicMaterial color={color} transparent opacity={0.45} />
      </mesh>
    );
  }
  return <group>{drops}</group>;
};

export const Cart: React.FC<{position: [number, number, number]; rotation?: number; lit?: boolean}> = ({
  position,
  rotation = 0,
  lit = true,
}) => (
  <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.55, 0]}>
      <boxGeometry args={[1.6, 0.7, 0.9]} />
      <meshStandardMaterial color="#8a5a2b" roughness={0.85} />
    </mesh>
    <mesh position={[0, 1.0, 0]}>
      <boxGeometry args={[1.7, 0.08, 1.0]} />
      <meshStandardMaterial color="#c98f4f" />
    </mesh>
    <mesh position={[0, 1.55, -0.1]} rotation={[-0.25, 0, 0]}>
      <boxGeometry args={[1.8, 0.06, 1.1]} />
      <meshStandardMaterial color="#c0392b" />
    </mesh>
    {[-0.6, 0.6].map((x) => (
      <mesh key={x} position={[x, 0.22, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.08, 12]} />
        <meshStandardMaterial color="#1b1f26" />
      </mesh>
    ))}
    {lit ? <pointLight position={[0, 1.5, 0.4]} intensity={5} distance={5} color="#ffc978" /> : null}
  </group>
);

export const Angkot: React.FC<{position: [number, number, number]; rotation?: number}> = ({
  position,
  rotation = 0,
}) => (
  <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.75, 0]}>
      <boxGeometry args={[3.4, 1.2, 1.5]} />
      <meshStandardMaterial color="#2f7d6b" roughness={0.7} />
    </mesh>
    <mesh position={[0.4, 1.5, 0]}>
      <boxGeometry args={[2.2, 0.45, 1.45]} />
      <meshStandardMaterial color="#3a917c" roughness={0.7} />
    </mesh>
    {[-1.1, 0.2, 1.2].map((x) => (
      <mesh key={x} position={[x, 1.15, 0.76]}>
        <planeGeometry args={[0.7, 0.5]} />
        <meshStandardMaterial color="#0f1a22" emissive="#0f1a22" />
      </mesh>
    ))}
    {[-1.1, 1.1].map((x) => (
      <mesh key={x} position={[x, 0.32, 0.8]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.16, 14]} />
        <meshStandardMaterial color="#14171c" />
      </mesh>
    ))}
  </group>
);

export const Bridge: React.FC = () => (
  <group>
    <mesh position={[0, 7.5, -6]}>
      <boxGeometry args={[26, 1.1, 9]} />
      <meshStandardMaterial color="#2a3140" roughness={0.95} />
    </mesh>
    {[-7, -2.5, 2.5, 7].map((x) => (
      <mesh key={x} position={[x, 4, -2]}>
        <boxGeometry args={[0.7, 6, 0.7]} />
        <meshStandardMaterial color="#242b38" />
      </mesh>
    ))}
    <mesh position={[0, 3.2, -5.6]}>
      <boxGeometry args={[12, 0.25, 2.2]} />
      <meshStandardMaterial color="#1d2430" />
    </mesh>
  </group>
);

export const Boxes: React.FC<{position: [number, number, number]; count?: number}> = ({
  position,
  count = 6,
}) => {
  const items: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / 3);
    const col = i % 3;
    items.push(
      <mesh key={i} position={[col * 0.34 - 0.34, 0.06 + row * 0.14, (i % 2) * 0.1]}>
        <boxGeometry args={[0.3, 0.12, 0.22]} />
        <meshStandardMaterial color="#f2e7c9" roughness={0.9} />
      </mesh>
    );
  }
  return <group position={position}>{items}</group>;
};

export const Crowd: React.FC<{position: [number, number, number]; count?: number; color?: string}> = ({
  position,
  count = 5,
  color = "#20262f",
}) => {
  const frame = useCurrentFrame();
  const items: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const x = (i - count / 2) * 0.75 + Math.sin(i * 3.1) * 0.2;
    const y = Math.abs(Math.sin(frame * 0.05 + i)) * 0.02;
    items.push(
      <group key={i} position={[x, y, Math.cos(i * 2.3) * 0.4]}>
        <mesh position={[0, 0.85, 0]}>
          <capsuleGeometry args={[0.16, 0.5, 4, 8]} />
          <meshStandardMaterial color={color} roughness={0.95} />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <sphereGeometry args={[0.15, 12, 10]} />
          <meshStandardMaterial color={color} roughness={0.95} />
        </mesh>
      </group>
    );
  }
  return <group position={position}>{items}</group>;
};
