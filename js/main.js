'use strict';
// Dipakai semua halaman: isi, menu, footer, transisi antarhalaman, dan gerak yang mengikuti scroll.
const $ = (s, from = document) => from.querySelector(s);
const $$ = (s, from = document) => [...from.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const el = (tag, props = {}, ...kids) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in node ? node[k] = v : node.setAttribute(k, v);
  node.append(...kids);
  return node;
};
const extLink = (url, label) => el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', textContent: label });
// Tautan berpanah: garis bawahnya tergambar dari kiri dan panahnya berputar saat ditunjuk, difokus, atau disentuh.
const goLink = a => {
  a.replaceChildren(el('span', { textContent: a.textContent }));
  a.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>');
  a.classList.add('go');
  return a;
};
const missing = text => el('span', { className: 'missing', textContent: text });

// Halaman lain menambahkan fungsinya ke sini.
const onFrame = [];  // (detik sejak frame lalu, waktu)
const onScroll = []; // (posisi scroll, tinggi layar, arah: 1 turun, -1 naik); boleh mengembalikan fungsi yang menulis gaya, lihat readScroll
const onLayout = [];
const onLang = [];
const withLang = f => { f(); onLang.push(f); }; // jalan sekarang, lalu lagi setiap bahasa diganti

/* ---------- Menu dan footer, sama di semua halaman ---------- */
const PAGES = [['home', 'Beranda', 'index.html'], ['project', 'Proyek', 'project.html'], ['about', 'Tentang', 'about.html'], ['contact', 'Kontak', 'contact.html']];
const page = root.dataset.page;
$('.top').insertAdjacentHTML('afterend', `
  <button class="menu-btn round" id="menu-open" type="button" aria-haspopup="dialog" aria-controls="menu"><span>Menu</span></button>
  <dialog class="menu" id="menu" aria-label="Menu" data-lenis-prevent>
    <svg class="menu-curve" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M100 0Q0 50 100 100Z"/></svg>
    <nav aria-label="Menu">${PAGES.map(([key, label, href]) => `<a href="${href}"${key === page ? ' aria-current="page"' : ''} data-t>${label}</a>`).join('')}</nav>
    <div>
      <div class="lang" role="group" aria-label="Pilih bahasa" data-t-label>
        <button type="button" lang="en" data-lang="en" aria-label="EN, English">EN</button>
        <button type="button" lang="id" data-lang="id" aria-label="ID, Bahasa Indonesia">ID</button>
      </div>
      <p class="links" data-social></p>
    </div>
    <button class="menu-btn round" id="menu-close" type="button"><span data-t>Tutup</span></button>
  </dialog>`);
$('.top').insertAdjacentHTML('beforeend', `
  <div class="lang" role="group" aria-label="Pilih bahasa" data-t-label>
    <button type="button" lang="en" data-lang="en" aria-label="EN, English">EN</button>
    <button type="button" lang="id" data-lang="id" aria-label="ID, Bahasa Indonesia">ID</button>
  </div>`);
$('#main').insertAdjacentHTML('afterend', `
  <footer class="foot${page === 'contact' ? ' bare' : ''}">
    ${page === 'contact' ? '' : `<div class="foot-cta"><h2 data-reveal data-t>Mari berkarya bersama</h2><a class="round" href="contact.html"><span data-t>Hubungi saya</span></a></div>
    <div class="foot-links"><p data-text="contactShort"></p><span data-email></span></div>`}
    <div class="foot-bar">
      <p><b data-t>Waktu lokal</b><time data-clock></time></p>
      ${page === 'contact' ? '' : '<p class="links" data-social></p>'}
    </div>
  </footer>`);

