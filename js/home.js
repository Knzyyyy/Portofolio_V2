'use strict';
{
/* ---------- Greeting: hanya saat Home dibuka langsung, bisa dilewati dengan input apa pun ---------- */
if (root.classList.contains('greet')) {
  const curtain = $('#curtain'), word = $('span', curtain);
  curtain.style.animation = 'none'; // tirai cadangan di CSS hanya untuk kalau berkas ini gagal dimuat
  const own = SITE.greetings.find(g => g[1] === lang), words = [own, ...SITE.greetings.filter(g => g !== own)];
  let i = 0, timer = 0;
  const stop = () => {
    clearTimeout(timer);
    curtain.style.animation = '';
    if (root.classList.contains('greet')) { root.classList.remove('greet'); root.classList.add('arrive'); }
  };
  const say = () => {
    if (i === words.length) return stop();
    const [text, lang] = words[i++];
    Object.assign(word, { textContent: text, lang });
    timer = setTimeout(say, i === 1 ? 700 : 450);
  };
  say();
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(type, stop, { once: true, passive: true });
}

/* ---------- Nama besar ---------- */
const hero = $('#hero'), pause = $('#pause');
if (SITE.introPhoto) {
  const figure = $('.figure', hero);
  figure.src = SITE.introPhoto;
  figure.hidden = false;
  $('.over', hero).style.setProperty('--cut', `url("${new URL(SITE.introPhoto, document.baseURI)}")`);
} else $('.over', hero).remove();
const tracks = $$('.track', hero), names = $$('.name', hero);
// Namanya digerakkan browser (Web Animations), bukan skrip tiap frame, jadi tetap mulus saat halaman sibuk.
// Lapisan gelap dan putih selalu diberi waktu yang sama supaya hurufnya tidak bergeser satu sama lain.
let runs = [], dir = -1, paused = false, covered = false;
const seek = f => { const at = f(runs[0].currentTime); for (const a of runs) a.currentTime = at; };
const play = () => {
  if (!runs.length) return;
  for (const a of runs) paused || covered ? a.pause() : a.play();
  seek(at => at);
};
onLayout.push(() => {
  const done = runs.length ? runs[0].currentTime / runs[0].effect.getTiming().duration % 1 : 0;
  for (const a of runs.splice(0)) a.cancel();
  hero.classList.toggle('still', reduced.matches);
  pause.hidden = reduced.matches;
  for (const t of tracks) t.replaceChildren(el('span', { textContent: SITE.name }));
  const unit = tracks[0].firstElementChild.getBoundingClientRect().width || 1;
  if (reduced.matches) { for (const n of names) n.style.transform = ''; return; }
  const copies = Math.ceil(innerWidth / unit) + 1;
  for (const t of tracks) for (let i = 0; i < copies; i++) t.append(el('span', { textContent: SITE.name }));
  // Kecepatan terukur di situs referensi: 115 px/dtk pada lebar 1440, 75 px/dtk pada 390.
  const duration = unit / Math.max(75, innerWidth * .08) * 1000;
  runs = tracks.map(t => t.animate({ transform: ['translate3d(0,0,0)', `translate3d(${-unit}px,0,0)`] }, { duration, iterations: Infinity, direction: dir < 0 ? 'normal' : 'reverse' }));
  seek(() => done * duration);
  play();
});
const labelPause = () => pause.setAttribute('aria-label', t(paused ? 'Lanjutkan gerak nama' : 'Jeda gerak nama'));
withLang(labelPause);
pause.addEventListener('click', () => {
  paused = !paused;
  pause.classList.toggle('off', paused);
  play();
  labelPause();
});
onScroll.push((y, vh, d) => {
  if (d === dir) { // berbalik arah dari titik yang sama
    dir = -d;
    for (const a of runs) a.effect.updateTiming({ direction: dir < 0 ? 'normal' : 'reverse' });
    if (runs.length) { const { duration } = runs[0].effect.getTiming(); seek(at => duration - at % duration); }
  }
  if (covered !== y > vh) { covered = y > vh; play(); }
  // Foto diam di tempat, nama naik pelan, dan bagian putih naik menutupi keduanya.
  if (!reduced.matches && y < vh * 1.2) for (const n of names) n.style.transform = `translate3d(0,${(y * -.3).toFixed(1)}px,0)`;
  pause.style.visibility = y > vh * .8 ? 'hidden' : ''; // tertutup bagian putih, jadi jangan bisa difokus
});

/* ---------- Ringkasan proyek dan tentang ---------- */
stringRows($('#recent'), PROJECTS.slice(0, 3), {
  alt: 'Tampilan',
  fold: true,
  more: p => p.url ? goLink(extLink(p.url, t('Buka proyek'))) : '',
});
withLang(() => {
  const certs = CERTIFICATES.map(c => t(c.title)), rest = certs.length - 2;
  const facts = [
    ['Kuliah', SITE.education ? [t(SITE.education)] : []],
    ['Yang bisa saya bantu', SITE.services.map(s => t(s.title))],
    ['Sertifikat', [...certs.slice(0, 2), ...(rest > 0 ? [t('dan {n} lainnya', rest)] : [])]],
  ];
  $('#facts').replaceChildren(...facts.filter(f => f[1].length).map(([k, list]) =>
    el('div', { 'data-reveal': '' }, el('dt', { textContent: t(k) }), ...list.map(v => el('dd', { textContent: v })))));
});
}
