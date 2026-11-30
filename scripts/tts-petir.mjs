import fs from "node:fs";
import path from "node:path";

const KEY = process.env.ELEVENLABS_API_KEY;
const VOICE = process.env.PETIR_VOICE ?? "hpp4J3VqNfWAUOO0d1Us";
const ROOT = path.resolve("public/petir");
const text = fs.readFileSync(path.join(ROOT, "narasi.txt"), "utf8").replace(/\s+/g, " ").trim();

const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}/with-timestamps?output_format=mp3_44100_128`, {
  method: "POST",
  headers: { "xi-api-key": KEY, "Content-Type": "application/json" },
  body: JSON.stringify({ text, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.55, similarity_boost: 0.75, style: 0.15, use_speaker_boost: true } }),
});
if (!res.ok) {
  console.error(res.status, (await res.text()).slice(0, 400));
  process.exit(1);
}
const j = await res.json();
fs.writeFileSync(path.join(ROOT, "voice.mp3"), Buffer.from(j.audio_base64, "base64"));

const chars = j.alignment.characters ?? [];
const starts = j.alignment.character_start_times_seconds ?? [];
const ends = j.alignment.character_end_times_seconds ?? [];
const words = [];
let cur = "", t0 = 0, t1 = 0;
chars.forEach((c, i) => {
  if (/\s/.test(c)) {
    if (cur) words.push({ w: cur, s: +t0.toFixed(3), e: +t1.toFixed(3) });
    cur = ""; t0 = 0; t1 = 0;
  } else {
    if (!cur) t0 = starts[i];
    cur += c; t1 = ends[i];
  }
});
if (cur) words.push({ w: cur, s: +t0.toFixed(3), e: +t1.toFixed(3) });
const duration = words.length ? words[words.length - 1].e : 0;
fs.writeFileSync(path.join(ROOT, "words.json"), JSON.stringify({ duration, words }, null, 1));
console.log(JSON.stringify({ bytes: fs.statSync(path.join(ROOT, "voice.mp3")).size, words: words.length, duration, first: words.slice(0, 6) }));
