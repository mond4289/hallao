// src/utils/sound.js
// ຈຸດດຽວທີ່ຄວບຄຸມສຽງທັງໝົດຂອງແອັບ — ອ່ານຄ່າ ເປີດ/ປິດ ແລະ ລະດັບສຽງ ຈາກ Settings (localStorage)

let audioCtx = null;
function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function isSoundOn() {
  return localStorage.getItem('hallao_sound') !== 'off';
}
function getVolumeFactor() {
  const v = Number(localStorage.getItem('hallao_volume') || 30);
  return v / 30; // 30% = 1.0x (ຄ່າອ້າງອີງມາດຕະຖານ)
}

function beep(freq, duration, type = 'sine', vol = 0.12, delay = 0) {
  if (!isSoundOn()) return;
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = vol * getVolumeFactor();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const t0 = ctx.currentTime + delay;
    osc.start(t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.stop(t0 + duration + 0.03);
  } catch (e) { /* browser ບໍ່ຮອງຮັບ Web Audio — ຂ້າມໄປ */ }
}

export function playClick() { beep(700, 0.05, 'square', 0.05); }
export function playCorrect() { beep(660, 0.1, 'sine', 0.12, 0); beep(880, 0.14, 'sine', 0.12, 0.09); }
export function playWrong() { beep(220, 0.2, 'sawtooth', 0.09); }
export function playLevelWin() {
  beep(523, 0.14, 'sine', 0.13, 0);
  beep(659, 0.14, 'sine', 0.13, 0.13);
  beep(784, 0.14, 'sine', 0.13, 0.26);
  beep(1047, 0.24, 'sine', 0.14, 0.39);
}
export function playLevelLose() {
  beep(392, 0.22, 'sawtooth', 0.1, 0);
  beep(330, 0.22, 'sawtooth', 0.1, 0.2);
  beep(262, 0.32, 'sawtooth', 0.11, 0.4);
}
export function playLoginJingle() {
  beep(523, 0.12, 'sine', 0.1, 0);
  beep(659, 0.12, 'sine', 0.1, 0.12);
  beep(784, 0.2, 'sine', 0.12, 0.24);
}

/* ---------------- ເພງພື້ນຫຼັງ (BGM) ---------------- */
// ຕ້ອງມີ <audio id="bgm-audio"> ຢູ່ໃນ App.jsx (ໃສ່ໄວ້ແລ້ວ)
export function startBgm() {
  const bgm = document.getElementById('bgm-audio');
  if (!bgm || !bgm.src || bgm.src.endsWith('/')) return; // ຍັງບໍ່ທັນໃສ່ໄຟລ໌ເພງ
  bgm.loop = true;
  bgm.volume = Math.min(1, 0.3 * getVolumeFactor());
  if (isSoundOn()) bgm.play().catch(() => {});
}
export function stopBgm() {
  const bgm = document.getElementById('bgm-audio');
  if (bgm) bgm.pause();
}
export function syncBgmSettings() {
  const bgm = document.getElementById('bgm-audio');
  if (!bgm) return;
  bgm.volume = Math.min(1, 0.3 * getVolumeFactor());
  if (isSoundOn()) { if (bgm.paused && bgm.src) bgm.play().catch(() => {}); }
  else bgm.pause();
}