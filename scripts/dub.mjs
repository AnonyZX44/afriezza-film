#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";

const KEY = process.env.ELEVENLABS_API_KEY || (await fs.readFile(".env", "utf8")).match(/ELEVENLABS_API_KEY=(.+)/)?.[1]?.trim();
const MODEL = process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2";
const SCRIPT = process.env.SCRIPT || "film/script.json";
const OUT = "public/film/audio";
const GAP_LINE = 350;
const GAP_SCENE = 1800;

if (!KEY) {
  console.error("ELEVENLABS_API_KEY belum ada");
  process.exit(1);
}

const script = JSON.parse(await fs.readFile(SCRIPT, "utf8"));
await fs.mkdir(OUT, { recursive: true });

let cached = new Map();
try {
  const prev = JSON.parse(await fs.readFile("public/film/manifest.json", "utf8"));
  for (const s of prev.scenes) for (const l of s.lines) cached.set(l.id, l.durationMs);
} catch {}

const tts = async (voice, text) => {
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": KEY, "content-type": "application/json" },
      body: JSON.stringify({
        text,
        model_id: MODEL,
        voice_settings: { stability: 0.42, similarity_boost: 0.82, style: 0.28, use_speaker_boost: true },
      }),
    }
  );
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`);
  return res.json();
};

const scenes = new Map();
let cursor = 0;
let chars = 0;

for (const line of script.lines) {
  const voice = script.voices[line.speaker];
  const file = `${line.id}.mp3`;
  const target = path.join(OUT, file);
  let durMs = cached.get(line.id);

  const exists = await fs.stat(target).then((s) => s.size > 0).catch(() => false);
  if (!exists || !durMs) {
    const data = await tts(voice, line.text);
    await fs.writeFile(target, Buffer.from(data.audio_base64, "base64"));
    const ends = data.alignment.character_end_times_seconds;
    durMs = Math.round((ends[ends.length - 1] ?? 0) * 1000);
  }

  const scene = line.scene;
  if (!scenes.has(scene)) scenes.set(scene, { index: scene, lines: [] });
  const bucket = scenes.get(scene);

  bucket.lines.push({
    id: line.id,
    speaker: line.speaker,
    text: line.text,
    file: `film/audio/${file}`,
    startMs: cursor,
    endMs: cursor + durMs,
    durationMs: durMs,
  });

  cursor += durMs + GAP_LINE;
  chars += line.text.length;
  console.log(`${line.id.padEnd(6)} ${String(durMs).padStart(6)}ms  ${line.speaker.padEnd(9)} ${line.text.slice(0, 40)}`);
}

const sceneList = [...scenes.values()].sort((a, b) => a.index - b.index);
for (const s of sceneList) {
  s.startMs = s.lines[0].startMs;
  s.endMs = s.lines[s.lines.length - 1].endMs + GAP_SCENE;
}
for (let i = 0; i < sceneList.length - 1; i++) {
  sceneList[i].endMs = sceneList[i + 1].startMs;
}

const manifest = {
  title: script.title,
  fps: 30,
  durationMs: sceneList[sceneList.length - 1].endMs,
  scenes: sceneList,
};

await fs.writeFile("public/film/manifest.json", JSON.stringify(manifest, null, 2));
console.log(`\nkarakter ${chars}, durasi ${(manifest.durationMs / 1000).toFixed(1)}s, scene ${sceneList.length}`);
