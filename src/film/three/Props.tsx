import React from "react";
import {useCurrentFrame} from "remotion";

export const Ground: React.FC<{color?: string; y?: number}> = ({color = "#8d9aa6", y = 0}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
    <planeGeometry args={[90, 90]} />
    <meshStandardMaterial color={color} roughness={0.95} />
  </mesh>
);

export const Road: React.FC<{y?: number}> = ({y = 0.01}) => (
  <group position={[0, y, -4.5]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[60, 5]} />
      <meshStandardMaterial color="#4c5560" roughness={1} />
    </mesh>
    {Array.from({length: 12}).map((_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-26 + i * 4.6, 0.01, 0]}>
        <planeGeometry args={[2.2, 0.18]} />
        <meshBasicMaterial color="#e8eef4" />
      </mesh>
    ))}
  </group>
);

export const Building: React.FC<{
  position: [number, number, number];
  size?: [number, number, number];
  color?: string;
  window?: string;
}> = ({position, size = [2, 6, 2], color = "#d8e2ec", window = "#7fa8c9"}) => {
  const [w, h, d] = size;
  const rows = Math.max(2, Math.floor(h / 1.3));
  const cols = Math.max(1, Math.floor(w / 0.9));
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push(
        <mesh key={`${r}-${c}`} position={[-w / 2 + 0.42 + c * 0.9, -h / 2 + 0.8 + r * 1.3, d / 2 + 0.02]}>
          <planeGeometry args={[0.4, 0.55]} />
          <meshStandardMaterial color={window} emissive={window} emissiveIntensity={0.15} />
        </mesh>
      );
    }
  }
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      <mesh position={[0, h / 2 + 0.06, 0]}>
        <boxGeometry args={[w + 0.12, 0.12, d + 0.12]} />
        <meshStandardMaterial color="#b9c6d4" />
      </mesh>
      {cells}
    </group>
  );
};

export const Tree: React.FC<{position: [number, number, number]; scale?: number; leaf?: string}> = ({
  position,
  scale = 1,
  leaf = "#4f9b5f",
}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.7, 0]}>
      <cylinderGeometry args={[0.09, 0.13, 1.4, 8]} />
      <meshStandardMaterial color="#7b5a3a" />
    </mesh>
    <mesh position={[0, 1.55, 0]}>
      <sphereGeometry args={[0.62, 14, 12]} />
      <meshStandardMaterial color={leaf} roughness={0.9} />
    </mesh>
    <mesh position={[-0.35, 1.25, 0.15]}>
      <sphereGeometry args={[0.4, 12, 10]} />
      <meshStandardMaterial color={leaf} roughness={0.9} />
    </mesh>
    <mesh position={[0.36, 1.3, -0.1]}>
      <sphereGeometry args={[0.44, 12, 10]} />
      <meshStandardMaterial color={leaf} roughness={0.9} />
    </mesh>
  </group>
);

export const Car: React.FC<{
  position: [number, number, number];
  rotation?: number;
  body?: string;
  speed?: number;
}> = ({position, rotation = 0, body = "#e2574c", speed = 0}) => {
  const frame = useCurrentFrame();
  const x = position[0] + frame * speed;
  return (
    <group position={[x, position[1], position[2] - 7]} rotation={[0, rotation, 0]} scale={0.92}>
      <mesh position={[0, 0.52, 0]}>
        <boxGeometry args={[1.9, 0.55, 0.95]} />
        <meshStandardMaterial color={body} roughness={0.5} metalness={0.15} />
      </mesh>
      <mesh position={[-0.1, 0.9, 0]}>
        <boxGeometry args={[1.0, 0.45, 0.85]} />
        <meshStandardMaterial color={body} roughness={0.45} />
      </mesh>
      <mesh position={[-0.1, 0.92, 0.44]}>
        <planeGeometry args={[0.8, 0.3]} />
        <meshStandardMaterial color="#bfe3f5" />
      </mesh>
      <mesh position={[-0.1, 0.92, -0.44]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.8, 0.3]} />
        <meshStandardMaterial color="#bfe3f5" />
      </mesh>
      {[-0.62, 0.62].map((wx) =>
        [-0.48, 0.48].map((wz) => (
          <mesh key={`${wx}${wz}`} position={[wx, 0.24, wz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.14, 12]} />
            <meshStandardMaterial color="#20242b" />
          </mesh>
        ))
      )}
    </group>
  );
};

export const Angkot: React.FC<{position: [number, number, number]; rotation?: number; body?: string}> = ({
  position,
  rotation = 0,
  body = "#2fa08a",
}) => (
  <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.78, 0]}>
      <boxGeometry args={[3.4, 1.25, 1.5]} />
      <meshStandardMaterial color={body} roughness={0.55} />
    </mesh>
    <mesh position={[0.3, 1.55, 0]}>
      <boxGeometry args={[2.4, 0.45, 1.45]} />
      <meshStandardMaterial color={body} roughness={0.5} />
    </mesh>
    {[-1.15, 0.1, 1.3].map((x) => (
      <mesh key={x} position={[x, 1.2, 0.76]}>
        <planeGeometry args={[0.72, 0.55]} />
        <meshStandardMaterial color="#bfe3f5" />
      </mesh>
    ))}
    {[-1.15, 1.15].map((x) => (
      <mesh key={x} position={[x, 0.32, 0.8]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.16, 14]} />
        <meshStandardMaterial color="#20242b" />
      </mesh>
    ))}
  </group>
);