/* ---------- Isi dari content.js, dalam bahasa terpilih ---------- */
const tick = () => {
  const now = new Date();
  const time = now.toLocaleTimeString(lang === 'en' ? 'en-GB' : 'id-ID', { hour: '2-digit', minute: '2-digit', timeZone: SITE.timeZone });
  for (const node of $$('[data-clock]')) {
    node.dateTime = now.toISOString();
    const text = `${time} ${t(SITE.timeZoneLabel)}`;
    if (node.textContent !== text) node.textContent = text;
  }
};
withLang(() => {
  translate();
  if (page !== 'home') document.title = `${t(PAGES.find(p => p[0] === page)[1])} · ${SITE.name}`;
  for (const node of $$('[data-missing][hidden]')) { node.hidden = false; node.replaceChildren(missing(t(node.dataset.missing))); }
  for (const node of $$('[data-social]')) node.replaceChildren(...(SITE.social.length ? SITE.social.map(s => goLink(extLink(s.url, s.label))) : [missing(t('Tautan belum diisi'))]));
  for (const node of $$('[data-email]')) {
    const mail = SITE.email && el('a', { href: `mailto:${SITE.email}`, textContent: SITE.email, className: 'pill' });
    node.replaceChildren(!mail ? missing(t('Alamat email belum diisi')) : node.closest('.foot') ? mail : goLink(Object.assign(mail, { className: '' })));
  }
  for (const b of $$('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === lang);
  tick();
});
setInterval(tick, 5000);
for (const b of $$('[data-lang]')) b.addEventListener('click', () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('rk-lang', lang); } catch { /* penyimpanan diblokir: pilihan berlaku di halaman ini saja */ }
  for (const f of onLang) f();
  layout();
});

/* ---------- Peran di bawah nama: diketik, diam sebentar, dihapus, lalu ganti ---------- */
const job = $('.job'), brand = $('.brand');
let jobTimer = 0;
const typeJobs = () => {
  clearTimeout(jobTimer);
  const words = SITE.jobs.map(j => t(j));
  job.textContent = words[0] ?? '';
  job.classList.toggle('still', reduced.matches || words.length < 2);
  if (job.classList.contains('still')) return;
  job.replaceChildren(...[...words[0]].map(c => el('i', { textContent: c })));
  let w = 0, erasing = true;
  const step = () => {
    // Berhenti saat tab tersembunyi, header tidak terlihat, atau sedang ditunjuk.
    if (document.hidden || scrollY > 300 || brand.matches(':hover, :focus-visible')) { jobTimer = setTimeout(step, 400); return; }
    let wait;
    if (erasing) {
      job.lastChild?.remove();
      wait = 32;
      if (!job.lastChild) { erasing = false; w = (w + 1) % words.length; wait = 320; }
    } else {
      const c = words[w][job.childElementCount];
      job.append(el('i', { textContent: c }));
      wait = 70 + Math.random() * 70 + (c === ' ' ? 60 : 0);
      if (job.childElementCount === words[w].length) { erasing = true; wait = 2600; }
    }
    jobTimer = setTimeout(step, wait);
  };
  jobTimer = setTimeout(step, 2600);
};
brand.append(el('span', { className: 'sr' }));
withLang(() => { brand.lastChild.textContent = `, ${SITE.jobs.map(j => t(j)).join(', ')}`; typeJobs(); });
reduced.addEventListener('change', typeJobs);

/* ---------- Smooth scroll ---------- */
let lenis = null;
const setupLenis = () => {
  lenis?.destroy();
  lenis = reduced.matches || typeof Lenis === 'undefined' ? null : new Lenis({ lerp: .11 });
};
setupLenis();
// Browser menggulir sendiri saat fokus pindah (Tab); Lenis harus ikut, bukan menarik balik.
addEventListener('focusin', () => { if (lenis?.isScrolling && !menu.open) { lenis.stop(); lenis.start(); } });

