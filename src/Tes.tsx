import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";

export const Tes: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 90], [-300, 1280], {extrapolateRight: "clamp"});
  const o = interpolate(frame, [0, 20, 70, 90], [0, 1, 1, 0]);

  return (
    <AbsoluteFill style={{backgroundColor: "#0b0b0f", justifyContent: "center"}}>
      <div
        style={{
          transform: `translateX(${x}px)`,
          opacity: o,
          fontSize: 92,
          fontWeight: 800,
          color: "#7cf",
          fontFamily: "sans-serif",
          whiteSpace: "nowrap",
        }}
      >
        remotion jalan
      </div>
    </AbsoluteFill>
  );
};
