'use strict';
{
const show = stringRows($('#project'), PROJECTS, {
  alt: 'Tampilan',
  more: p => p.url ? goLink(extLink(p.url, t('Buka proyek'))) : el('p', { textContent: t('Tautan belum tersedia') }),
});
const applyFilter = c => {
  for (const b of $('#filters').children) b.setAttribute('aria-pressed', b.dataset.category === (c ?? ''));
  const shown = byCategory(PROJECTS, c);
  show(p => shown.includes(p));
  $('#filter-status').textContent = t('{n} proyek ditampilkan', shown.length);
};
$('#filters').append(...[null, ...categoriesOf(PROJECTS)].map(c => {
  const b = el('button', { type: 'button' }, el('span'), el('small', { textContent: byCategory(PROJECTS, c).length }));
  b.dataset.category = c ?? '';
  b.setAttribute('aria-pressed', c === null);
  b.addEventListener('click', () => applyFilter(c));
  return b;
}));
withLang(() => {
  for (const b of $('#filters').children) b.firstChild.textContent = t(b.dataset.category || 'Semua');
  $('#filter-status').textContent = '';
});
}
