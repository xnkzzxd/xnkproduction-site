// XNK — semua teks dan data situs ada di file ini.
// Ubah teks di sini, lalu jalankan `node tools/build.mjs` (Cloudflare menjalankannya otomatis).
// Format teks dua bahasa: { id: 'Bahasa Indonesia', en: 'English' }.
// Harga yang belum diisi: biarkan '' (kosong) -> tampil "Hubungi kami".

const WA = '6288221254305';

export default {
  site: {
    name: 'XNK',
    descriptor: 'Production',
    url: 'https://xnkproduction.web.id',
    legalName: '', // isi bila sudah punya badan usaha (CV / PT)
    founder: 'Yandura Jizdan',
    city: 'Purwokerto',
    region: 'Banyumas, Jawa Tengah',
    year: 2026,
    analyticsToken: '', // token Cloudflare Web Analytics; kosong = mati
    showreelId: '', // isi ID YouTube showreel bila sudah ada
  },

  contact: {
    whatsapp: WA,
    email: 'xnkzzxd@gmail.com',
    instagram: 'https://www.instagram.com/xnk.productions/',
    instagramHandle: '@xnk.productions',
    founderInstagram: 'https://www.instagram.com/jiz.dan/',
    youtube: 'https://www.youtube.com/@xnk.productions',
    linktree: 'https://linktr.ee/xnkproduction',
  },

  // Pesan WhatsApp yang sudah terisi untuk tiap tombol.
  wa: {
    umum: { id: 'Halo XNK, saya ingin ngobrol soal kebutuhan bisnis saya.', en: 'Hi XNK, I would like to talk about my business needs.' },
    coach: { id: 'Halo XNK, saya tertarik pakai XNK Coach untuk klien saya.', en: 'Hi XNK, I am interested in using XNK Coach for my clients.' },
    gymos: { id: 'Halo XNK, saya ingin konsultasi XNK Gym OS untuk gym saya.', en: 'Hi XNK, I would like a consultation about XNK Gym OS for my gym.' },
    landing: { id: 'Halo XNK, saya butuh landing page + WhatsApp untuk usaha saya.', en: 'Hi XNK, I need a landing page with WhatsApp for my business.' },
    booking: { id: 'Halo XNK, saya butuh sistem booking untuk usaha saya.', en: 'Hi XNK, I need a booking system for my business.' },
    custom: { id: 'Halo XNK, saya ingin dibuatkan sistem custom.', en: 'Hi XNK, I would like a custom system built.' },
    video: { id: 'Halo XNK, saya butuh jasa video.', en: 'Hi XNK, I need a video job done.' },
  },

  seo: {
    title: { id: 'XNK — Aplikasi & sistem digital untuk bisnis fitness dan usaha lokal', en: 'XNK — Apps and digital systems for fitness businesses and local brands' },
    description: {
      id: 'XNK membuat XNK Coach untuk personal trainer dan XNK Gym OS untuk gym, plus landing page, sistem booking, dan video untuk usaha lokal. Dari Purwokerto.',
      en: 'XNK makes XNK Coach for personal trainers and XNK Gym OS for gyms, plus landing pages, booking systems and video for local businesses. From Purwokerto.',
    },
  },

  nav: [
    { href: '#aplikasi', label: { id: 'Aplikasi', en: 'Apps' } },
    { href: '#layanan', label: { id: 'Layanan', en: 'Services' } },
    { href: '#karya', label: { id: 'Karya', en: 'Work' } },
    { href: '#cerita', label: { id: 'Cerita', en: 'Story' } },
    { href: '#kontak', label: { id: 'Kontak', en: 'Contact' } },
  ],

  hero: {
    eyebrow: { id: 'XNK Production · Purwokerto', en: 'XNK Production · Purwokerto' },
    title: { id: 'Dibuat untuk bergerak.', en: 'Made to move.' },
    sub: {
      id: 'Aplikasi dan sistem digital untuk bisnis fitness dan usaha lokal. Dari Purwokerto, untuk Indonesia.',
      en: 'Apps and digital systems for fitness businesses and local brands. Built in Purwokerto, for Indonesia.',
    },
    ctaMain: { id: 'Chat WhatsApp', en: 'Chat on WhatsApp' },
    ctaApps: { id: 'Lihat aplikasi', en: 'See the apps' },
  },

  // Hanya angka yang benar. Jangan tambah angka yang tidak bisa dibuktikan.
  proof: [
    { n: '30+', label: { id: 'video dipublikasikan', en: 'videos published' } },
    { n: '10', label: { id: 'situs & sistem dibangun', en: 'sites & systems built' } },
    { n: '3', label: { id: 'coach memakai XNK Coach', en: 'coaches on XNK Coach' } },
    { n: '2022', label: { id: 'mulai berkarya', en: 'building since' } },
  ],

  apps: {
    eyebrow: { id: 'SC.01 · Aplikasi', en: 'SC.01 · Apps' },
    title: { id: 'Dua aplikasi. Satu tujuan: | Anda fokus melatih.', en: 'Two apps. One goal: | you focus on training.' },
    sub: {
      id: 'Data tiap bisnis terpisah dan milik Anda sendiri. Bisa dibuka di HP dan laptop.',
      en: 'Each business keeps its own data, and it stays yours. Works on phone and laptop.',
    },
    items: [
      {
        key: 'coach',
        name: 'XNK Coach',
        for: { id: 'Untuk personal trainer & studio', en: 'For personal trainers & studios' },
        title: { id: 'Anda melatih. | Sisanya beres.', en: 'You train. | The rest is handled.' },
        body: {
          id: 'Jadwal, latihan, gizi, progres, dan tagihan klien di satu aplikasi. Coach pakai panel di HP, klien pakai portal di HP mereka.',
          en: 'Schedules, workouts, nutrition, progress and client billing in one app. Coaches use a panel on their phone, clients use a portal on theirs.',
        },
        features: [
          { id: 'Booking & jadwal tanpa bolak-balik chat', en: 'Booking and scheduling without back-and-forth chats' },
          { id: 'Program latihan, catatan set, dan rekor klien', en: 'Training programs, set logging and client records' },
          { id: 'Target kalori, menu, dan catatan makan', en: 'Calorie targets, meal plans and food logs' },
          { id: 'Tagihan, pembayaran, dan laporan keuangan', en: 'Invoices, payments and finance reports' },
          { id: 'Tetap bisa dipakai tanpa sinyal', en: 'Keeps working without signal' },
        ],
        price: { id: 'Free 3 klien · Starter Rp 99rb/bulan · coba Pro 14 hari', en: 'Free for 3 clients · Starter Rp 99k/month · 14-day Pro trial' },
        // Satu layar per fitur (urutan sama dengan features). device: 'phone' | 'laptop'.
        device: 'phone',
        shots: ['coach-jadwal', 'klien-latihan', 'klien-makan', 'coach-keuangan', 'klien-hari-ini'],
        links: [
          { href: 'https://xnkcoach.id/daftar/', label: { id: 'Daftar gratis', en: 'Sign up free' } },
          { href: 'https://xnkcoach.id/demo/', label: { id: 'Coba demo', en: 'Try the demo' } },
        ],
        wa: 'coach',
        waLabel: { id: 'Chat soal XNK Coach', en: 'Ask about XNK Coach' },
      },
      {
        key: 'gymos',
        name: 'XNK Gym OS',
        for: { id: 'Untuk pemilik gym', en: 'For gym owners' },
        title: { id: 'Kelola gym Anda | dari satu sistem.', en: 'Run your gym | from one system.' },
        body: {
          id: 'Membership, kasir, check-in QR, PT & kelas, staf, dan laporan owner. Disesuaikan dengan alur kerja gym Anda.',
          en: 'Memberships, point of sale, QR check-in, PT & classes, staff and owner reports. Shaped around how your gym works.',
        },
        features: [
          { id: 'Owner: pendapatan, member, kehadiran, laporan', en: 'Owner: revenue, members, attendance, reports' },
          { id: 'Front desk: registrasi, kasir, check-in, booking kelas', en: 'Front desk: sign-ups, POS, check-in, class booking' },
          { id: 'Member: kartu digital, riwayat, check-in mandiri', en: 'Members: digital card, history, self check-in' },
          { id: 'Pengingat WhatsApp dan QRIS', en: 'WhatsApp reminders and QRIS payments' },
          { id: 'Shift dan peran staf', en: 'Staff shifts and roles' },
        ],
        price: { id: 'Setup Rp 4,5jt + Rp 299rb/bulan', en: 'Setup Rp 4.5M + Rp 299k/month' },
        usedBy: { id: 'Dipakai Alfa Fitness Medan', en: 'Used by Alfa Fitness Medan' },
        device: 'laptop',
        shots: ['gymos-owner', 'gymos-pos', 'gymos-member', 'gymos-checkin', 'gymos-owner'],
        sampleNote: { id: 'Tampilan dengan contoh data', en: 'Shown with sample data' },
        links: [
          { href: '/gym-os/', label: { id: 'Detail & harga', en: 'Details & pricing' } },
          { href: '/gym-os/#demo', label: { id: 'Coba demo', en: 'Try the demo' } },
        ],
        wa: 'gymos',
        waLabel: { id: 'Konsultasi gratis', en: 'Free consultation' },
      },
    ],
  },

  services: {
    eyebrow: { id: 'SC.02 · Bikin bareng XNK', en: 'SC.02 · Build with XNK' },
    title: { id: 'Butuh situs atau sistem sendiri? | Kami kerjakan.', en: 'Need your own site or system? | We build it.' },
    sub: {
      id: 'Kami berangkat dari video, jadi kami peduli bagaimana usaha Anda terlihat, bukan cuma cara kerjanya.',
      en: 'We started in video, so we care how your business looks, not only how it runs.',
    },
    from: { id: 'Mulai', en: 'From' },
    ask: { id: 'Hubungi kami', en: 'Ask us' },
    items: [
      { key: 'landing', icon: 'globe', title: { id: 'Landing page + WhatsApp', en: 'Landing page + WhatsApp' },
        body: { id: 'Pelanggan menemukan Anda di Google, lalu langsung chat.', en: 'Customers find you on Google, then chat with you right away.' },
        example: 'Abduh Garage', price: '' },
      { key: 'booking', icon: 'calendar', title: { id: 'Sistem booking', en: 'Booking system' },
        body: { id: 'Jadwal terisi sendiri, tanpa bolak-balik pesan.', en: 'Your schedule fills itself, without endless messages.' },
        example: 'Gerai Land (contoh)', price: '' },
      { key: 'custom', icon: 'layers', title: { id: 'Sistem custom', en: 'Custom system' },
        body: { id: 'Alur kerja usaha Anda, dijadikan aplikasi.', en: 'Your business workflow, turned into an app.' },
        example: 'Alfa Fitness Medan', price: '' },
      { key: 'video', icon: 'film', title: { id: 'Video kecil', en: 'Small video jobs' },
        body: { id: 'Reels, dokumentasi event, aftermovie. Rapi dan jujur.', en: 'Reels, event coverage, aftermovies. Clean and honest.' },
        example: 'ICMA-SURE, Unsoed', price: '' },
    ],
  },

  work: {
    eyebrow: { id: 'SC.03 · Karya', en: 'SC.03 · Work' },
    title: { id: 'Yang sudah kami kerjakan.', en: "What we've built." },
    tags: {
      klien: { id: 'Klien', en: 'Client' },
      produk: { id: 'Produk XNK', en: 'XNK product' },
      contoh: { id: 'Contoh desain', en: 'Sample design' },
    },
    filterAll: { id: 'Semua', en: 'All' },
    visit: { id: 'Buka situs', en: 'Visit site' },
    sites: [
      { key: 'alfa-fitness', name: 'Alfa Fitness Medan', tag: 'klien', url: 'https://alfafitness.id',
        what: { id: 'Landing page + sistem manajemen gym', en: 'Landing page + gym management system' } },
      { key: 'kinex', name: 'KINEX', tag: 'klien', url: 'https://kinex.id',
        what: { id: 'Situs web', en: 'Website' } },
      { key: 'abduh-garage', name: 'Abduh Garage', tag: 'klien', url: 'https://abduhgarage.web.id',
        what: { id: 'Landing page bengkel + WhatsApp', en: 'Garage landing page + WhatsApp' } },
      { key: 'xnk-coach', name: 'XNK Coach', tag: 'produk', url: 'https://xnkcoach.id/',
        what: { id: 'Aplikasi personal trainer', en: 'Personal trainer app' } },
      { key: 'gym-os', name: 'XNK Gym OS', tag: 'produk', url: '/gym-os/',
        what: { id: 'Sistem manajemen gym', en: 'Gym management system' } },
      { key: 'unloved', name: 'UnLoved', tag: 'produk', url: 'https://unloved.cloud',
        what: { id: 'Marketplace preloved mahasiswa Unsoed', en: 'Preloved marketplace for Unsoed students' } },
      { key: 'gerai-land', name: 'Gerai Land Mini Soccer', tag: 'contoh', url: 'https://zrdt-merch.github.io/gerai-land',
        what: { id: 'Booking lapangan', en: 'Pitch booking' } },
      { key: 'everest', name: 'Everest Foto Studio', tag: 'contoh', url: 'https://zrdt-merch.github.io/everest',
        what: { id: 'Landing page studio foto', en: 'Photo studio landing page' } },
      { key: 'harra-dental', name: 'Harra Dental Care', tag: 'contoh', url: 'https://zrdt-merch.github.io/harra-dental',
        what: { id: 'Landing page klinik gigi', en: 'Dental clinic landing page' } },
      { key: 'dentalio', name: 'DENTALiO', tag: 'contoh', url: 'https://zrdt-merch.github.io/dentalio',
        what: { id: 'Landing page praktik dokter gigi', en: 'Dental practice landing page' } },
      { key: 'zerodot', name: 'ZERODOT', tag: 'contoh', url: 'https://zrdt-merch.github.io/shop',
        what: { id: 'Toko kaos custom + checkout WhatsApp', en: 'Custom tee shop + WhatsApp checkout' } },
    ],
  },

  video: {
    eyebrow: { id: 'SC.04 · Video', en: 'SC.04 · Video' },
    title: { id: 'Awalnya kami merekam.', en: 'We started behind the camera.' },
    sub: {
      id: 'Event kampus, konferensi, olahraga, dan tempat-tempat di Banyumas.',
      en: 'Campus events, conferences, sport and places around Banyumas.',
    },
    reelSoon: { id: 'Showreel segera', en: 'Showreel coming soon' },
    play: { id: 'Putar', en: 'Play' },
    channel: { id: 'Semua video di YouTube', en: 'All videos on YouTube' },
    // frame = gambar asli dari video (1–3) untuk sampul; frames = gambar yang boleh dipakai di montase.
    // fx, fy = titik fokus potongan (0–100), zoom = perbesaran (untuk menyembunyikan teks/watermark).
    items: [
      { id: 'UuQCtS3cFIY', title: 'The 6th ICMA-SURE', cat: { id: 'Aftermovie konferensi', en: 'Conference aftermovie' }, year: 2023, frame: 2, frames: [1, 2, 3], fx: 50, fy: 40, zoom: 1.1 },
      { id: 'EXjDVkKZlyE', title: 'Fun Aerobic & Zumba Party', cat: { id: 'Dokumentasi event', en: 'Event coverage' }, year: 2024, frame: 2, frames: [1, 2, 3], fx: 55, fy: 50, zoom: 1.1 },
      { id: 'AoywdFBjgJo', title: 'PJBL Bola Basket', cat: { id: 'Video olahraga', en: 'Sport film' }, year: 2022, frame: 3, frames: [1, 2, 3], fx: 60, fy: 45, zoom: 1.1 },
      { id: 'vlJ6y_XW_fE', title: 'Tenis Meja Penjas Unsoed', cat: { id: 'Highlight olahraga', en: 'Sport highlight' }, year: 2024, frame: 1, frames: [1, 2], fx: 40, fy: 75, zoom: 1.35 },
      { id: 'BI43dIBtz9o', title: 'Pengabdian Masyarakat Penjas Unsoed', cat: { id: 'Dokumenter', en: 'Documentary' }, year: 2023, frame: 1, frames: [1, 2, 3], fx: 30, fy: 15, zoom: 1.4 },
      { id: 'ESGUPHH_550', title: 'Taman Randu Bengkong', cat: { id: 'Video destinasi', en: 'Destination film' }, year: 2024, frame: 1, frames: [1, 2, 3], fx: 50, fy: 40, zoom: 1.2 },
      { id: 'K2T88dolkFA', title: 'Eduwira · LIDM 2024', cat: { id: 'Video kompetisi nasional', en: 'National competition film' }, year: 2024, frame: 3, frames: [3], fx: 55, fy: 35, zoom: 1.25 },
      { id: 'qBkQx422BS0', title: 'Kuliah Umum Penjas 21', cat: { id: 'Dokumentasi kampus', en: 'Campus coverage' }, year: 2023, frame: 2, frames: [1, 2, 3], fx: 60, fy: 35, zoom: 1.2 },
    ],
  },

  story: {
    eyebrow: { id: 'SC.05 · Cerita', en: 'SC.05 · Story' },
    title: { id: 'Dari arena, ke kamera, | ke kode.', en: 'From the arena, to the camera, | to code.' },
    body: [
      {
        id: 'Yandura Jizdan menghabiskan 15 tahun sebagai atlet: juara nasional pencak silat dan senam aerobik, pelatih pencak silat bersertifikat, dan juri atletik nasional.',
        en: 'Yandura Jizdan spent 15 years as an athlete: national champion in pencak silat and aerobic gymnastics, a certified pencak silat coach and a national athletics judge.',
      },
      {
        id: 'Sambil kuliah Pendidikan Jasmani di Unsoed, ia mendirikan XNK tahun 2022 sebagai studio video. Sejak 2025 ia melatih klien personal di Purwokerto, lalu menulis sendiri aplikasi yang ia butuhkan. Aplikasi itu sekarang dipakai coach dan gym lain.',
        en: 'While studying Physical Education at Unsoed, he started XNK in 2022 as a video studio. Since 2025 he has trained personal clients in Purwokerto, then wrote the apps he needed himself. Other coaches and gyms now run on them.',
      },
    ],
    quote: {
      id: 'XNK dibuat oleh orang yang paham latihan, karena ia sendiri melatih setiap hari.',
      en: 'XNK is made by someone who knows training, because he coaches every day.',
    },
    founderLink: { id: 'Instagram pendiri', en: "Founder's Instagram" },
    timeline: [
      { year: '2009', text: { id: 'Mulai berlatih dan bertanding sebagai atlet', en: 'Starts training and competing as an athlete' } },
      { year: '2022', text: { id: 'XNK lahir sebagai studio video · pelatih pencak silat · mulai kuliah Pendidikan Jasmani Unsoed', en: 'XNK starts as a video studio · pencak silat coach · starts Physical Education at Unsoed' } },
      { year: '2023', text: { id: 'Juara 2 senam virtual tingkat nasional · mulai melatih calisthenics', en: '2nd place in national virtual gymnastics · begins coaching calisthenics' } },
      { year: '2024', text: { id: 'Video untuk LIDM nasional · situs dan sistem untuk usaha lokal', en: 'Film for the national LIDM · sites and systems for local businesses' } },
      { year: '2025', text: { id: 'Personal trainer sejak Januari · XNK Coach dan XNK Gym OS', en: 'Personal trainer since January · XNK Coach and XNK Gym OS' } },
      { year: '2027', text: { id: 'Pindah rumah ke xnkproduction.com', en: 'Moving home to xnkproduction.com' } },
    ],
    recordTitle: { id: 'Rekam jejak', en: 'Track record' },
    // event: nama kejuaraan (opsional). source: tautan bukti (opsional).
    record: [
      { text: { id: 'Juara nasional pencak silat', en: 'National pencak silat champion' }, event: '', source: '' },
      { text: { id: 'Juara nasional senam aerobik', en: 'National aerobic gymnastics champion' }, event: '', source: '' },
      { text: { id: 'Ketua tim, Juara 2 & Juara Harapan 1 Lomba Senam Virtual UNY 2023', en: 'Team captain, 2nd place & 1st honourable mention, UNY Virtual Gymnastics 2023' },
        event: '', source: 'https://jateng.antaranews.com/berita/487353/mahaiswa-unsoed-purwokerto-raih-prestasi-senam-virtual-2023' },
      { text: { id: 'Ketua tim, Juara 2 Senam Virtual UMPP 2023', en: 'Team captain, 2nd place, UMPP Virtual Gymnastics 2023' },
        event: '', source: 'https://old.unsoed.ac.id/index.php/id/delegasi-unsoed-juara-2-senam-virtual-umpp-2023' },
      { text: { id: 'Pelatih pencak silat bersertifikat tingkat kabupaten', en: 'Certified district-level pencak silat coach' }, event: '', source: '' },
      { text: { id: 'Juri atletik nasional bersertifikat', en: 'Certified national athletics judge' }, event: '', source: '' },
    ],
    sourceLabel: { id: 'sumber', en: 'source' },
  },

  testimonials: {
    eyebrow: { id: 'SC.06 · Kata mereka', en: 'SC.06 · In their words' },
    title: { id: 'Testimoni asli segera.', en: 'Real testimonials, coming soon.' },
    note: {
      id: 'Kami tidak memasang testimoni karangan. Kartu di bawah akan diisi kata-kata asli klien.',
      en: "We don't post made-up testimonials. These cards will hold our clients' own words.",
    },
    // Isi quote + name + role untuk menampilkan testimoni asli. Kosong = kartu placeholder.
    items: [
      { quote: '', name: 'Alfa Fitness Medan', role: 'XNK Gym OS' },
      { quote: '', name: 'Coach Claudia', role: 'XNK Coach' },
      { quote: '', name: 'Abduh Garage', role: 'Landing page' },
    ],
    placeholder: { id: '[Placeholder — menunggu testimoni asli]', en: '[Placeholder — awaiting a real testimonial]' },
  },

  contactSection: {
    eyebrow: { id: 'SC.07 · Kontak', en: 'SC.07 · Contact' },
    title: { id: 'Ceritakan | kebutuhan Anda.', en: 'Tell us | what you need.' },
    sub: { id: 'Kami balas di WhatsApp, biasanya di hari yang sama.', en: 'We reply on WhatsApp, usually the same day.' },
    wa: { id: 'Chat WhatsApp', en: 'Chat on WhatsApp' },
    email: { id: 'Email', en: 'Email' },
    ig: { id: 'Instagram', en: 'Instagram' },
  },

  footer: {
    tagline: { id: 'Dibuat untuk bergerak.', en: 'Made to move.' },
    groups: [
      { title: { id: 'Aplikasi', en: 'Apps' }, links: [
        { href: 'https://xnkcoach.id/', label: 'XNK Coach' },
        { href: 'https://xnkcoach.id/demo/', label: { id: 'Demo XNK Coach', en: 'XNK Coach demo' } },
        { href: 'https://app.xnkcoach.id/', label: { id: 'XNK Coach · Masuk', en: 'XNK Coach · Sign in' } },
        { href: '/gym-os/', label: 'XNK Gym OS' },
        { href: 'https://owner.xnkproduction.web.id/', label: 'Gym OS · Owner' },
        { href: 'https://admin.xnkproduction.web.id/', label: 'Gym OS · Admin' },
        { href: 'https://member.xnkproduction.web.id/', label: 'Gym OS · Member' },
      ] },
      { title: { id: 'XNK', en: 'XNK' }, links: [
        { href: '/#layanan', label: { id: 'Layanan', en: 'Services' } },
        { href: '/#karya', label: { id: 'Karya', en: 'Work' } },
        { href: '/#cerita', label: { id: 'Cerita', en: 'Story' } },
        { href: '/privasi/', label: { id: 'Privasi', en: 'Privacy' } },
      ] },
      { title: { id: 'Ikuti', en: 'Follow' }, links: [
        { href: 'https://www.instagram.com/xnk.productions/', label: 'Instagram' },
        { href: 'https://www.youtube.com/@xnk.productions', label: 'YouTube' },
        { href: 'https://linktr.ee/xnkproduction', label: 'Linktree' },
      ] },
    ],
  },

  // Halaman /gym-os/
  gymos: {
    seo: {
      title: { id: 'XNK Gym OS — Sistem operasional gym dalam satu tempat', en: 'XNK Gym OS — Your whole gym in one system' },
      description: {
        id: 'Membership, kasir, check-in QR, PT & kelas, staf, dan laporan owner dalam satu sistem. Disesuaikan dengan gym Anda. Coba demonya.',
        en: 'Memberships, POS, QR check-in, PT & classes, staff and owner reports in one system, shaped around your gym. Try the demo.',
      },
    },
    eyebrow: { id: 'XNK Gym OS', en: 'XNK Gym OS' },
    title: { id: 'Kelola gym Anda. | Dari satu sistem.', en: 'Run your gym. | From one system.' },
    sub: {
      id: 'Membership, pembayaran, check-in, PT, kelas, kasir, staf, laporan, dan layanan mandiri member. Mengikuti cara gym Anda bekerja.',
      en: 'Memberships, payments, check-in, PT, classes, POS, staff, reports and member self-service. Built around how your gym already works.',
    },
    roles: [
      { key: 'owner', name: 'Owner', url: 'https://owner.xnkproduction.web.id/', shot: 'gymos-owner',
        body: { id: 'Pendapatan, member aktif, retensi, kehadiran, performa kelas dan produk. Semua angka di satu layar.', en: 'Revenue, active members, retention, attendance, class and product performance. Every number on one screen.' } },
      { key: 'admin', name: 'Front desk', url: 'https://admin.xnkproduction.web.id/', shot: 'gymos-pos',
        body: { id: 'Registrasi member baru, member pasangan, kunjungan harian, perpanjangan, kasir, check-in QR, dan booking kelas.', en: 'New members, couple memberships, day visits, renewals, POS, QR check-in and class booking.' } },
      { key: 'member', name: 'Member', url: 'https://member.xnkproduction.web.id/', shot: 'gymos-member',
        body: { id: 'Masuk dengan nomor WhatsApp. Status membership, kartu member digital, riwayat, dan program latihan.', en: 'Sign in with a WhatsApp number. Membership status, digital member card, history and training programs.' } },
    ],
    featuresTitle: { id: 'Semua yang dipakai gym setiap hari', en: 'Everything a gym uses every day' },
    features: [
      { t: { id: 'Registrasi & transaksi', en: 'Sign-ups & transactions' }, d: { id: 'Member baru, pasangan, kunjungan harian, perpanjangan, diskon manual, tunai dan QRIS.', en: 'New members, couples, day visits, renewals, manual discounts, cash and QRIS.' } },
      { t: { id: 'Membership & paket', en: 'Memberships & packages' }, d: { id: 'Paket PT dan kelas, sisa sesi, dan masa berlaku yang dihitung otomatis.', en: 'PT and class packages, sessions left and expiry dates, calculated for you.' } },
      { t: { id: 'Kasir (POS)', en: 'Point of sale' }, d: { id: 'Grid produk, keranjang, tunai dan QRIS, kasir yang selalu siap di samping.', en: 'Product grid, cart, cash and QRIS, always one tap away.' } },
      { t: { id: 'Check-in & data member', en: 'Check-in & member data' }, d: { id: 'Check-in QR atau manual, pencarian member, riwayat, dan kalender.', en: 'QR or manual check-in, member search, history and calendar.' } },
      { t: { id: 'Staf & shift', en: 'Staff & shifts' }, d: { id: 'Clock in/out, shift pagi dan sore, peran Owner, Manager/SPV, dan Admin.', en: 'Clock in/out, morning and afternoon shifts, Owner, Manager/SPV and Admin roles.' } },
      { t: { id: 'WhatsApp & QRIS', en: 'WhatsApp & QRIS' }, d: { id: 'Template pesan untuk member, pengingat masa aktif, dan QRIS dinamis dengan cek status.', en: 'Member message templates, expiry reminders and dynamic QRIS with status checks.' } },
    ],
    pricingTitle: { id: 'Harga', en: 'Pricing' },
    pricingNote: {
      id: 'Satu sistem lengkap untuk semua gym. Yang berbeda hanya penyesuaian di awal.',
      en: 'One complete system for every gym. Only the initial setup differs.',
    },
    pricing: [
      { name: { id: 'Setup & kustom', en: 'Setup & customisation' }, price: 'Rp 4.500.000', unit: { id: 'sekali bayar', en: 'one-time' },
        items: [
          { id: 'Alur kerja disesuaikan dengan gym Anda', en: 'Workflow shaped around your gym' },
          { id: 'Impor data member yang sudah ada', en: 'Import of your existing members' },
          { id: 'Pelatihan staf', en: 'Staff training' },
          { id: 'Logo dan warna gym Anda', en: 'Your gym logo and colours' },
        ] },
      { name: { id: 'Layanan bulanan', en: 'Monthly service' }, price: 'Rp 299.000', unit: { id: 'per bulan', en: 'per month' }, featured: true,
        items: [
          { id: 'Pembaruan dan perbaikan', en: 'Updates and fixes' },
          { id: 'Dukungan lewat WhatsApp', en: 'WhatsApp support' },
          { id: 'Bayar tahunan: gratis 2 bulan', en: 'Pay yearly: 2 months free' },
        ] },
      { name: { id: 'Cabang tambahan', en: 'Extra branch' }, price: '+ Rp 150.000', unit: { id: 'per bulan per cabang', en: 'per month per branch' },
        items: [
          { id: 'Data tiap cabang terpisah', en: 'Each branch keeps its own data' },
          { id: 'Laporan gabungan untuk owner', en: 'Combined report for the owner' },
        ] },
    ],
    demoTitle: { id: 'Coba demonya sekarang', en: 'Try the demo now' },
    demoNote: { id: 'Data demo hanya untuk mencoba dan bisa berubah sewaktu-waktu.', en: 'Demo data is for trying out only and may change at any time.' },
    demos: [
      { name: 'Owner', url: 'https://owner.xnkproduction.web.id/', login: { id: 'Nama: Demo Owner · Sandi: demo1234', en: 'Name: Demo Owner · Password: demo1234' } },
      { name: 'Admin', url: 'https://admin.xnkproduction.web.id/', login: { id: 'Nama: Demo Admin · Sandi: demo1234', en: 'Name: Demo Admin · Password: demo1234' } },
      { name: 'Member', url: 'https://member.xnkproduction.web.id/', login: { id: 'Nomor WhatsApp: 081234567890', en: 'WhatsApp number: 081234567890' } },
    ],
    faqTitle: { id: 'Pertanyaan yang sering muncul', en: 'Frequently asked' },
    faq: [
      { q: { id: 'Apakah data gym saya dicampur dengan gym lain?', en: "Is my gym's data mixed with other gyms?" },
        a: { id: 'Tidak. Tiap gym punya sistem dan data sendiri yang terpisah, dan data itu milik gym Anda.', en: 'No. Every gym gets its own separate system and data, and that data belongs to your gym.' } },
      { q: { id: 'Berapa lama sampai bisa dipakai?', en: 'How long until we can use it?' },
        a: { id: 'Tergantung alur kerja gym Anda. Kami bahas di awal, lalu Anda dapat jadwal yang jelas.', en: 'It depends on how your gym works. We talk it through first, then you get a clear timeline.' } },
      { q: { id: 'Perlu internet?', en: 'Does it need internet?' },
        a: { id: 'Ya, meja depan perlu koneksi internet. Bisa dibuka di HP, tablet, atau laptop.', en: 'Yes, the front desk needs an internet connection. It runs on phone, tablet or laptop.' } },
      { q: { id: 'Bisa disesuaikan dengan cara kerja gym saya?', en: 'Can it follow the way my gym works?' },
        a: { id: 'Bisa. Itu inti dari setup: paket, harga, peran staf, dan laporan mengikuti gym Anda.', en: 'Yes. That is what the setup is for: packages, prices, staff roles and reports follow your gym.' } },
    ],
    ctaTitle: { id: 'Bahas gym Anda dengan kami.', en: 'Talk to us about your gym.' },
  },

  privacy: {
    title: { id: 'Privasi', en: 'Privacy' },
    updated: '2026-12-02',
    sections: [
      { h: { id: 'Situs ini', en: 'This website' },
        p: { id: 'Situs ini tidak memakai cookie dan tidak meminta data pribadi. Bila analitik aktif, kami memakai Cloudflare Web Analytics yang hanya menghitung kunjungan secara anonim.', en: 'This website uses no cookies and asks for no personal data. When analytics is on, we use Cloudflare Web Analytics, which only counts visits anonymously.' } },
      { h: { id: 'WhatsApp dan email', en: 'WhatsApp and email' },
        p: { id: 'Bila Anda menghubungi kami lewat WhatsApp atau email, kami memakai isi pesan hanya untuk membalas dan mengerjakan permintaan Anda.', en: 'If you contact us on WhatsApp or by email, we use your message only to reply and to do what you asked.' } },
      { h: { id: 'Aplikasi XNK', en: 'XNK apps' },
        p: { id: 'XNK Coach dan XNK Gym OS menyimpan data tiap bisnis secara terpisah, di akun milik bisnis itu sendiri. Coach atau pemilik gym yang mengelola data kliennya.', en: 'XNK Coach and XNK Gym OS keep each business’s data separate, in an account the business owns. The coach or gym owner manages their clients’ data.' } },
      { h: { id: 'Hapus data', en: 'Deleting data' },
        p: { id: 'Ingin data Anda dihapus? Hubungi kami di WhatsApp atau email di bawah.', en: 'Want your data deleted? Contact us on WhatsApp or by email below.' } },
    ],
  },
};
