// =====================================================================
// SOM
// Todos os sons são sintetizados na hora com Web Audio (sem arquivos):
// osciladores e ruído com envelopes curtos. sfx('nome') toca um som.
// O volume fica salvo no aparelho (localStorage).
// =====================================================================
let ac = null, master = null, noiseBuf = null;
const last = {};                 // último horário de cada som (evita "metralhadora")
const MIN_GAP = { hit: 0.07, arrow: 0.09, click: 0.03, shot: 0.08, boom: 0.15, thud: 0.12 };

export const audio = {
  volume: Number(localStorage.getItem('cp_volume') ?? 0.6),
  muted: localStorage.getItem('cp_muted') === '1',
};

export function setVolume(v) {
  audio.volume = Math.max(0, Math.min(1, v));
  localStorage.setItem('cp_volume', audio.volume);
  if (master) master.gain.value = audio.muted ? 0 : audio.volume;
}
export function setMuted(m) {
  audio.muted = m;
  localStorage.setItem('cp_muted', m ? '1' : '0');
  if (master) master.gain.value = m ? 0 : audio.volume;
}

// O navegador só deixa tocar som depois de um toque/clique do jogador
export function unlockAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  master = ac.createGain();
  master.gain.value = audio.muted ? 0 : audio.volume;
  master.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

// Tom simples: freq inicial -> final, duração, volume, forma de onda
function tone(t0, f0, f1, dur, vol, type = 'sine') {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

// Ruído filtrado (impacto, flecha, poeira)
function noise(t0, dur, vol, freq, q = 1, type = 'bandpass') {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf;
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(master);
  s.start(t0); s.stop(t0 + dur + 0.02);
}

const SOUNDS = {
  click:  t => tone(t, 900, 700, 0.05, 0.08, 'triangle'),
  error:  t => { tone(t, 180, 150, 0.12, 0.12, 'square'); tone(t + 0.13, 150, 120, 0.12, 0.1, 'square'); },
  select: t => tone(t, 520, 660, 0.06, 0.06, 'triangle'),
  order:  t => tone(t, 440, 380, 0.07, 0.06, 'triangle'),
  place:  t => { noise(t, 0.18, 0.35, 300, 0.8, 'lowpass'); tone(t, 110, 70, 0.15, 0.2); },
  done:   t => { [523, 659, 784].forEach((f, i) => tone(t + i * 0.09, f, f, 0.22, 0.12, 'triangle')); },
  train:  t => { tone(t, 392, 392, 0.1, 0.08, 'triangle'); tone(t + 0.1, 523, 523, 0.16, 0.08, 'triangle'); },
  hit:    t => { noise(t, 0.08, 0.25, 1800, 2); tone(t, 260, 120, 0.06, 0.06, 'square'); },
  arrow:  t => noise(t, 0.12, 0.12, 3500, 3, 'highpass'),
  thud:   t => { noise(t + 0.75, 0.25, 0.4, 400, 1, 'lowpass'); tone(t, 140, 90, 0.12, 0.08, 'triangle'); },
  boom:   t => { noise(t, 0.5, 0.6, 500, 0.7, 'lowpass'); tone(t, 80, 35, 0.45, 0.35); },
  roar:   t => { tone(t, 120, 62, 0.75, 0.26, 'sawtooth'); noise(t, 0.8, 0.4, 260, 0.8, 'lowpass'); },   // Leão de guerra
  flame:  t => { noise(t, 0.6, 0.22, 520, 0.7, 'lowpass'); noise(t + 0.05, 0.4, 0.07, 1500, 1.2); },   // Navio de fogo
  shot:   t => { noise(t, 0.16, 0.45, 2200, 1.2); tone(t, 180, 60, 0.08, 0.12, 'square'); },
  // Sino de recuar: três badaladas
  bell:   t => { for (let i = 0; i < 3; i++) { tone(t + i * 0.32, 660, 655, 0.7, 0.16); tone(t + i * 0.32, 1580, 1570, 0.4, 0.06); tone(t + i * 0.32, 2790, 2770, 0.2, 0.03); } },
  // Corneta de alerta: duas notas graves
  alert:  t => { tone(t, 196, 196, 0.35, 0.18, 'sawtooth'); tone(t + 0.38, 147, 147, 0.5, 0.18, 'sawtooth'); },
  age:    t => { [392, 494, 587, 784].forEach((f, i) => tone(t + i * 0.14, f, f, 0.35, 0.13, 'triangle')); },
  win:    t => { [523, 659, 784, 1046].forEach((f, i) => tone(t + i * 0.18, f, f, 0.5, 0.14, 'triangle')); },
  lose:   t => { [392, 330, 262, 196].forEach((f, i) => tone(t + i * 0.25, f, f * 0.98, 0.5, 0.14, 'sawtooth')); },
};

export function sfx(name) {
  if (!ac || audio.muted || !audio.volume || ac.state !== 'running') return;
  const now = ac.currentTime;
  if (now - (last[name] ?? -1) < (MIN_GAP[name] ?? 0.05)) return;
  last[name] = now;
  SOUNDS[name]?.(now + 0.005);
}
