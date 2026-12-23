// Dijalankan sebelum halaman digambar, supaya tirai transisi tersambung antarhalaman.
// arrive = datang lewat tautan di situs ini (ditandai main.js); greet = Home dibuka langsung.
// Back, forward, refresh, dan URL langsung tampil tanpa tirai.
(() => {
  const root = document.documentElement;
  let left = 0;
  try { left = Number(sessionStorage.getItem('rk-left')); sessionStorage.removeItem('rk-left'); } catch { /* penyimpanan diblokir: tanpa tirai */ }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
  if (Date.now() - left < 8000) root.classList.add('arrive');
  else if (root.dataset.page === 'home') root.classList.add('greet');
})();
