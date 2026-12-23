'use strict';
// Daftar bergaris senar dengan preview kecil, dipakai Project, sertifikat di About, dan ringkasan proyek di Beranda.
// data: { title, text, category, year, image, url }; alt: awalan teks alternatif gambar; more: isi tambahan panel preview di HP;
// fold (Beranda): di HP panel itu terbuka di bawah baris yang disentuh, bukan selalu tampil di atas daftar.
const hoverMode = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)');
const stringRows = (section, data, { alt, more, fold }) => {
const list = $('.list', section), panel = $('.shot-panel', section);
const reel = el('div', { className: 'reel' }), float = el('div', { className: 'float', ariaHidden: 'true' }, el('div', { className: 'clip' }, reel));
$('#main').append(float);
const shot = p => p.image
  ? el('img', { className: 'shot', src: p.image, alt: `${t(alt)} ${t(p.title)}` })
  : el('span', { className: 'shot', textContent: t('Gambar belum tersedia') });

const items = data.map(p => ({ p, li: el('li') }));
list.append(...items.map(i => i.li));
let selected = null;

const SVG = 'http://www.w3.org/2000/svg';
const makeString = (li, first) => {
  const svg = document.createElementNS(SVG, 'svg'), path = document.createElementNS(SVG, 'path');
  svg.setAttribute('class', first ? 'string first' : 'string');
  svg.setAttribute('aria-hidden', 'true');
  svg.append(path);
  li.append(svg);
  return { li, svg, path, first, x: 0, d: 0, amp: 0, t0: 0, held: false };
};
// Garis atas menempel pada daftar supaya tetap ada saat proyek pertama tersaring.
const strings = [makeString(list.parentElement, true), ...items.map(i => makeString(i.li, false))];

// Yang disentuh memetik garis tepat di atasnya, jadi baris pertama berbunyi do.
const above = item => strings.slice(0, items.indexOf(item) + 1).filter(s => !s.li.hidden).at(-1);

const select = item => {
  selected = item;
  for (const { li } of items) li.firstElementChild.setAttribute?.(fold ? 'aria-expanded' : 'aria-pressed', li === item?.li);
  if (fold) { panel.hidden = !item; item?.li.append(panel); }
  if (!item) return;
  const { p } = item;
  const info = el('div', {}, el('strong', { textContent: t(p.title) }), el('p', { textContent: t(p.text) }), more?.(p) ?? '');
  const picture = shot(p);
  panel.replaceChildren(picture, info);
  if (!reduced.matches) for (const n of [picture, info]) n.animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 320, easing: 'ease-out' });
};

const renderRows = () => {
  const hover = hoverMode.matches;
  section.classList.toggle('tap', !hover);
  panel.hidden = hover || !items.length;
  hideFloat();
  reel.replaceChildren(...data.map(shot));
  for (const item of items) {
    const { p, li } = item;
    const title = el('b', { textContent: t(p.title) });
    const cells = [
      el('span', {}, title, el('small', { textContent: t(p.text) })),
      el('span', { className: 'lane' }),
      el('span', { className: 'cat', textContent: t(p.category) }),
      el('span', { className: 'year', textContent: p.year ?? '–', title: p.year ? '' : t('Tahun belum diisi') }),
    ];
    if (!p.year) cells[3].replaceChildren(el('span', { ariaHidden: 'true', textContent: '–' }), el('span', { className: 'sr', textContent: t('Tahun belum diisi') }));
    let row;
    if (!hover) row = el('button', { className: 'row', type: 'button' }, ...cells);
    else if (p.url) row = Object.assign(extLink(p.url, ''), { className: 'row' });
    else row = el('div', { className: 'row' });
    if (hover) row.append(...cells);
    if (!hover) row.addEventListener('click', () => { if (sung !== item) strum(item); sung = null; select(fold && item === selected ? null : item); });
    li.querySelector('.row')?.remove();
    li.prepend(row);
  }
  if (!hover && items.length) select(selected ?? (fold ? null : items[0]));
};

/* Preview kecil: bergerak bersama kursor, tetapi hanya di lajur kosong antara judul dan kategori,
   sehingga tidak pernah menutupi teks. */
