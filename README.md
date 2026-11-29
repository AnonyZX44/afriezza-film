# Afriezza: Dari Kolong Jembatan

Film pendek 4 menit, dibuat sepenuhnya dengan Remotion. 3D low-poly, delapan scene, dubbing ElevenLabs, subtitle dari alignment karakter.

## Isi

```
film/script.json          naskah, 55 baris, 7 karakter suara
scripts/dub.mjs           generate mp3 + manifest dari ElevenLabs
public/film/audio/        55 file suara
public/film/manifest.json timeline hasil hitungan durasi asli
src/film/scenes.tsx       8 scene 3D
src/film/three/           karakter dan properti low-poly
src/film/Subtitles.tsx    subtitle sinkron per baris
src/film/Film.tsx         komposisi utama
```

## Render

Lokal, Android:

```bash
node node_modules/@remotion/cli/remotion-cli.js render src/index.ts Film out/film.mp4 --concurrency=1
```

GitHub Actions, 4 vCPU:

```bash
gh workflow run render.yml -f composition=Film
gh run watch
gh run download -n Film -D out
```

Studio:

```bash
npx remotion studio
```

## Regenerate suara

```bash
ELEVENLABS_API_KEY=sk_... node scripts/dub.mjs
```

Baris yang mp3-nya sudah ada dilewat, jadi cuma baris baru yang makan kuota.

## Lisensi

Remotion butuh lisensi komersial kalau dipakai untuk produk berbayar. ElevenLabs free tier wajib atribusi dan tidak untuk komersial.
