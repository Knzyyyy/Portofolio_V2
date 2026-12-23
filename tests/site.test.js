// Jalankan: node --test   (tanpa instalasi apa pun)
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const file = p => join(__dirname, '..', p);
const read = p => readFileSync(file(p), 'utf8');
const { SITE, PROJECTS, CERTIFICATES, categoriesOf, byCategory, fieldError, accepted, EN, mailLink, noteHz, SAMPLE, SAMPLE_HZ } = vm.runInNewContext(
  `${read('js/content.js')}\n${read('js/lang.js')}\n${read('js/logic.js')}\n${read('js/sound.js')}\n({ SITE, PROJECTS, CERTIFICATES, categoriesOf, byCategory, fieldError, accepted, EN, mailLink, noteHz, SAMPLE, SAMPLE_HZ })`);

test('setiap proyek muncul sekali dan lengkap', () => {
  const titles = PROJECTS.map(p => (p.title.id ?? p.title).trim().toLowerCase());
  assert.equal(new Set(titles).size, titles.length);
  for (const p of PROJECTS) {
    assert.ok(p.title && p.category && p.text, p.title);
    assert.ok(p.year === null || Number.isInteger(p.year), p.title);
    assert.ok(p.url === null || p.url.startsWith('https://'), p.title);
  }
});

test('setiap sertifikat muncul sekali, dengan penerbit dan keterangan', () => {
  assert.equal(new Set(CERTIFICATES.map(c => (c.title.id ?? c.title).toLowerCase())).size, CERTIFICATES.length);
  for (const c of CERTIFICATES) assert.ok(c.title && c.issuer && c.text && (c.year === null || Number.isInteger(c.year)), c.title);
});

test('semua gambar yang dirujuk memang ada', () => {
  for (const src of [SITE.introPhoto, SITE.contactPhoto, SITE.aboutPhoto, SITE.aboutPhoto2, ...PROJECTS.map(p => p.image), ...CERTIFICATES.map(c => c.image)]) if (src) assert.ok(existsSync(file(src)), src);
});

test('filter hanya memuat kategori terpilih, tanpa ada yang hilang', () => {
  const cats = categoriesOf(PROJECTS);
  assert.equal(new Set(cats).size, cats.length);
  for (const c of cats) assert.ok(byCategory(PROJECTS, c).length && byCategory(PROJECTS, c).every(p => p.category === c), c);
  assert.equal(cats.reduce((n, c) => n + byCategory(PROJECTS, c).length, 0), PROJECTS.length);
  assert.equal(byCategory(PROJECTS, null).length, PROJECTS.length);
  assert.equal(byCategory(PROJECTS, 'Tidak ada').length, 0);
});

test('validasi form', () => {
  const f = (value, more = {}) => fieldError({ name: 'message', value, required: true, minLength: 10, validity: { typeMismatch: false }, ...more });
  assert.match(f(''), /wajib/);
  assert.match(f('          '), /wajib/); // spasi saja bukan isi
  assert.match(f('123456789'), /minimal 10/);
  assert.equal(f('1234567890'), '');
  assert.match(f('', { name: 'service', minLength: undefined }), /layanan/);
  assert.match(f('salah', { name: 'email', minLength: -1, validity: { typeMismatch: true } }), /email/);
  assert.equal(f('', { name: 'organization', required: false, minLength: -1 }), '');
});

test('berhasil hanya jika server menyatakan menerima pesan', () => {
  assert.equal(accepted(true, { ok: true }), true);
  assert.equal(accepted(true, { success: true }), true);
  for (const [ok, body] of [[false, { ok: true }], [true, {}], [true, null], [true, { success: false }], [true, { success: 'false' }]]) assert.equal(accepted(ok, body), false);
});

test('tautan email membawa isi pesan utuh', () => {
  const url = new URL(mailLink('a@b.co', 'Pesan dari R&D', 'Baris 1\nHarga? 100% & #1 + ya'));
  assert.equal(url.pathname, 'a@b.co');
  const q = Object.fromEntries(url.search.slice(1).split('&').map(p => p.split('=').map(decodeURIComponent)));
  assert.deepEqual(q, { subject: 'Pesan dari R&D', body: 'Baris 1\nHarga? 100% & #1 + ya' });
});