export const Cart: React.FC<{position: [number, number, number]; rotation?: number; lit?: boolean}> = ({
  position,
  rotation = 0,
  lit = false,
}) => (
  <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.55, 0]}>
      <boxGeometry args={[1.6, 0.7, 0.9]} />
      <meshStandardMaterial color="#b9793d" roughness={0.85} />
    </mesh>
    <mesh position={[0, 1.0, 0]}>
      <boxGeometry args={[1.7, 0.08, 1.0]} />
      <meshStandardMaterial color="#e0b070" />
    </mesh>
    <mesh position={[0, 1.55, -0.1]} rotation={[-0.25, 0, 0]}>
      <boxGeometry args={[1.8, 0.06, 1.1]} />
      <meshStandardMaterial color="#e2574c" />
    </mesh>
    <mesh position={[0, 1.32, 0.42]}>
      <boxGeometry args={[1.5, 0.4, 0.06]} />
      <meshStandardMaterial color="#f6e7c8" />
    </mesh>
    {[-0.6, 0.6].map((x) => (
      <mesh key={x} position={[x, 0.22, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.08, 12]} />
        <meshStandardMaterial color="#2b3038" />
      </mesh>
    ))}
    {lit ? <pointLight position={[0, 1.5, 0.5]} intensity={6} distance={6} color="#ffd79a" /> : null}
  </group>
);

export const Stall: React.FC<{position: [number, number, number]; rotation?: number; color?: string}> = ({
  position,
  rotation = 0,
  color = "#3f8fd0",
}) => (
  <group position={position} rotation={[0, rotation, 0]}>
    {[-1.1, 1.1].map((x) =>
      [-0.7, 0.7].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 1.1, z]}>
          <cylinderGeometry args={[0.045, 0.045, 2.2, 6]} />
          <meshStandardMaterial color="#9aa6b2" />
        </mesh>
      ))
    )}
    <mesh position={[0, 2.1, 0]} rotation={[0, 0, 0]}>
      <boxGeometry args={[2.5, 0.08, 1.7]} />
      <meshStandardMaterial color={color} />
    </mesh>
    <mesh position={[0, 0.85, 0]}>
      <boxGeometry args={[2.3, 0.12, 1.5]} />
      <meshStandardMaterial color="#d9c39a" />
    </mesh>
    {[-0.6, 0, 0.6].map((x) => (
      <mesh key={x} position={[x, 1.02, 0.2]}>
        <boxGeometry args={[0.45, 0.22, 0.35]} />
        <meshStandardMaterial color="#e9b45f" />
      </mesh>
    ))}
  </group>
);

export const Bunting: React.FC<{position: [number, number, number]; count?: number; span?: number}> = ({
  position,
  count = 12,
  span = 8,
}) => {
  const flags: React.ReactNode[] = [];
  const colors = ["#e2574c", "#f2b134", "#4aa3df", "#5ec27a", "#e07fb5"];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const x = -span / 2 + t * span;
    const y = Math.sin(t * Math.PI) * 0.5;
    flags.push(
      <mesh key={i} position={[x, y, 0]} rotation={[0, 0, 0]}>
        <planeGeometry args={[0.28, 0.34]} />
        <meshStandardMaterial color={colors[i % colors.length]} side={2} />
      </mesh>
    );
  }
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[span, 0.015, 0.015]} />
        <meshStandardMaterial color="#8b7355" />
      </mesh>
      {flags}
    </group>
  );
};

