'use strict';
// Bahasa situs. t() menerima pasangan { id, en } dari content.js, atau teks Indonesia yang terjemahannya ada di EN.
const EN = {
  'Beranda': 'Home',
  'Proyek': 'Projects',
  'Tentang': 'About',
  'Kontak': 'Contact',
  'Mari berkarya bersama': 'Let’s work together',
  'Langsung ke konten': 'Skip to content',
  'Navigasi utama': 'Main navigation',
  'Tutup': 'Close',
  'Pilih bahasa': 'Choose language',
  'Waktu lokal': 'Local time',
  'Hubungi saya': 'Get in touch',
  'Tautan belum diisi': 'Links not added yet',
  'Alamat email belum diisi': 'Email address not added yet',

  'Jeda gerak nama': 'Pause the moving name',
  'Lanjutkan gerak nama': 'Resume the moving name',
  'Tentang saya': 'About me',
  'Lihat semua proyek': 'See all projects',
  'Proyek pilihan': 'Selected projects',
  'Suara': 'Sound',
  'nyala': 'on',
  'mati': 'off',
  'Kuliah': 'Studying',
  'dan {n} lainnya': 'and {n} more',

  'Filter kategori': 'Filter by category',
  'Semua': 'All',
  'Aplikasi web': 'Web app',
  'Aplikasi ponsel': 'Mobile app',
  'Judul': 'Title',
  'Kategori': 'Category',
  'Tahun': 'Year',
  '{n} proyek ditampilkan': '{n} projects shown',
  'Gambar proyek terpilih': 'Image of the selected project',
  'Tampilan': 'Screenshot of',
  'Buka proyek': 'Open project',
  'Tautan belum tersedia': 'Link not available yet',
  'Gambar belum tersedia': 'Image not available yet',
  'Tahun belum diisi': 'Year not added yet',

  'Foto': 'Photo of',
  'Foto belum tersedia': 'Photo not available yet',
  'Bio belum diisi.': 'Bio not added yet.',
  'Sertifikat': 'Certificates',
  'Gambar sertifikat': 'Certificate image:',
  'Gambar sertifikat terpilih': 'Image of the selected certificate',
  'Nama': 'Name',
  'Penerbit': 'Issuer',
  'Yang bisa saya bantu': 'How I can help',
  'Layanan belum diisi': 'Services not added yet',

  'Siapa nama Anda?': 'What’s your name?',
  'Apa email Anda?': 'What’s your email?',
  'Dari organisasi mana?': 'Which organisation are you from?',
  '(opsional)': '(optional)',
  'Layanan apa yang Anda butuhkan?': 'What do you need help with?',
  'Pilih layanan': 'Choose a service',
  'Lainnya': 'Other',
  'Ceritakan kebutuhan Anda': 'Tell me about your project',
  'Kirim pesan': 'Send message',
  'Kirim lewat email': 'Send by email',
  'Terkirim': 'Sent',
  'Nama lengkap': 'Full name',
  'nama@domain.com': 'name@domain.com',
  'Kampus, komunitas, atau usaha': 'Campus, community, or business',
  'Halo Fadhil, saya butuh…': 'Hi Fadhil, I need…',
  'Pesan dari {n}': 'Message from {n}',
  'Tombol ini membuka aplikasi email Anda dengan pesan yang sudah terisi.': 'This button opens your email app with the message filled in.',
  'Lanjutkan di aplikasi email Anda, lalu tekan kirim di sana. Kalau tidak terbuka, salin isi pesannya.': 'Continue in your email app and press send there. If it doesn’t open, copy the message.',
  'Salin isi pesan': 'Copy message',
  'Media sosial': 'Social media',
  'Organisasi': 'Organisation',
  'Layanan': 'Service',
  'Pilih salah satu layanan.': 'Choose one service.',
  'Bagian ini wajib diisi.': 'This field is required.',
  'Format email belum benar, contoh: nama@domain.com.': 'That email doesn’t look right. Example: name@domain.com.',
  'Isi minimal {n} karakter.': 'Enter at least {n} characters.',
  'Formulir ini belum tersambung, jadi pesan belum bisa dikirim.': 'This form isn’t connected yet, so messages can’t be sent.',
  'Belum terkirim. Periksa bagian yang ditandai.': 'Not sent. Check the marked fields.',
  'Belum terkirim. Formulir ini belum tersambung, tetapi isi pesan bisa disalin.': 'Not sent. This form isn’t connected yet, but you can copy your message.',
  'Mengirim pesan…': 'Sending message…',
  'Pesan terkirim. Terima kasih!': 'Message sent. Thank you!',
  'Server tidak menjawab, jadi pesan belum pasti terkirim. Isinya masih ada di formulir.': 'The server didn’t respond, so your message may not have been sent. It’s still in the form.',
  'Pesan gagal dikirim. Isinya masih ada di formulir, silakan coba lagi.': 'Your message wasn’t sent. It’s still in the form, so please try again.',
  'Isi pesan sudah disalin, tetapi belum terkirim.': 'Message copied, but not sent.',
  'Browser menolak penyalinan. Pilih dan salin teksnya langsung dari formulir.': 'Your browser blocked copying. Select and copy the text from the form.',
};
let lang = 'id';
try { if (localStorage.getItem('rk-lang') === 'en') lang = 'en'; } catch { /* penyimpanan diblokir: mulai dari Indonesia */ }
const t = (text, n) => (text?.id ? text[lang] ?? text.id : lang === 'en' ? EN[text] ?? text : text)?.replace('{n}', n);
// Teks Indonesia di HTML sekaligus menjadi kunci terjemahannya.
// Dipanggil di tiap halaman sebelum tirai dan navigasi digambar, lalu oleh main.js untuk sisanya.
const translate = () => {
  document.documentElement.lang = lang;
  for (const n of document.querySelectorAll('[data-t]')) n.textContent = t(n.dataset.t ||= n.textContent);
  for (const n of document.querySelectorAll('[data-t-label]')) n.setAttribute('aria-label', t(n.dataset.tLabel ||= n.getAttribute('aria-label')));
  for (const n of document.querySelectorAll('[data-t-placeholder]')) n.placeholder = t(n.dataset.tPlaceholder ||= n.placeholder);
  for (const n of document.querySelectorAll('[data-text]')) {
    const value = t(SITE[n.dataset.text]);
    if (value) n.textContent = value;
    else n.hidden = true;
  }
  const job = document.querySelector('.job');
  if (!job.textContent) job.textContent = t(SITE.jobs[0]) ?? '';
};
