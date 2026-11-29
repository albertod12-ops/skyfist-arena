// SKYFIST ARENA — audio.js
// Offline Web Audio API sound, start to finish: procedural SFX (light hit,
// heavy hit, whiff, block clank, parry chime, super flash, KO impact) plus
// an energetic chiptune-style fighting BGM loop, with a mute toggle.
// No audio files, no network — every sound is synthesized in code.

export function createAudioEngine() {
  return {
    ctx: null,
    master: null,
    musicGain: null,
    sfxGain: null,
    muted: false,
    musicTimer: null,
    musicStep: 0,
    started: false,
  };
}

export function ensureAudioContext(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return true;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audio.ctx = new AC();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = 0.5;
    audio.master.connect(audio.ctx.destination);
    audio.sfxGain = audio.ctx.createGain();
    audio.sfxGain.gain.value = 0.9;
    audio.sfxGain.connect(audio.master);
    audio.musicGain = audio.ctx.createGain();
    audio.musicGain.gain.value = 0.16;
    audio.musicGain.connect(audio.master);
    return true;
  } catch (e) {
    return false;
  }
}

export function toggleAudioMute(audio) {
  audio.muted = !audio.muted;
  if (audio.master) audio.master.gain.value = audio.muted ? 0 : 0.5;
  return audio.muted;
}

function playTone(audio, freq, duration, type, volume, slideTo) {
  if (!audio.ctx || audio.muted) return;
  const t = audio.ctx.currentTime;
  const osc = audio.ctx.createOscillator();
  const gain = audio.ctx.createGain();
  osc.type = type || 'square';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain);
  gain.connect(audio.sfxGain);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

function playNoiseBurst(audio, duration, volume, filterFreq) {
  if (!audio.ctx || audio.muted) return;
  const t = audio.ctx.currentTime;
  const len = Math.floor(audio.ctx.sampleRate * duration);
  const buffer = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audio.ctx.createBufferSource();
  src.buffer = buffer;
  const filter = audio.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq || 1800;
  const gain = audio.ctx.createGain();
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audio.sfxGain);
  src.start(t);
}

export function playLightHit(audio) { playNoiseBurst(audio, 0.09, 0.7, 2600); playTone(audio, 220, 0.07, 'square', 0.25, 110); }
export function playHeavyHit(audio) { playNoiseBurst(audio, 0.16, 0.9, 1200); playTone(audio, 130, 0.16, 'sawtooth', 0.4, 55); }
export function playWhiff(audio) { playNoiseBurst(audio, 0.08, 0.25, 3200); }
export function playBlockClank(audio) { playTone(audio, 620, 0.08, 'square', 0.3, 520); playTone(audio, 930, 0.06, 'triangle', 0.2, 880); }
export function playParryChime(audio) { playTone(audio, 880, 0.22, 'sine', 0.4, 1320); playTone(audio, 1320, 0.3, 'sine', 0.3, 1760); }
export function playSuperFlash(audio) { playTone(audio, 110, 0.5, 'sawtooth', 0.4, 880); playNoiseBurst(audio, 0.4, 0.5, 5000); }
export function playKoImpact(audio) { playNoiseBurst(audio, 0.5, 1.0, 700); playTone(audio, 70, 0.5, 'sawtooth', 0.5, 30); }
export function playRoundStart(audio) { playTone(audio, 440, 0.12, 'square', 0.3); setTimeout(() => playTone(audio, 660, 0.2, 'square', 0.35), 130); }
export function playSelectMove(audio) { playTone(audio, 700, 0.05, 'square', 0.2, 900); }
export function playSelectConfirm(audio) { playTone(audio, 523, 0.1, 'square', 0.3); setTimeout(() => playTone(audio, 784, 0.16, 'square', 0.3), 100); }

// 16-step chiptune loop: driving bass plus a bright lead, 132 BPM.
const BASS_LINE = [55, 0, 55, 0, 65.4, 0, 55, 0, 49, 0, 49, 0, 58.3, 0, 73.4, 0];
const LEAD_LINE = [220, 261.6, 329.6, 261.6, 220, 0, 196, 246.9, 220, 261.6, 329.6, 392, 329.6, 261.6, 246.9, 220];

export function startBackgroundMusic(audio) {
  if (!audio.ctx || audio.started) return;
  audio.started = true;
  const stepMs = 60000 / 132 / 4;
  audio.musicTimer = setInterval(() => {
    if (!audio.ctx || audio.muted) { audio.musicStep = (audio.musicStep + 1) % 16; return; }
    const step = audio.musicStep % 16;
    const bass = BASS_LINE[step];
    const lead = LEAD_LINE[step];
    if (bass) playMusicNote(audio, bass, stepMs * 0.9 / 1000, 'triangle', 0.5);
    if (lead) playMusicNote(audio, lead, stepMs * 0.9 / 1000, 'square', 0.16);
    audio.musicStep = (audio.musicStep + 1) % 16;
  }, stepMs);
}

function playMusicNote(audio, freq, duration, type, volume) {
  const t = audio.ctx.currentTime;
  const osc = audio.ctx.createOscillator();
  const gain = audio.ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain);
  gain.connect(audio.musicGain);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

export function stopBackgroundMusic(audio) {
  if (audio.musicTimer) clearInterval(audio.musicTimer);
  audio.musicTimer = null;
  audio.started = false;
}
