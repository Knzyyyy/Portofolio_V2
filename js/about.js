'use strict';
{
const badge = $('#badge');
badge.textContent = `${SITE.name.split(/\s+/).map(w => w[0]).join('')}.`;
withLang(() => {
  $('#needs').replaceChildren(...SITE.needs.map((n, i) => el('li', { 'data-reveal': '', style: `--i:${i + 1}`, textContent: t(n) })));
  $('#services').replaceChildren(...(SITE.services.length
    ? SITE.services.map(s => el('li', { 'data-reveal': '' }, el('strong', { textContent: t(s.title) }), el('p', { textContent: t(s.detail) })))
    : [el('li', {}, missing(t('Layanan belum diisi')))]));
});
if (CERTIFICATES.length) stringRows($('#certs'), CERTIFICATES.map(c => ({ ...c, category: c.issuer })), { alt: 'Gambar sertifikat' });
else $('#certs').hidden = true;
onScroll.push(y => {
  if (reduced.matches) badge.style.removeProperty('--turn');
  else badge.style.setProperty('--turn', `${(y * .06).toFixed(1)}deg`);
});
}
