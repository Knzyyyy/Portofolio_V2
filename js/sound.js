'use strict';
// Suara garis senar: do, re, mi, dan seterusnya dari garis paling atas.
// Satu rekaman pendek dari Botanica SFX (mgulifes) diputar lebih cepat atau lebih lambat untuk tiap nada.
const SAMPLE = 'assets/suara-garis.wav', SAMPLE_HZ = 1642.9;
const SCALE = [0, 2, 4, 5, 7, 9, 11]; // do re mi fa sol la si, dalam setengah nada dari do
const noteHz = i => 1046.5023 * 2 ** (Math.floor(i / 7) + SCALE[i % 7] / 12);

let soundOn = true;
try { soundOn = localStorage.getItem('rk-sound') !== 'off'; } catch { /* penyimpanan diblokir: pilihan berlaku di halaman ini saja */ }
let audio = null, sample = null, freshUntil = 0;
const voices = [];
const audible = () => soundOn && !!sample && audio?.state === 'running';

const hush = i => voices[i]?.gain.setTargetAtTime(0, audio.currentTime, .015);
const playString = i => {
  // Selama browser belum mengizinkan suara, petikan dilewati, bukan ditumpuk lalu berbunyi sekaligus.
  if (!soundOn || reduced.matches || !sample || !audio || (audio.state !== 'running' && performance.now() > freshUntil)) return;
  hush(i); // senar yang sama dipetik lagi
  const source = audio.createBufferSource(), volume = audio.createGain();
  source.buffer = sample;
  source.playbackRate.value = noteHz(i) / SAMPLE_HZ;
  volume.gain.value = .12;
  source.connect(volume).connect(audio.destination);
  source.start();
  voices[i] = volume;
};

// Browser baru mengizinkan suara setelah klik, sentuhan, atau tombol keyboard. Sampai saat itu tombolnya tertulis "mati".
const soundSwitch = button => {
  const show = () => {
    const on = soundOn && !!sample;
    button.setAttribute('aria-checked', on);
    button.lastElementChild.textContent = on ? t('nyala') : t('mati');
  };
  const wake = () => {
    if (!audio) { audio = new AudioContext(); audio.addEventListener('statechange', show); }
    audio.resume();
  };
  const unlock = () => { freshUntil = performance.now() + 600; wake(); };
  onLayout.push(() => { button.hidden = reduced.matches || !window.AudioContext; });
  withLang(show);
  if (!window.AudioContext) return;
  // Kalau rekamannya gagal dimuat, tombolnya jujur tetap tertulis "mati".
  if (!reduced.matches) fetch(SAMPLE).then(res => res.arrayBuffer()).then(data => new OfflineAudioContext(1, 1, 44100).decodeAudioData(data))
    .then(buffer => { sample = buffer; show(); }).catch(err => console.error(err));
  // Datang dari halaman lain di situs ini: sebagian browser langsung mengizinkan.
  if (soundOn && root.classList.contains('arrive')) wake();
  for (const type of ['pointerdown', 'click', 'keydown']) addEventListener(type, e => {
    if (soundOn && !audible() && !reduced.matches && !button.contains(e.target)) unlock();
  }, true);
  button.addEventListener('click', () => {
    soundOn = !soundOn;
    try { localStorage.setItem('rk-sound', soundOn ? 'on' : 'off'); } catch { /* lihat atas */ }
    if (soundOn) { unlock(); playString(0); } else voices.forEach((_, i) => hush(i));
    show();
  });
};
