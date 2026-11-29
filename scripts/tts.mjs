#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";

const KEY = process.env.ELEVENLABS_API_KEY;
const VOICE = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM";
const MODEL = process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2";
const OUT_DIR = process.env.OUT_DIR || "public/voice";

const text = process.argv.slice(2).join(" ").trim();
if (!text) {
  console.error('pakai: ELEVENLABS_API_KEY=xxx node scripts/tts.mjs "teks yang mau diucapkan"');
  process.exit(1);
}
if (!KEY) {
  console.error("ELEVENLABS_API_KEY belum diisi");
  process.exit(1);
}

const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "voice";

const res = await fetch(
  `https://api.elevenlabs.io/v1/text-to-speech/${VOICE}/with-timestamps?output_format=mp3_44100_128`,
  {
    method: "POST",
    headers: { "xi-api-key": KEY, "content-type": "application/json" },
    body: JSON.stringify({
      text,
      model_id: MODEL,
      voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.2, use_speaker_boost: true },
    }),
  }
);

if (!res.ok) {
  console.error(`elevenlabs ${res.status}: ${(await res.text()).slice(0, 400)}`);
  process.exit(1);
}

const data = await res.json();
await fs.mkdir(OUT_DIR, { recursive: true });

const audioPath = path.join(OUT_DIR, `${slug}.mp3`);
const alignPath = path.join(OUT_DIR, `${slug}.json`);

await fs.writeFile(audioPath, Buffer.from(data.audio_base64, "base64"));

const chars = [...text];
const starts = data.alignment.character_start_times_seconds;
const ends = data.alignment.character_end_times_seconds;
const words = [];
let buf = "";
let start = null;
chars.forEach((ch, i) => {
  if (ch.trim() === "" || /[.,!?;:]/.test(ch)) {
    if (buf) words.push({ text: buf, start, end: ends[i] ?? ends[ends.length - 1] });
    if (/[.,!?;:]/.test(ch) && words.length) words[words.length - 1].text += ch;
    buf = "";
    start = null;
    return;
  }
  if (start === null) start = starts[i];
  buf += ch;
});
if (buf) words.push({ text: buf, start, end: ends[ends.length - 1] });

const duration = ends[ends.length - 1];
await fs.writeFile(
  alignPath,
  JSON.stringify({ text, voice: VOICE, model: MODEL, duration, words, alignment: data.alignment }, null, 2)
);

console.log(`audio  ${audioPath}`);
console.log(`align  ${alignPath}`);
console.log(`durasi ${duration.toFixed(2)}s, ${words.length} kata`);