/* ---------- Menu ---------- */
const menu = $('#menu');
let menuTimer = 0;
$('#menu-open').addEventListener('click', () => {
  clearTimeout(menuTimer);
  menu.showModal();
  menu.getBoundingClientRect(); // paksa layout agar transisi masuk berjalan
  menu.classList.add('in');
  lenis?.stop();
  document.body.style.paddingRight = `${innerWidth - root.clientWidth}px`;
  root.style.overflow = 'hidden';
});
const closeMenu = () => {
  if (!menu.classList.contains('in')) return;
  menu.classList.remove('in');
  root.style.overflow = document.body.style.paddingRight = '';
  lenis?.start();
  menuTimer = setTimeout(() => menu.close(), reduced.matches ? 0 : 420);
};
$('#menu-close').addEventListener('click', closeMenu);
menu.addEventListener('cancel', e => { e.preventDefault(); closeMenu(); });
menu.addEventListener('click', e => { if (e.target === menu && e.clientX < menu.getBoundingClientRect().left) closeMenu(); });

/* ---------- Transisi antarhalaman ----------
   Tautannya tautan biasa: tab baru, back, forward, refresh, dan URL langsung ditangani browser.
   JS hanya menaikkan tirai dulu sebelum pindah; sisi kedatangan ada di boot.js dan CSS. */
$$('[data-in]').forEach((node, i) => node.style.setProperty('--i', i));
const resetCurtain = () => root.classList.remove('leave', 'arrive', 'greet');
document.addEventListener('click', e => {
  const link = e.target.closest('a[href]');
  if (!link || link.target || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const target = PAGES.find(p => p[2] === link.getAttribute('href'));
  if (!target) return;
  if (target[0] === page) {
    e.preventDefault();
    closeMenu();
    lenis ? lenis.scrollTo(0, { duration: 1.1, force: true }) : scrollTo(0, 0);
    return;
  }
  if (reduced.matches) return;
  e.preventDefault();
  if (root.classList.contains('leave')) return;
  closeMenu();
  $('#curtain span').textContent = t(target[1]);
  root.classList.remove('arrive', 'greet');
  root.classList.add('leave');
  setTimeout(() => {
    try { sessionStorage.setItem('rk-left', Date.now()); } catch { /* penyimpanan diblokir: halaman tujuan tampil tanpa tirai */ }
    location.href = link.href;
  }, 640);
  setTimeout(resetCurtain, 6000); // halaman tujuan tidak terbuka: jangan biarkan tirai mengunci layar
});
for (const type of ['pointerover', 'focusin']) document.addEventListener(type, e => {
  const link = e.target.closest?.('a[href$=".html"]');
  if (!link || link.dataset.ready) return;
  link.dataset.ready = 1;
  document.head.append(el('link', { rel: 'prefetch', href: link.href }));
});
addEventListener('pageshow', e => { if (e.persisted) { resetCurtain(); if (menu.open) { closeMenu(); menu.close(); } } });

/* ---------- Tombol: tertarik kursor, warnanya menyebar dari titik yang disentuh, lalu memantul ---------- */
const buttonOf = e => e.target.closest?.('.round, .pill, .filters button, .go');
const aim = (b, e) => {
  const r = b.getBoundingClientRect();
  b.style.setProperty('--x', `${e.clientX - r.left}px`);
  b.style.setProperty('--y', `${e.clientY - r.top}px`);
};
for (const type of ['pointerover', 'pointerout']) document.addEventListener(type, e => {
  const b = buttonOf(e);
  if (!b || e.pointerType === 'touch' || b.contains(e.relatedTarget)) return;
  aim(b, e);
  if (type === 'pointerout') { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); }
});
document.addEventListener('pointermove', e => {
  const b = buttonOf(e);
  if (!b || e.pointerType === 'touch' || reduced.matches) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty('--mx', `${clamp((e.clientX - r.left - r.width / 2) * .3, -18, 18)}px`);
  b.style.setProperty('--my', `${clamp((e.clientY - r.top - r.height / 2) * .3, -18, 18)}px`);
}, { passive: true });
// Di layar sentuh tidak ada hover, jadi warnanya ditahan sebentar supaya terlihat.
document.addEventListener('pointerdown', e => {
  const b = buttonOf(e);
  if (b) { aim(b, e); b.classList.add('press'); }
});
for (const type of ['pointerup', 'pointercancel', 'click']) document.addEventListener(type, e => {
  const b = type === 'click' && buttonOf(e);
  if (b) {
    b.classList.add('press'); // Enter dan Spasi tidak mengirim pointerdown
    if (!reduced.matches) b.animate([{ scale: .92 }, { scale: 1.04, offset: .55 }, { scale: 1 }], { duration: 420, easing: 'ease-out' });
  }
  for (const p of $$('.press')) setTimeout(() => p.classList.toggle('press', false), type === 'pointercancel' ? 0 : 420);
});

