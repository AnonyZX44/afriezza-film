import {useEffect, useState} from "react";
import {AbsoluteFill, Audio, CalculateMetadataFunction, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import type {Caption} from "@remotion/captions";
import {elevenLabsTranscriptToCaptions} from "@remotion/elevenlabs";

export type ElevenProps = {
  audioFile: string;
  transcriptFile: string;
  captions: Caption[];
  durationInSeconds: number;
};

const loadTranscript = async (file: string): Promise<Caption[]> => {
  const res = await fetch(staticFile(file));
  if (!res.ok) {
    throw new Error(`${file} belum ada, jalankan scripts/tts.mjs dulu`);
  }
  const json = await res.json();
  return elevenLabsTranscriptToCaptions({transcript: json}).captions;
};

export const calculateElevenMetadata: CalculateMetadataFunction<ElevenProps> = async ({props}) => {
  const captions = await loadTranscript(props.transcriptFile);
  const last = captions[captions.length - 1];
  return {
    durationInFrames: Math.max(30, Math.ceil((last?.endMs ?? 3000) / 1000 * 30)),
    props: {...props, captions},
  };
};

export const Eleven: React.FC<ElevenProps> = ({audioFile, captions}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const [handle] = useState(() => delayRender("audio"));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    continueRender(handle);
  }, [handle]);

  const ms = (frame / fps) * 1000;
  const active = captions.find((c) => ms >= c.startMs && ms <= c.endMs);
  const spoken = captions.filter((c) => c.startMs <= ms).map((c) => c.text).join("");

  return (
    <AbsoluteFill style={{backgroundColor: "#08080c", fontFamily: "sans-serif"}}>
      {ready ? <Audio src={staticFile(audioFile)} /> : null}
      <AbsoluteFill style={{justifyContent: "center", alignItems: "center", padding: 80}}>
        <div style={{fontSize: 54, color: "#8ecbff", textAlign: "center", lineHeight: 1.25}}>
          {spoken.slice(-160)}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: "flex-end", alignItems: "center", paddingBottom: 90}}>
        <div
          style={{
            fontSize: 84,
            fontWeight: 800,
            color: active ? "#ffe066" : "#2a2a33",
            textShadow: "0 4px 24px rgba(0,0,0,0.8)",
          }}
        >
          {active?.text ?? "..."}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const elevenFallback = (file: string) => {
  const handle = delayRender(`transcript ${file}`);
  loadTranscript(file)
    .then(() => continueRender(handle))
    .catch((err) => cancelRender(err));
};
