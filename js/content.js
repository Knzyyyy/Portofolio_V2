// SEMUA ISI SITUS ADA DI FILE INI.
// Teks yang berbeda per bahasa ditulis berpasangan: { id: 'Indonesia', en: 'English' }. Teks biasa dipakai di kedua bahasa.
// Nilai null berarti belum ada; situs menampilkan placeholder yang jelas, bukan tebakan.
const SITE = {
  name: 'Fadhil Saputro',
  // Diketik bergantian di bawah nama, pojok kiri atas.
  jobs: [
    { id: 'Pengembang UI', en: 'UI Developer' },
    { id: 'Desainer UI/UX', en: 'UI/UX Designer' },
    { id: 'Pengembang Full Stack', en: 'Full Stack Developer' },
  ],
  role: { id: 'Desain & pengembangan', en: 'Design & development' },
  location: 'Indonesia',
  tagline: { id: 'Web dan aplikasi untuk kebutuhan yang nyata.', en: 'Web and mobile apps for real, everyday needs.' },
  intro: {
    id: 'Saya Fadhil, mahasiswa Sistem Informasi. Saya merancang tampilannya, lalu membangunnya sampai siap dipakai.',
    en: 'I’m Fadhil, an Information Systems student. I design the interface, then build it until it’s ready to use.',
  },
  greetings: [['Halo', 'id'], ['Hello', 'en'], ['Bonjour', 'fr'], ['Hola', 'es'], ['こんにちは', 'ja'], ['Ciao', 'it'], ['안녕하세요', 'ko']], // dimulai dari bahasa terpilih, tiap kata sekitar setengah detik

  // Foto Home dan Contact: latar transparan (PNG/WebP). Foto About: foto biasa.
  introPhoto: 'assets/foto-beranda-tajam.webp',
  contactPhoto: 'assets/foto-potong.webp', // lingkaran kecil di Contact
  aboutPhoto: 'assets/foto.webp',
  aboutPhoto2: 'assets/foto-cermin.webp', // foto kedua, hanya di halaman About

  aboutTitle: { id: 'Di balik karya', en: 'Behind the projects' },
  bio: { id: 'Saya Fadhil, mahasiswa Sistem Informasi.', en: 'I’m Fadhil, an Information Systems student.' },
  // Kata singkat di antara dua foto halaman About.
  needsTitle: { id: 'Proyek saya berangkat dari kebutuhan di sekitar.', en: 'My projects start with needs close to me.' },
  needs: [
    { id: 'Laporan layanan kampus', en: 'Campus service reports' },
    { id: 'Ringkasan materi belajar', en: 'Study summaries' },
    { id: 'Informasi masjid', en: 'Mosque information' },
    { id: 'Hadiah digital', en: 'Digital gifts' },
  ],
  // Ringkasan bio untuk Beranda.
  aboutShort: {
    id: 'Proyek saya berangkat dari kebutuhan di sekitar, dari informasi masjid sampai laporan layanan kampus.',
    en: 'My projects start with needs close to me, from a mosque’s information to campus service reports.',
  },
  contactShort: {
    id: 'Punya ide situs, aplikasi, atau desain? Ceritakan kebutuhan Anda lewat formulir, atau langsung kirim email.',
    en: 'Have a website, app, or design in mind? Tell me what you need through the form, or email me directly.',
  },
  education: { id: 'Sistem Informasi, Universitas Bina Sarana Informatika', en: 'Information Systems, Universitas Bina Sarana Informatika' },
  services: [
    {
      title: { id: 'Pengembangan web', en: 'Web development' },
      detail: { id: 'Situs informasi, situs pribadi, dan aplikasi web, dari rancangan sampai tayang.', en: 'Information sites, personal sites, and web apps, from first draft to launch.' },
    },
    {
      title: { id: 'Aplikasi ponsel', en: 'Mobile apps' },
      detail: { id: 'Aplikasi berbasis Flutter, dari alur layar sampai antarmukanya.', en: 'Flutter apps, from screen flow to interface.' },
    },
    {
      title: { id: 'Desain antarmuka', en: 'Interface design' },
      detail: { id: 'Desain visual, prototipe, dan interaksi yang bisa dicoba sebelum dibangun.', en: 'Visual design, prototypes, and interactions you can try before anything is built.' },
    },
  ],

  email: 'fadhilsaputro205@gmail.com',
  formEndpoint: null, // alamat https penerima form, lihat README
  social: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/fadhil-saputro-205sptro' },
    { label: 'GitHub', url: 'https://github.com/Knzyyyy' },
    { label: 'Instagram', url: 'https://www.instagram.com/dhilsptro/' },
  ],
  timeZone: 'Asia/Jakarta',
  timeZoneLabel: { id: 'WIB', en: 'GMT+7' },
};