export const Crowd: React.FC<{
  position: [number, number, number];
  count?: number;
  spread?: number;
  colors?: string[];
  moving?: boolean;
}> = ({position, count = 6, spread = 3, colors = ["#e2574c", "#4aa3df", "#f2b134", "#5ec27a", "#a87fd0"], moving = true}) => {
  const frame = useCurrentFrame();
  const items: React.ReactNode[] = [];
  const step = Math.max(0.95, spread / Math.max(1, count));
  for (let i = 0; i < count; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const base = (i - (count - 1) / 2) * step;
    const x = moving ? base + Math.sin(frame * 0.02 + i) * 0.18 : base;
    const shirt = colors[i % colors.length];
    const legSwing = moving ? Math.sin(frame * 0.16 + i * 1.7) * 0.28 : 0;
    items.push(
      <group key={i} position={[x, 0, Math.cos(i * 1.9) * 0.45]} rotation={[0, dir * 0.35, 0]} scale={0.9 + (i % 3) * 0.04}>
        <group position={[0, 0.5, 0]}>
          <mesh position={[0, -0.21, 0]}>
            <capsuleGeometry args={[0.075, 0.24, 5, 10]} />
            <meshStandardMaterial color="#3a4652" />
          </mesh>
          <mesh position={[0, -0.46, 0.04]}>
            <boxGeometry args={[0.14, 0.08, 0.22]} />
            <meshStandardMaterial color="#242a32" />
          </mesh>
        </group>
        <group position={[0.14, 0.5, 0]} rotation={[legSwing, 0, 0]}>
          <mesh position={[0, -0.21, 0]}>
            <capsuleGeometry args={[0.075, 0.24, 5, 10]} />
            <meshStandardMaterial color="#3a4652" />
          </mesh>
          <mesh position={[0, -0.46, 0.04]}>
            <boxGeometry args={[0.14, 0.08, 0.22]} />
            <meshStandardMaterial color="#242a32" />
          </mesh>
        </group>
        <mesh position={[0, 0.82, 0]} scale={[0.31, 0.33, 0.27]}>
          <sphereGeometry args={[1, 18, 14]} />
          <meshStandardMaterial color={shirt} roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.17, 0]}>
          <cylinderGeometry args={[0.07, 0.085, 0.13, 12]} />
          <meshStandardMaterial color="#d99b6c" roughness={0.68} />
        </mesh>
        <mesh position={[0, 1.39, 0]} scale={[1, 0.97, 0.96]}>
          <sphereGeometry args={[0.22, 18, 14]} />
          <meshStandardMaterial color="#d99b6c" roughness={0.65} />
        </mesh>
        <mesh position={[0, 1.43, -0.03]} scale={[1.02, 0.64, 1.02]}>
          <sphereGeometry args={[0.225, 16, 12]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#241a15" : "#3a2a1e"} roughness={0.9} />
        </mesh>
        {[-0.075, 0.075].map((ex) => (
          <group key={ex} position={[ex, 1.4, 0.175]}>
            <mesh>
              <sphereGeometry args={[0.05, 12, 10]} />
              <meshStandardMaterial color="#fbf7f2" />
            </mesh>
            <mesh position={[0, 0, 0.032]}>
              <sphereGeometry args={[0.025, 10, 8]} />
              <meshStandardMaterial color="#2a1f1a" />
            </mesh>
          </group>
        ))}
        {[-0.29, 0.29].map((ax, ai) => (
          <group key={ax} position={[ax, 0.98, 0]} rotation={[0, 0, ai === 0 ? -0.15 - legSwing * 0.4 : 0.15 + legSwing * 0.4]}>
            <mesh position={[0, -0.14, 0]}>
              <capsuleGeometry args={[0.062, 0.2, 5, 10]} />
              <meshStandardMaterial color={shirt} />
            </mesh>
            <mesh position={[0, -0.29, 0]}>
              <sphereGeometry args={[0.065, 10, 8]} />
              <meshStandardMaterial color="#d99b6c" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 1.3, 0.185]}>
          <boxGeometry args={[0.06, 0.018, 0.018]} />
          <meshStandardMaterial color="#7d3b32" />
        </mesh>
      </group>
    );
  }
  return <group position={position}>{items}</group>;
};

export const Rain: React.FC<{count?: number; area?: number; color?: string}> = ({
  count = 120,
  area = 14,
  color = "#cfe4ff",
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
        <meshBasicMaterial color={color} transparent opacity={0.4} />
      </mesh>
    );
  }
  return <group>{drops}</group>;
};

export const Bridge: React.FC = () => (
  <group>
    <mesh position={[0, 7.5, -7]}>
      <boxGeometry args={[26, 1.1, 9]} />
      <meshStandardMaterial color="#b6c2ce" roughness={0.95} />
    </mesh>
    {[-7, -2.5, 2.5, 7].map((x) => (
      <mesh key={x} position={[x, 4, -3]}>
        <boxGeometry args={[0.8, 6, 0.8]} />
        <meshStandardMaterial color="#9fadb9" />
      </mesh>
    ))}
    <mesh position={[0, 3.2, -6.6]}>
      <boxGeometry args={[12, 0.25, 2.2]} />
      <meshStandardMaterial color="#8e9aa6" />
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
        <meshStandardMaterial color="#f7efd8" roughness={0.9} />
      </mesh>
    );
  }
  return <group position={position}>{items}</group>;
};

export const Lamp: React.FC<{position: [number, number, number]; color?: string}> = ({
  position,
  color = "#ffcf8a",
}) => (
  <group position={position}>
    <mesh position={[0, 1.9, 0]}>
      <cylinderGeometry args={[0.05, 0.06, 3.8, 8]} />
      <meshStandardMaterial color="#8b98a4" />
    </mesh>
    <mesh position={[0.35, 3.8, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.04, 0.04, 0.8, 8]} />
      <meshStandardMaterial color="#8b98a4" />
    </mesh>
    <mesh position={[0.7, 3.72, 0]}>
      <sphereGeometry args={[0.16, 12, 12]} />
      <meshBasicMaterial color={color} />
    </mesh>
    <pointLight position={[0.7, 3.6, 0]} intensity={5} distance={8} color={color} />
  </group>
);
