import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const outDir = path.resolve(
  outIdx !== -1 ? args[outIdx + 1] : path.join(process.cwd(), 'public', 'sfx')
);
fs.mkdirSync(outDir, { recursive: true });

const SAMPLE_RATE = 44100;

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(outDir, filename), buffer);
}

// 1. Crisp macOS trackpad click (~32ms)
{
  const len = Math.floor(SAMPLE_RATE * 0.032);
  const s = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 210);
    s[i] = (Math.sin(2 * Math.PI * 1450 * t) * 0.55 + Math.sin(2 * Math.PI * 3100 * t) * 0.25) * env * 0.75;
  }
  writeWav('click.wav', s);
}

// 2. Soft switch toggle pop (~60ms)
{
  const len = Math.floor(SAMPLE_RATE * 0.06);
  const s = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 85) * Math.min(1, t * 500);
    s[i] = Math.sin(2 * Math.PI * (520 + t * 5200) * t) * env * 0.7;
  }
  writeWav('toggle.wav', s);
}

// 3. Silky airy camera whoosh (~280ms low-passed noise)
{
  const len = Math.floor(SAMPLE_RATE * 0.28);
  const s = new Float32Array(len);
  let lp1 = 0;
  let lp2 = 0;
  let seed = 1234567;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };
  for (let i = 0; i < len; i++) {
    const norm = i / len;
    const env = Math.sin(Math.PI * norm) ** 1.6;
    const alpha = 0.045 + 0.075 * Math.sin(Math.PI * norm);
    const n = rand();
    lp1 += alpha * (n - lp1);
    lp2 += alpha * (lp1 - lp2);
    s[i] = lp2 * env * 1.4;
  }
  writeWav('whoosh.wav', s);
}

// 4. Crystal two-note completion chime (~480ms)
{
  const len = Math.floor(SAMPLE_RATE * 0.48);
  const s = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const env1 = Math.exp(-t * 9.5) * Math.min(1, t * 250);
    const n1 = Math.sin(2 * Math.PI * 880 * t) * 0.42 + Math.sin(2 * Math.PI * 1760 * t) * 0.14;
    let n2 = 0;
    if (t > 0.085) {
      const t2 = t - 0.085;
      const env2 = Math.exp(-t2 * 8.0) * Math.min(1, t2 * 250);
      n2 = (Math.sin(2 * Math.PI * 1318.5 * t2) * 0.44 + Math.sin(2 * Math.PI * 2637 * t2) * 0.12) * env2;
    }
    s[i] = (n1 * env1 + n2) * 0.72;
  }
  writeWav('success.wav', s);
}

console.log(`Generated 4 tactile WAV sound effects in ${outDir}`);