test('garis senar berbunyi do re mi dari rekaman yang nadanya sesuai catatan', () => {
  [1046.5, 1174.66, 1318.51, 1396.91, 1567.98, 1760, 1975.53, 2093].forEach((hz, i) => assert.ok(Math.abs(noteHz(i) - hz) < .02, `nada ${i}`));
  const wav = readFileSync(file(SAMPLE)), rate = wav.readUInt32LE(24);
  const w = Array.from({ length: (wav.length - 44) / 2 }, (_, i) => wav.readInt16LE(44 + i * 2) / 32768);
  // Nada yang terdengar: berapa kali gelombangnya naik melewati nol per detik.
  let up = 0;
  for (let i = rate * .05; i < rate * .35; i++) if (w[i - 1] < 0 && w[i] >= 0) up++;
  assert.ok(Math.abs(up / .3 / SAMPLE_HZ - 1) < .012, `terdengar ${up / .3} Hz`);
  assert.ok(Math.max(...w.map(Math.abs)) <= 1 && Math.abs(w.at(-1)) < 1e-3);
});

test('empat halaman saling tertaut dan semua berkasnya ada', () => {
  const pages = ['index.html', 'project.html', 'about.html', 'contact.html'];
  for (const p of pages) {
    const html = read(p);
    for (const other of pages) assert.ok(html.includes(`href="${other}"`), `${p} belum menautkan ${other}`);
    for (const [, src] of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) assert.ok(existsSync(file(src)), `${p}: ${src}`);
  }
});

test('isi yang tidak boleh muncul', () => {
  for (const p of ['index.html', 'project.html', 'about.html', 'contact.html', 'js/content.js', 'js/main.js']) assert.doesNotMatch(read(p), /portofolio|bekasi/i, p);
});

test('setiap teks punya versi Inggris', () => {
  const pairs = v => v && typeof v === 'object' ? ('id' in v ? [v] : Object.values(v).flatMap(pairs)) : [];
  for (const p of pairs([SITE, PROJECTS, CERTIFICATES])) assert.ok(p.id && p.en, JSON.stringify(p));
  const keys = [];
  for (const f of ['index.html', 'project.html', 'about.html', 'contact.html', 'js/main.js']) {
    for (const [, k] of read(f).matchAll(/ data-t>([^<$]+)</g)) keys.push(k);
    for (const [tag] of read(f).matchAll(/<[^>]+ data-t-label[^>]*>/g)) keys.push(tag.match(/aria-label="([^"]+)"/)[1]);
    for (const [, k] of read(f).matchAll(/placeholder="([^"]+)" data-t-placeholder/g)) keys.push(k);
    for (const [, k] of read(f).matchAll(/data-missing="([^"]+)"/g)) keys.push(k);
  }
  for (const f of ['main', 'home', 'project', 'about', 'contact', 'rows', 'logic', 'sound']) {
    const js = read(`js/${f}.js`);
    for (const [, k] of js.matchAll(/\bt\('([^']+)'/g)) keys.push(k);
    for (const [, a, b] of js.matchAll(/report\((?:err[^']+[^?]*\? )?'([^']+)'(?:\s*: '([^']+)')?/g)) keys.push(a, b);
    for (const [, a, b] of js.matchAll(/\bt\(paused \? '([^']+)' : '([^']+)'/g)) keys.push(a, b);
  }
  for (const [, k] of read('js/main.js').matchAll(/\['\w+', '([^']+)', '\w+\.html'\]/g)) keys.push(k);
  keys.push('Kirim lewat email', 'Kirim pesan');
  keys.push(...categoriesOf(PROJECTS).filter(c => c !== 'Web'));
  assert.ok(keys.length > 50);
  for (const k of keys.filter(Boolean)) if (k !== 'TimeoutError') assert.ok(EN[k], `belum ada terjemahan: ${k}`);
});
