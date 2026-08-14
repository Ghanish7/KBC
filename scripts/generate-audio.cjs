const fs = require('fs');
const path = require('path');

function createWavBuffer(samples, sampleRate = 22050) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  // RIFF descriptor
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);

  // fmt sub-chunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);  // PCM
  buffer.writeUInt16LE(1, 22);  // Mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);

  // data sub-chunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    const intSample = s < 0 ? s * 0x8000 : s * 0x7FFF;
    buffer.writeInt16LE(Math.floor(intSample), 44 + i * 2);
  }

  return buffer;
}

const SR = 22050;

function generateNote(freq, duration, type = 'sine', decay = true) {
  const count = Math.floor(SR * duration);
  const samples = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const t = i / SR;
    let wave = 0;
    const angle = 2 * Math.PI * freq * t;
    if (type === 'sine') {
      wave = Math.sin(angle);
    } else if (type === 'triangle') {
      wave = 2 * Math.abs(2 * (t * freq - Math.floor(t * freq + 0.5))) - 1;
    } else if (type === 'saw') {
      wave = 2 * (t * freq - Math.floor(t * freq + 0.5));
    } else if (type === 'square') {
      wave = Math.sin(angle) >= 0 ? 0.8 : -0.8;
    }

    const env = decay ? Math.exp(-3 * (i / count)) : 1;
    samples[i] = wave * env * 0.5;
  }
  return samples;
}

function concatenate(arrays) {
  let totalLength = arrays.reduce((acc, curr) => acc + curr.length, 0);
  let result = new Float32Array(totalLength);
  let offset = 0;
  for (let arr of arrays) {
    result.set(arr, offset);
    offset += arr.length;
  }
  return result;
}

function mix(arrays) {
  let maxLength = Math.max(...arrays.map(a => a.length));
  let result = new Float32Array(maxLength);
  for (let i = 0; i < maxLength; i++) {
    let sum = 0;
    for (let arr of arrays) {
      if (i < arr.length) sum += arr[i];
    }
    result[i] = sum / arrays.length;
  }
  return result;
}

// 1. Intro Fanfare (kaunbanegacrorepati_Ringtone.mp3)
const intro = concatenate([
  generateNote(261.63, 0.4, 'sine'), // C4
  generateNote(329.63, 0.4, 'sine'), // E4
  generateNote(392.00, 0.4, 'sine'), // G4
  generateNote(523.25, 1.2, 'triangle') // C5
]);

// 2. Question Suspense (kbc-question_Ringtone.mp3)
const question = mix([
  generateNote(130.81, 2.0, 'saw', false), // C3
  generateNote(196.00, 2.0, 'sine', false) // G3
]);

// 3. Lock Sound (lock.mp3)
const lock = mix([
  generateNote(880, 0.4, 'square'), // A5
  generateNote(1760, 0.4, 'sine')   // A6
]);

// 4. Correct Sound (correct.mp3)
const correct = concatenate([
  generateNote(523.25, 0.25, 'sine'), // C5
  generateNote(659.25, 0.25, 'sine'), // E5
  generateNote(783.99, 0.6, 'triangle') // G5
]);

// 5. Wrong Sound (wrong.mp3)
const wrong = mix([
  generateNote(150, 1.0, 'saw'),
  generateNote(158, 1.0, 'saw')
]);

// 6. Countdown Tick (countdown.mp3)
const countdown = generateNote(1000, 0.1, 'square');

// 7. Win Jackpot (win.mp3)
const win = concatenate([
  generateNote(523.25, 0.3, 'sine'),
  generateNote(659.25, 0.3, 'sine'),
  generateNote(783.99, 0.3, 'sine'),
  generateNote(1046.50, 1.5, 'triangle')
]);

// 8. Loss Sound (loss.mp3)
const loss = concatenate([
  generateNote(392.00, 0.4, 'sine'), // G4
  generateNote(349.23, 0.4, 'sine'), // F4
  generateNote(329.63, 0.4, 'sine'), // E4
  generateNote(261.63, 0.8, 'saw')   // C4
]);

const publicDir = path.join(__dirname, '..', 'public');

const files = {
  'kaunbanegacrorepati_Ringtone.mp3': intro,
  'kbc-question_Ringtone.mp3': question,
  'lock.mp3': lock,
  'correct.mp3': correct,
  'wrong.mp3': wrong,
  'countdown.mp3': countdown,
  'win.mp3': win,
  'loss.mp3': loss
};

for (const [filename, samples] of Object.entries(files)) {
  const filePath = path.join(publicDir, filename);
  const wavBuffer = createWavBuffer(samples, SR);
  fs.writeFileSync(filePath, wavBuffer);
  console.log(`Generated ${filename} (${wavBuffer.length} bytes)`);
}
