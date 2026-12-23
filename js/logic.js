'use strict';
// Aturan filter dan form tanpa DOM, supaya bisa diuji lewat `node --test`.
const categoriesOf = projects => [...new Set(projects.map(p => p.category))];
const byCategory = (projects, category) => projects.filter(p => !category || p.category === category);

// Menerima elemen input langsung.
const fieldError = ({ name, value, required, minLength, validity }) => {
  const text = value.trim();
  if (required && !text) return name === 'service' ? t('Pilih salah satu layanan.') : t('Bagian ini wajib diisi.');
  if (validity.typeMismatch) return t('Format email belum benar, contoh: nama@domain.com.');
  if (text && minLength > 0 && text.length < minLength) return t('Isi minimal {n} karakter.', minLength);
  return '';
};

// shortcut: beberapa aplikasi email memotong tautan di atas 2.000 karakter; sambungkan formEndpoint kalau pesan panjang sering masuk.
const mailLink = (to, subject, body) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

// Pesan dianggap terkirim hanya jika server benar-benar menyatakan menerimanya.
const accepted = (httpOk, body) => httpOk && (body?.success === true || body?.ok === true);