const pos = { x: 0, y: 0, tx: 0, ty: 0, on: false };
function hideFloat() { pos.on = false; float.classList.remove('on'); }
const aimFloat = (row, cx, cy) => {
  const lane = $('.lane', row).getBoundingClientRect(), r = row.getBoundingClientRect();
  const w = Math.min(lane.width, 290), h = w / 1.45;
  float.style.setProperty('--w', `${w}px`);
  pos.tx = lane.left + clamp((cx - r.left) / r.width, 0, 1) * (lane.width - w);
  pos.ty = clamp(cy - h / 2, 12, innerHeight - h - 12);
  if (!pos.on) { pos.x = pos.tx; pos.y = pos.ty; }
  if (!pos.on || reduced.matches) { pos.x = pos.tx; pos.y = pos.ty; float.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`; }
  const index = items.findIndex(i => i.li === row.parentElement);
  if (!pos.on) { reel.style.transition = 'none'; reel.style.transform = `translateY(${-100 * index}%)`; reel.getBoundingClientRect(); reel.style.transition = ''; }
  reel.style.transform = `translateY(${-100 * index}%)`;
  pos.on = true;
  float.classList.add('on');
};
list.addEventListener('pointermove', e => {
  if (!hoverMode.matches || e.pointerType === 'touch') return;
  const row = e.target.closest('.row');
  if (row) aimFloat(row, e.clientX, e.clientY);
});
list.addEventListener('pointerleave', hideFloat);
list.addEventListener('focusin', e => {
  if (!hoverMode.matches || !e.target.matches('.row:focus-visible')) return;
  const r = e.target.getBoundingClientRect();
  aimFloat(e.target, r.left + r.width / 2, r.top + r.height / 2);
});
list.addEventListener('focusout', hideFloat);

/* Garis senar: ditarik kursor sampai PULL px, lalu lepas dan berayun teredam.
   Bunyinya keluar begitu garis tersentuh, bukan saat lepas, supaya tidak terasa telat. */
const PULL = 26;
let stringW = 0, lastY = null;
const drawString = s => {
  const { x, d } = s, w = stringW;
  s.path.setAttribute('d', `M0 .5C${x * .5} .5 ${x * .72} ${d + .5} ${x} ${d + .5}S${x + (w - x) * .5} .5 ${w} .5`);
  s.svg.classList.toggle('ring', d !== 0);
};
const sing = s => playString(strings.indexOf(s));
const release = s => {
  s.held = false;
  s.amp = s.d;
  s.t0 = performance.now();
};
function pluck(s, amp) {
  if (reduced.matches) return;
  s.x = stringW / 2;
  s.d = amp;
  release(s);
}
onLayout.push(() => {
  stringW = list.clientWidth;
  for (const s of strings) { s.held = false; s.amp = s.d = 0; s.x = stringW / 2; drawString(s); }
});
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || reduced.matches) return;
  const from = lastY;
  lastY = e.clientY;
  if (from === null) return;
  for (const s of strings) {
    if (s.li.hidden) continue;
    const r = s.li.getBoundingClientRect(), y = s.first ? r.top : r.bottom;
    const dy = e.clientY - y, x = e.clientX - r.left, inside = x >= 0 && x <= stringW;
    if (s.held) {
      if (!inside || Math.abs(dy) > PULL) { release(s); continue; }
    } else {
      if (!inside || (from - y) * dy > 0 || from === e.clientY) continue;
      sing(s);
      if (Math.abs(dy) > PULL) { s.x = clamp(x, stringW * .04, stringW * .96); s.d = Math.sign(dy) * PULL; release(s); continue; }
      s.held = true;
    }
    s.x = clamp(x, stringW * .04, stringW * .96);
    s.d = dy;
  }
}, { passive: true, capture: true });
// Di HP garis dipetik sesaat setelah jari menempel, tidak menunggu jari diangkat. Jeda kecilnya supaya usapan untuk scroll tetap senyap.
const strum = item => { const s = above(item); sing(s); pluck(s, 20); };
let press = null, sung = null; // press: baris yang baru ditempel jari; sung: baris yang sudah berbunyi sebelum jarinya diangkat
list.addEventListener('pointerdown', e => {
  press = sung = null;
  const item = items.find(i => i.li === e.target.closest('.row')?.parentElement);
  if (e.pointerType !== 'touch' || hoverMode.matches || !item || !audible() || lenis?.isScrolling) return;
  press = { item, at: performance.now() };
});
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { press = null; });
const dropStrings = () => { lastY = null; for (const s of strings) if (s.held) release(s); };
root.addEventListener('pointerleave', () => { dropStrings(); hideFloat(); });
onScroll.push(dropStrings);
addEventListener('resize', hideFloat);
onLayout.push(hideFloat);

onFrame.push(dt => {
  // Dihitung per frame, bukan setTimeout: Chrome menahan timer sampai 100 ms setelah layar disentuh.
  if (press && performance.now() - press.at > 40) { sung = press.item; press = null; strum(sung); }
  if (pos.on && !reduced.matches) {
    const f = 1 - Math.exp(-dt * 11);
    pos.x += (pos.tx - pos.x) * f;
    pos.y += (pos.ty - pos.y) * f;
    float.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`;
  }
  for (const s of strings) {
    if (!s.held && !s.amp) continue;
    if (!s.held) {
      const t = (performance.now() - s.t0) / 1000;
      s.d = t > 1.1 ? (s.amp = 0) : s.amp * Math.exp(-4.6 * t) * Math.cos(t * 50);
    }
    drawString(s);
  }
});

// Di Beranda tiap senar bergetar sekali saat barisnya muncul, jadi terasa juga di HP.
if (fold) {
  const seen = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) { pluck(strings[items.findIndex(i => i.li === target) + 1], 16); seen.unobserve(target); }
  }, { threshold: .9 });
  for (const { li } of items) { li.dataset.reveal = ''; seen.observe(li); }
}

soundSwitch($('.sound', section));
withLang(renderRows);
hoverMode.addEventListener('change', renderRows);

// Menampilkan hanya baris yang lolos.
return keep => {
  for (const { p, li } of items) li.hidden = !keep(p);
  hideFloat();
  if (!hoverMode.matches && selected?.li.hidden) select(items.find(i => !i.li.hidden));
  if (!reduced.matches) list.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 350 });
};
};
