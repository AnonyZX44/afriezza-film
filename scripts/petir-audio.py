import math, random, struct, subprocess, os

RATE = 48000
SRC = "public/petir/voice.mp3"
OUT = "public/petir/mix.wav"

raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", SRC, "-f", "s16le", "-ac", "1", "-ar", str(RATE), "-"])
voice = struct.unpack("<%dh" % (len(raw) // 2), raw)
N = len(voice)

random.seed(7)
rain = [0.0] * N
wind = [0.0] * N
lp = 0.0
lp2 = 0.0
for i in range(N):
    fade = min(1.0, max(0.0, (i / RATE - 3.5) / 3.5))
    w = random.uniform(-1, 1)
    lp += 0.22 * (w - lp)
    hp = w - lp
    rain[i] = (hp * 0.55 + lp * 0.12) * fade
    lp2 += 0.004 * (random.uniform(-1, 1) - lp2)
    wind[i] = lp2

FLASHES = [26.703, 58.4, 81.444, 104.6, 110.4]
THUNDERS = [32.3, 36.8, 61.5, 87.3, 93.9, 105.4, 111.2, 116.0]
DIST = [3, 5, 4, 5, 7, 6, 5, 8]

def add(buf, start, samples):
    s = int(start * RATE)
    n = min(len(samples), N - s)
    for i in range(max(0, n)):
        buf[s + i] += samples[i]

crack = []
for t in FLASHES:
    dur = 0.9
    m = int(dur * RATE)
    seg = []
    hpf = 0.0
    for i in range(m):
        x = random.uniform(-1, 1)
        hpf += 0.5 * (x - hpf)
        env = math.exp(-3.2 * i / RATE) * (1 - math.exp(-90 * i / RATE))
        seg.append((x - hpf) * env * 0.9)
    crack.append(seg)

for k, (t, d) in enumerate(zip(THUNDERS, DIST)):
    dur = 4.5 + d * 0.25
    m = int(dur * RATE)
    seg = []
    f0 = 78 - d * 3
    low = 0.0
    for i in range(m):
        tt = i / RATE
        x = random.uniform(-1, 1)
        low += 0.02 * (x - low)
        rumble = math.sin(2 * math.pi * (f0 - 8 * math.sin(tt * 0.9)) * tt) * 0.55 + low * 2.2
        env = (1 - math.exp(-30 * tt)) * math.exp(-tt / (1.4 + d * 0.22))
        seg.append(rumble * env * (0.75 / (1 + d * 0.08)))
    add(rain, t, seg)

gain_rain = 0.14
gain_wind = 0.22
out = []
for i in range(N):
    lfo = 0.55 + 0.45 * math.sin(2 * math.pi * 0.07 * i / RATE + 1.1)
    v = voice[i] / 32768.0
    s = v * 0.92 + rain[i] * gain_rain + wind[i] * gain_wind * lfo
    out.append(s)

peak = max(1e-9, max(abs(x) for x in out))
k = min(1.0, 0.94 / peak)
with open(OUT, "wb") as f:
    f.write(b"RIFF")
    data = b"".join(struct.pack("<h", int(max(-1, min(1, x * k)) * 32767)) for x in out)
    f.write(struct.pack("<I", 36 + len(data)))
    f.write(b"WAVEfmt ")
    f.write(struct.pack("<IHHIIHH", 16, 1, 1, RATE, RATE * 2, 2, 16))
    f.write(b"data")
    f.write(struct.pack("<I", len(data)))
    f.write(data)

print({"seconds": round(N / RATE, 3), "bytes": os.path.getsize(OUT), "peak_gain": round(k, 3)})
