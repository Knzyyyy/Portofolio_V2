'use strict';
{
if (SITE.contactPhoto) $('#face').style.backgroundImage = `url("${SITE.contactPhoto}")`;
else $('#face').remove();
const options = [...SITE.services.map(s => s.title), 'Lainnya'].map(title => [title, el('option', { value: title.id ?? title })]); // nilai yang dikirim tetap sama di kedua bahasa
$('#f-service').append(...options.map(o => o[1]));

const form = $('#form'), send = $('#send'), status = $('#form-status'), copy = $('#copy');
const fields = $$('[name]', form);
let said = '';
const report = (text, state = '') => { said = text; status.textContent = t(text); status.dataset.state = state; };
const check = f => {
  const message = fieldError(f);
  $(`#e-${f.name}`).textContent = message;
  f.setAttribute('aria-invalid', Boolean(message));
  return !message;
};
for (const f of fields) {
  f.setAttribute('aria-describedby', `e-${f.name}`);
  f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); });
  f.addEventListener('blur', () => { if (f.value.trim()) check(f); }); // yang masih kosong baru ditegur saat dikirim
}
const values = () => Object.fromEntries(fields.map(f => [f.name, f.value.trim()]));
// Tanpa formEndpoint, pesan diteruskan ke aplikasi email pengunjung.
const byMail = !SITE.formEndpoint && SITE.email;
const asText = v => `${t('Nama')}: ${v.name}\nEmail: ${v.email}\n${t('Organisasi')}: ${v.organization || '-'}\n${t('Layanan')}: ${$('#f-service').selectedOptions[0].textContent}\n\n${v.message}`;
if (byMail) report('Tombol ini membuka aplikasi email Anda dengan pesan yang sudah terisi.');
else if (!SITE.formEndpoint) report('Formulir ini belum tersambung, jadi pesan belum bisa dikirim.');
/* Pesawat di tombol kirim lepas landas mengikuti lengkungan. Tanda centang hanya mendarat setelah server menerima pesan;
   kalau pesannya baru diteruskan ke aplikasi email, atau gagal, pesawatnya kembali. */
const plane = $('.plane', send);
const flight = (frames, options) => reduced.matches ? null : plane.animate(frames, { fill: 'forwards', ...options });
const takeOff = () => flight([
  { transform: 'none' },
  { transform: 'translate(-7px,6px) rotate(-10deg)', offset: .22, easing: 'cubic-bezier(.5,0,.8,.6)' },
  { transform: 'translate(26px,2px) rotate(34deg)', offset: .5 },
  { transform: 'translate(58px,-26px) rotate(8deg)', offset: .74 },
  { transform: 'translate(78px,-112px) rotate(-34deg)' },
], { duration: 800 });
const comeBack = () => flight([
  { transform: 'translate(-96px,64px) rotate(18deg)' },
  { transform: 'translate(5px,-5px) rotate(-6deg)', offset: .75 },
  { transform: 'none' },
], { duration: 620, easing: 'ease-out' });
const label = () => {
  const sent = send.dataset.state === 'sent';
  $('span', send).textContent = sent ? t('Terkirim') : t(byMail ? 'Kirim lewat email' : 'Kirim pesan');
};
const setSent = sent => { send.dataset.state = sent ? 'sent' : ''; label(); };
form.addEventListener('input', () => { if (send.dataset.state === 'sent') { setSent(false); comeBack(); } });

withLang(() => {
  for (const [title, option] of options) option.textContent = t(title);
  for (const f of fields) if (f.getAttribute('aria-invalid') === 'true') check(f);
  status.textContent = t(said);
  label();
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  const bad = fields.filter(f => !check(f));
  if (bad.length) { report('Belum terkirim. Periksa bagian yang ditandai.', 'error'); bad[0].focus(); return; }
  if (byMail) {
    location.href = mailLink(SITE.email, t('Pesan dari {n}', values().name), asText(values()));
    takeOff()?.finished.then(comeBack);
    copy.hidden = false;
    report('Lanjutkan di aplikasi email Anda, lalu tekan kirim di sana. Kalau tidak terbuka, salin isi pesannya.');
    return;
  }
  if (!SITE.formEndpoint) {
    report('Belum terkirim. Formulir ini belum tersambung, tetapi isi pesan bisa disalin.', 'error');
    copy.hidden = false;
    return;
  }
  send.disabled = true;
  report('Mengirim pesan…');
  const flown = takeOff()?.finished;
  try {
    const res = await fetch(SITE.formEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(values()),
      signal: AbortSignal.timeout(15000),
    });
    const body = await res.json();
    if (!accepted(res.ok, body)) throw new Error(`Ditolak: ${res.status}`);
    await flown;
    setSent(true);
    form.reset();
    copy.hidden = true;
    report('Pesan terkirim. Terima kasih!', 'ok');
  } catch (err) {
    console.error(err);
    flown?.then(comeBack);
    copy.hidden = false;
    report(err.name === 'TimeoutError'
      ? 'Server tidak menjawab, jadi pesan belum pasti terkirim. Isinya masih ada di formulir.'
      : 'Pesan gagal dikirim. Isinya masih ada di formulir, silakan coba lagi.', 'error');
  } finally {
    send.disabled = false;
  }
});
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(asText(values()));
    report('Isi pesan sudah disalin, tetapi belum terkirim.');
  } catch {
    report('Browser menolak penyalinan. Pilih dan salin teksnya langsung dari formulir.', 'error');
  }
});
}
