import React from "react";
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {FilmScene, Line, SceneData} from "./scenes";
import {Subtitles} from "./Subtitles";

export type FilmManifest = {
  title: string;
  fps: number;
  durationMs: number;
  scenes: SceneData[];
};

export type FilmProps = {manifest: FilmManifest};

const EMPTY: FilmManifest = {title: "", fps: 30, durationMs: 1000, scenes: []};

const loadManifest = async (): Promise<FilmManifest> => {
  const res = await fetch(staticFile("film/manifest.json"));
  if (!res.ok) throw new Error("film/manifest.json belum ada, jalankan scripts/dub.mjs");
  return res.json();
};

export const calculateFilmMetadata: CalculateMetadataFunction<FilmProps> = async () => {
  const manifest = await loadManifest();
  return {
    durationInFrames: Math.ceil((manifest.durationMs / 1000) * 90),
    fps: 90,
    props: {manifest},
  };
};

const TitleCard: React.FC<{title: string}> = ({title}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const opacity = interpolate(t, [0, 0.6, 3.6, 4.6], [0, 1, 1, 0], {extrapolateRight: "clamp"});
  if (opacity <= 0) return null;
  return (
    <AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 120, opacity}}>
      <div
        style={{
          padding: "26px 56px 30px",
          borderRadius: 22,
          background: "rgba(10,16,26,0.55)",
          border: "2px solid rgba(255,209,102,0.45)",
          textAlign: "center",
        }}
      >
        <div style={{fontFamily: "sans-serif", fontSize: 22, letterSpacing: 9, color: "#ffd166", marginBottom: 12}}>
          SEBUAH KISAH NYATA
        </div>
        <div
          style={{
            fontFamily: "sans-serif",
            fontSize: 74,
            fontWeight: 800,
            color: "#ffffff",
            textAlign: "center",
            textShadow: "0 6px 28px rgba(0,0,0,0.75)",
            lineHeight: 1.08,
          }}
        >
          {title}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const LessonCard: React.FC<{fromMs: number}> = ({fromMs}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const local = (ms - fromMs) / 1000;
  const opacity = interpolate(local, [0, 0.8, 5.6, 6.4], [0, 1, 1, 0], {extrapolateRight: "clamp"});
  if (opacity <= 0) return null;
  return (
    <AbsoluteFill style={{justifyContent: "center", alignItems: "center", opacity}}>
      <div
        style={{
          padding: "40px 64px",
          borderRadius: 24,
          background: "rgba(8,12,20,0.78)",
          border: "3px solid rgba(255,209,102,0.5)",
          textAlign: "center",
          maxWidth: 1400,
        }}
      >
        <div style={{fontFamily: "sans-serif", fontSize: 30, letterSpacing: 8, color: "#ffd166", marginBottom: 18}}>
          PELAJARAN
        </div>
        <div style={{fontFamily: "sans-serif", fontSize: 64, fontWeight: 800, color: "#ffffff", lineHeight: 1.2}}>
          Modal bukan uang.
          <br />
          Modal adalah kebiasaan kecil
          <br />
          yang tidak kamu hentikan.
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneFade: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const fade = Math.min(12, Math.floor(dur / 6));
  const opacity = interpolate(
    frame,
    [0, fade, dur - fade, dur],
    [1, 0, 0, 1],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"}
  );
  return <AbsoluteFill style={{backgroundColor: "#000", opacity}} />;
};

const allLines = (manifest: FilmManifest): Line[] => manifest.scenes.flatMap((s) => s.lines);

export const Film: React.FC<FilmProps> = ({manifest}) => {
  const {width, height, fps} = useVideoConfig();
  const lines = allLines(manifest);
  const lessonFrom = manifest.scenes[manifest.scenes.length - 1]?.lines.slice(-1)[0]?.startMs ?? 0;

  return (
    <AbsoluteFill style={{backgroundColor: "#05070c"}}>
      {manifest.scenes.map((scene) => {
        const from = Math.round((scene.startMs / 1000) * fps);
        const dur = Math.max(1, Math.round(((scene.endMs - scene.startMs) / 1000) * fps));
        return (
          <Sequence key={scene.index} from={from} durationInFrames={dur} name={`scene-${scene.index}`}>
            <ThreeCanvas
              width={width}
              height={height}
              camera={{fov: 42, near: 0.1, far: 100, position: [0, 1.9, 7.6]}}
              gl={{antialias: false, powerPreference: "low-power"}}
              style={{backgroundColor: "#05070c"}}
            >
              <FilmScene scene={scene} dur={dur} />
            </ThreeCanvas>
            <SceneFade dur={dur} />
          </Sequence>
        );
      })}

      {lines.map((line) => {
        const from = Math.round((line.startMs / 1000) * fps);
        return (
          <Sequence key={line.id} from={from} durationInFrames={Math.max(1, Math.round(((line.endMs - line.startMs) / 1000) * fps))}>
            <Audio src={staticFile(line.file)} />
          </Sequence>
        );
      })}

      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 46%, rgba(6,10,18,0.42) 100%)",
        }}
      />
      <Subtitles lines={lines} />
      <TitleCard title={manifest.title} />
      <LessonCard fromMs={lessonFrom} />
    </AbsoluteFill>
  );
};