// Satu proyek = satu entri. Filter dibuat otomatis dari `category`; terjemahan kategori ada di js/lang.js.
const PROJECTS = [
  {
    title: 'Knzy Studio', category: 'Web', year: null, image: 'assets/knzy-studio.webp', url: 'https://web-knzystudio.vercel.app/',
    text: { id: 'Kado berupa situs pribadi untuk hari jadi dan ulang tahun.', en: 'Personal websites as anniversary and birthday gifts.' },
  },
  {
    title: 'CampusCare', category: 'Aplikasi web', year: null, image: 'assets/campuscare.webp', url: 'https://github.com/Knzyyyy/Campuscare',
    text: { id: 'Tempat melaporkan dan memantau layanan kampus.', en: 'A place to report and track campus services.' },
  },
  {
    title: 'Masjid Ash Shulaha', category: 'Web', year: null, image: 'assets/masjid.webp', url: 'https://masjid-ashshulaha.vercel.app/',
    text: { id: 'Jadwal salat, kegiatan, sejarah, dan kontak masjid dalam satu situs.', en: 'Prayer times, activities, history, and contacts for the mosque in one site.' },
  },
  {
    title: 'PDF to Markdown', category: 'Aplikasi web', year: null, image: 'assets/pdf-to-markdown.webp', url: 'https://github.com/Knzyyyy/pdf-to-markdown',
    text: { id: 'Mengubah dokumen PDF menjadi teks Markdown.', en: 'Converts PDF documents into Markdown text.' },
  },
  {
    title: 'AI Tutor', category: 'Aplikasi ponsel', year: 2026, image: null, url: null,
    text: { id: 'Mengubah materi belajar menjadi ringkasan, kartu belajar, dan kuis.', en: 'Turns study material into summaries, flashcards, and quizzes.' },
  },
];

// Sertifikat di About. `text` adalah keterangan apa adanya, misalnya peserta atau lulus.
const CERTIFICATES = [
  {
    title: 'AI Agent for Programming', issuer: 'IBM SkillsBuild, Hacktiv8', year: 2026, image: 'assets/sertifikat-ai-agent.webp',
    text: { id: 'Selesai dengan proyek akhir.', en: 'Completed with a final project.' },
  },
  {
    title: { id: 'Lomba Desain UI/UX', en: 'UI/UX Design Competition' }, issuer: 'HIMSI UBSI', year: 2026, image: 'assets/sertifikat-ui-ux.webp',
    text: { id: 'Peserta SICOMP 2026.', en: 'Participant, SICOMP 2026.' },
  },
  {
    title: { id: 'Sistem Basis Data', en: 'Database Systems' }, issuer: { id: 'Komunitas PHP Indonesia', en: 'PHP Indonesia Community' }, year: 2025, image: 'assets/sertifikat-basis-data.webp',
    text: { id: 'Lulus uji kompetensi berbasis industri.', en: 'Passed an industry-based competency exam.' },
  },
  {
    title: { id: 'Desain Grafis', en: 'Graphic Design' }, issuer: 'Tempat Belajar', year: 2023, image: 'assets/sertifikat-desain-grafis.webp',
    text: { id: 'Kursus singkat dua hari.', en: 'Two-day mini course.' },
  },
  {
    title: { id: 'Praktik Kerja Lapangan', en: 'Internship' }, issuer: 'Jakarta Global University', year: 2021, image: 'assets/sertifikat-pkl.webp',
    text: { id: 'Selesai dengan predikat Baik.', en: 'Completed with a grade of “Good”.' },
  },
];
