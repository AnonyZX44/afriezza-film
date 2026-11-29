import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import type {Line} from "./scenes";

const SPEAKER: Record<string, {label: string; color: string}> = {
  narator: {label: "NARATOR", color: "#ffd166"},
  afriezza: {label: "AFRIEZZA", color: "#7fd1ff"},
  sari: {label: "BU SARI", color: "#ff9f6b"},
  darto: {label: "PAK DARTO", color: "#9ef0c8"},
  roy: {label: "BANG ROY", color: "#b8a6ff"},
  linda: {label: "BU LINDA", color: "#ff9ecb"},
  preman: {label: "PREMAN", color: "#ff6b6b"},
};

export const Subtitles: React.FC<{lines: Line[]}> = ({lines}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = (frame / fps) * 1000;

  const active = lines.find((l) => ms >= l.startMs - 120 && ms <= l.endMs + 260);
  if (!active) return null;

  const meta = SPEAKER[active.speaker] ?? {label: active.speaker.toUpperCase(), color: "#ffffff"};
  const isNarrator = active.speaker === "narator";

  return (
    <AbsoluteFill style={{justifyContent: "flex-end", alignItems: "center", paddingBottom: 64}}>
      <div
        style={{
          maxWidth: 1560,
          padding: "18px 34px 22px",
          borderRadius: 18,
          background: "rgba(6,10,18,0.72)",
          border: `2px solid ${meta.color}55`,
          boxShadow: "0 12px 40px rgba(0,0,0,0.55)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: "sans-serif",
            fontSize: 22,
            letterSpacing: 4,
            fontWeight: 700,
            color: meta.color,
            marginBottom: 8,
          }}
        >
          {meta.label}
        </div>
        <div
          style={{
            fontFamily: "sans-serif",
            fontSize: isNarrator ? 44 : 48,
            lineHeight: 1.25,
            fontWeight: isNarrator ? 600 : 700,
            color: "#f4f7fb",
            textShadow: "0 2px 12px rgba(0,0,0,0.8)",
          }}
        >
          {active.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