/* ---------- Reveal ---------- */
const revealer = new IntersectionObserver(entries => {
  for (const { isIntersecting, target } of entries) if (isIntersecting) { target.classList.remove('wait'); revealer.unobserve(target); }
}, { rootMargin: '0px 0px -8% 0px' });

/* ---------- Foto yang bergeser pelan di dalam bingkainya ---------- */
for (const photo of $$('[data-photo]')) {
  const src = SITE[photo.dataset.photo];
  withLang(() => photo.replaceChildren(src ? el('img', { src, alt: `${t('Foto')} ${SITE.name}` }) : missing(t('Foto belum tersedia'))));
  onScroll.push((y, vh) => {
    if (reduced.matches) return () => photo.style.removeProperty('--py');
    const r = photo.getBoundingClientRect();
    if (r.bottom > 0 && r.top < vh) return () => photo.style.setProperty('--py', `${(-r.height * .12 * clamp((vh - r.top) / (vh + r.height), 0, 1)).toFixed(1)}px`);
  });
}

/* ---------- Satu loop untuk semua gerak ---------- */
const curves = $$('.curve');
let scrolledY = -1, lastFrame = 0;
const readScroll = () => {
  const y = scrollY, vh = innerHeight;
  if (y === scrolledY) return;
  const dir = scrolledY >= 0 && Math.abs(y - scrolledY) > 1 ? Math.sign(y - scrolledY) : 0;
  scrolledY = y;
  // Semua posisi dibaca dulu, baru gayanya ditulis. Kalau berselang-seling, browser menghitung ulang tata letak berkali-kali tiap frame.
  const heights = curves.map(c => reduced.matches ? .5 : clamp(c.parentElement.getBoundingClientRect()[c.matches('.up') ? 'top' : 'bottom'] / vh, 0, 1).toFixed(3));
  const writes = onScroll.map(f => f(y, vh, dir));
  curves.forEach((c, i) => c.style.setProperty('--k', heights[i]));
  for (const write of writes) write?.();
  root.classList.toggle('scrolled', y > 60);
};
const frame = now => {
  const dt = Math.min(50, now - lastFrame) / 1000;
  lastFrame = now;
  lenis?.raf(now);
  readScroll();
  for (const f of onFrame) f(dt, now);
  requestAnimationFrame(frame);
};
const layout = () => { for (const f of onLayout) f(); scrolledY = -1; };
let width = innerWidth;
addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; layout(); } else scrolledY = -1; });
reduced.addEventListener('change', () => {
  resetCurtain();
  setupLenis();
  for (const n of $$('.wait')) n.classList.remove('wait');
  layout();
});
// Skrip per halaman dimuat setelah file ini, jadi mulai setelah semuanya siap.
addEventListener('DOMContentLoaded', () => {
  layout();
  document.fonts.ready.then(layout);
  if (!reduced.matches) for (const node of $$('[data-reveal]')) {
    if (node.getBoundingClientRect().top > innerHeight) { node.classList.add('wait'); revealer.observe(node); }
  }
  requestAnimationFrame(frame);
});
