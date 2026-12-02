// Recreates XNK Gym OS screens (same look as the real app) filled with sample data,
// because the live demo cannot be opened from the build machine.
// Output: src/assets/img/shots/gymos-{owner,pos,checkin,member}.webp (1440x806)
// Run: node tools/gymos-shots.mjs   (needs Playwright + ImageMagick; output is committed)
// All names and numbers below are made up (the site says "contoh data").
import { writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { playwright } from './pw.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const font = pathToFileURL(path.join(root, 'src/assets/fonts/inter-tight.woff2')).href;
const out = path.join(root, 'src/assets/img/shots');

const I = {
  home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  money: '<path d="M12 3v18M17 7H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>',
  tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 1.2 14H1a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 2.6 7a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 1.2V1a2 2 0 1 1 4 0v.1A1.7 1.7 0 0 0 16 2.6a1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 22.8 9H23a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 2z"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  plus: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6"/>',
  box: '<path d="m21 8-9-5-9 5 9 5zM3 8v8l9 5 9-5V8M12 13v8"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h9.6a1 1 0 0 0 1-.8L21 7H6"/>',
  db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  dumb: '<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  wa: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  dl: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
};
const ic = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;
const MARK = '<svg width="22" viewBox="0 0 948 895"><path fill="#0A0A0A" d="M630 2L774 2L475 365L280 128L425 128L476 190ZM1 128L145 128L670 768L526 768L474 706L319 895L176 895L403 619L337 536L145 768L1 768L263 449ZM806 130L947 130L687 448L947 768L806 768L543 448Z"/></svg>';

const css = `
@font-face{font-family:I;src:url(${font});font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1440px;height:806px;overflow:hidden;background:#F5F5F5;font-family:I,system-ui;color:#0A0A0A;font-size:14px;display:flex}
.side{width:220px;background:#fff;border-right:1px solid #EFEFEF;padding:20px 14px;display:flex;flex-direction:column;gap:4px}
.logo{display:flex;align-items:center;gap:10px;font-weight:800;font-size:15px;padding:4px 8px 22px}
.nav{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:12px;color:#4A4A4A;font-weight:600;font-size:13.5px}
.nav.on{background:#0A0A0A;color:#fff;box-shadow:0 8px 18px -8px rgba(0,0,0,.5)}
.side .sp{flex:1}.nav.lo{color:#D91F26}
.rail{width:84px;background:#fff;border-right:1px solid #EFEFEF;display:flex;flex-direction:column;align-items:center;padding:18px 0;gap:6px}
.ri{width:64px;padding:9px 0;border-radius:12px;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:10.5px;font-weight:600;color:#666}
.ri.on{background:#0A0A0A;color:#fff}
.main{flex:1;padding:26px 30px;display:flex;flex-direction:column;gap:18px;min-width:0}
.top{display:flex;align-items:flex-start;justify-content:space-between}
h1{font-size:26px;font-weight:800;letter-spacing:-.02em}
.sub{color:#909090;font-size:12.5px;margin-top:3px}
.pill{display:inline-flex;align-items:center;gap:7px;padding:8px 14px;border-radius:999px;background:#fff;border:1px solid #E6E6E6;font-weight:600;font-size:12.5px;box-shadow:0 2px 6px rgba(0,0,0,.04)}
.pill.dark{background:#0A0A0A;color:#fff;border-color:#0A0A0A}
.seg{display:flex;gap:6px}
.card{background:#fff;border-radius:16px;padding:18px;box-shadow:0 20px 40px -10px rgba(0,0,0,.06),0 1px 3px rgba(0,0,0,.05)}
.ch{display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:14px;margin-bottom:12px}
.ch .t{display:flex;align-items:center;gap:8px}
.dot{width:8px;height:8px;border-radius:50%;background:#30D158}
.k{display:grid;gap:14px}
.kpi .l{display:flex;align-items:center;gap:8px;color:#666;font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:.04em}
.kpi .ib{width:30px;height:30px;border-radius:9px;background:#F2F2F2;display:grid;place-items:center;color:#0A0A0A}
.kpi .v{font-size:28px;font-weight:800;letter-spacing:-.02em;margin-top:12px}
.kpi .d{color:#909090;font-size:12px;margin-top:2px}
.up{color:#1B7A37;font-weight:700}
.row{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-top:1px solid #F2F2F2;font-size:13px}
.row:first-of-type{border-top:0}
.who{display:flex;align-items:center;gap:10px}
.av{width:30px;height:30px;border-radius:50%;background:#EFEFEF;display:grid;place-items:center;font-weight:700;font-size:11px;color:#4A4A4A}
.muted{color:#909090;font-size:12px}
.badge{padding:4px 9px;border-radius:999px;font-size:11px;font-weight:700;background:#E8F8EC;color:#1B7A37}
.badge.g{background:#F2F2F2;color:#4A4A4A}.badge.r{background:#FDECEC;color:#B4161C}
.bar{height:8px;border-radius:8px;background:#F2F2F2;overflow:hidden}.bar i{display:block;height:100%;background:#0A0A0A;border-radius:8px}
.mono{font-variant-numeric:tabular-nums}
`;
const page = (body) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`;
const side = (on, items) => `<aside class="side"><div class="logo">${MARK}XNK Gym OS</div>${items.map(([n, l]) => `<div class="nav${l === on ? ' on' : ''}">${ic(n)}${l}</div>`).join('')}<div class="sp"></div><div class="nav lo">${ic('out')}Logout</div></aside>`;
const ownerNav = [['home', 'Ringkasan'], ['money', 'Keuangan'], ['users', 'Member'], ['tag', 'Produk & Kelas'], ['chart', 'Laporan'], ['gear', 'Settings']];
const rail = (on) => `<aside class="rail">${MARK.replace('width="22"', 'width="26"')}<div style="height:16px"></div>${[['grid', 'Dashboard'], ['plus', 'Registrasi'], ['box', 'Paket'], ['cart', 'POS'], ['qr', 'Check-in'], ['db', 'Data']].map(([n, l]) => `<div class="ri${l === on ? ' on' : ''}">${ic(n, 20)}${l}</div>`).join('')}<div style="flex:1"></div><div class="ri" style="color:#D91F26">${ic('out', 20)}Logout</div></aside>`;
const ini = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2);

// ---------- owner: ringkasan ----------
const days = [42, 55, 38, 61, 70, 48, 52, 66, 74, 58, 49, 63, 80, 77, 54, 60, 69, 72, 50, 57, 83, 79, 65, 71, 88, 76, 62, 74, 91, 85];
const owner = page(`${side('Ringkasan', ownerNav)}
<main class="main">
  <div class="top"><div><h1>Ringkasan</h1><div class="sub">Diperbarui 18:42 · Contoh data</div></div>
    <div class="seg"><span class="pill">Hari Ini</span><span class="pill dark">Bulan Ini</span><span class="pill">${ic('dl', 15)}Download Laporan</span></div></div>
  <div class="k" style="grid-template-columns:repeat(4,1fr)">
    ${[['money', 'Pendapatan', 'Rp 48,7 jt', '<span class="up">▲ 12%</span> dari bulan lalu'], ['users', 'Member aktif', '214', '<span class="up">▲ 9</span> bulan ini'], ['qr', 'Check-in hari ini', '87', 'rata-rata 79 / hari'], ['plus', 'Member baru', '18', 'retensi 86%']]
      .map(([i, l, v, d]) => `<div class="card kpi"><div class="l"><span class="ib">${ic(i, 16)}</span>${l}</div><div class="v mono">${v}</div><div class="d">${d}</div></div>`).join('')}
  </div>
  <div class="k" style="grid-template-columns:1.7fr 1fr;flex:1;min-height:0">
    <div class="card" style="display:flex;flex-direction:column">
      <div class="ch"><span class="t"><span class="dot"></span>Pendapatan 30 hari</span><span class="muted">Rp juta / hari</span></div>
      <div style="flex:1;display:flex;align-items:flex-end;gap:6px;padding-top:10px">${days.map((d, i) => `<div style="flex:1;height:${d}%;border-radius:6px 6px 2px 2px;background:${i === days.length - 1 ? '#0A0A0A' : '#DEDEDE'}"></div>`).join('')}</div>
      <div style="display:flex;justify-content:space-between" class="muted"><span>1 Nov</span><span>15 Nov</span><span>30 Nov</span></div>
    </div>
    <div class="card">
      <div class="ch"><span class="t"><span class="dot"></span>Sumber pendapatan</span></div>
      ${[['Membership', 62], ['Paket PT', 24], ['Kelas', 9], ['Produk', 5]].map(([l, p]) => `<div style="margin:12px 0"><div style="display:flex;justify-content:space-between;font-weight:600;margin-bottom:6px"><span>${l}</span><span class="mono">${p}%</span></div><div class="bar"><i style="width:${p}%"></i></div></div>`).join('')}
      <div class="ch" style="margin-top:20px"><span class="t"><span class="dot"></span>Metode bayar</span></div>
      <div style="display:flex;gap:10px"><span class="pill">QRIS · 58%</span><span class="pill">Tunai · 42%</span></div>
    </div>
  </div>
  <div class="k" style="grid-template-columns:1fr 1fr">
    <div class="card"><div class="ch"><span class="t"><span class="dot"></span>Akan habis 7 hari</span><span class="muted">5 member</span></div>
      ${[['Rina Kartika', 'Membership · 3 hari'], ['Dimas Saputra', 'Paket PT · 4 hari'], ['Sari Lestari', 'Membership · 6 hari']].map(([n, d]) => `<div class="row"><span class="who"><span class="av">${ini(n)}</span><span><b>${n}</b><br><span class="muted">${d}</span></span></span><span class="pill">${ic('wa', 14)}Ingatkan</span></div>`).join('')}
    </div>
    <div class="card"><div class="ch"><span class="t"><span class="dot"></span>Performa kelas</span><span class="muted">minggu ini</span></div>
      ${[['Zumba', '28 / 30', 93], ['Body Pump', '22 / 25', 88], ['Yoga Pagi', '14 / 20', 70]].map(([n, v, p]) => `<div class="row"><b>${n}</b><span style="display:flex;align-items:center;gap:12px"><span class="bar" style="width:140px"><i style="width:${p}%"></i></span><span class="mono muted">${v}</span></span></div>`).join('')}
    </div>
  </div>
</main>`);

// ---------- front desk: dashboard + POS ----------
const products = [['Air Mineral 600ml', '5.000'], ['Air Mineral 1.5L', '10.000'], ['Pocari Sweat', '8.000'], ['Hydro Coco', '10.000'], ['Protein Shake Coklat', '25.000'], ['Protein Shake Vanilla', '25.000'], ['Pre-Workout Shot', '15.000'], ['Kopi Hitam Dingin', '12.000'], ['Handuk Sewa', '5.000']];
const pos = page(`${rail('Dashboard')}
<main class="main" style="padding-right:18px">
  <div class="top"><div><h1>Dashboard</h1><div class="sub">Ringkasan aktivitas hari ini · Contoh data</div></div><div class="seg"><span class="pill"><span class="dot"></span>Shift pagi · Admin Demo</span><span class="pill dark">Clock Out</span></div></div>
  <div class="k" style="grid-template-columns:repeat(4,1fr)">
    ${[['qr', 'Check-in', '87', 'Member masuk hari ini'], ['plus', 'Member baru', '3', 'Registrasi hari ini'], ['money', 'Transaksi', '24', 'Rp 6.385.000'], ['clock', 'Quick visit', '6', 'Kunjungan harian']]
      .map(([i, l, v, d]) => `<div class="card kpi"><div class="l"><span class="ib">${ic(i, 16)}</span>${l}</div><div class="v mono">${v}</div><div class="d">${d}</div></div>`).join('')}
  </div>
  <div class="k" style="grid-template-columns:1fr 1fr;flex:1">
    <div class="card"><div class="ch"><span class="t">${ic('qr', 16)}Check-in hari ini</span><span class="muted">87</span></div>
      ${[['Andi Pratama', '18:31', 'Membership'], ['Putri Ayu', '18:24', 'PT · sisa 7'], ['Bagus Wicaksono', '18:20', 'Membership'], ['Nadia Rahma', '18:12', 'Kelas · Zumba'], ['Fajar Nugroho', '18:05', 'Quick visit'], ['Lia Anggraini', '17:58', 'Membership']].map(([n, t, d]) => `<div class="row"><span class="who"><span class="av">${ini(n)}</span><span><b>${n}</b><br><span class="muted">${d}</span></span></span><span class="mono muted">${t}</span></div>`).join('')}
    </div>
    <div class="card"><div class="ch"><span class="t">${ic('money', 16)}Transaksi terbaru</span></div>
      ${[['Perpanjang 1 bulan', 'Andi Pratama', '250.000', 'QRIS'], ['Paket PT 10 sesi', 'Putri Ayu', '1.500.000', 'QRIS'], ['Member baru · pasangan', 'Bagus & Rani', '450.000', 'Tunai'], ['Quick visit', 'Fajar Nugroho', '35.000', 'Tunai'], ['POS · 3 item', 'Nadia Rahma', '50.000', 'QRIS'], ['Kelas Zumba 8x', 'Lia Anggraini', '200.000', 'QRIS']].map(([a, n, p, m]) => `<div class="row"><span><b>${a}</b><br><span class="muted">${n}</span></span><span style="text-align:right"><b class="mono">Rp ${p}</b><br><span class="badge ${m === 'QRIS' ? '' : 'g'}">${m}</span></span></div>`).join('')}
    </div>
  </div>
</main>
<section style="width:420px;padding:26px 26px 26px 0;display:flex;flex-direction:column;gap:16px">
  <div style="display:flex;justify-content:space-between;align-items:center"><h1 style="font-size:20px;display:flex;align-items:center;gap:8px">${ic('cart')}POS Kasir</h1><span class="pill">${ic('search', 14)}Cari produk</span></div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${products.map(([n, p], i) => `<div class="card" style="padding:12px;text-align:center;${[0, 4, 7].includes(i) ? 'outline:2px solid #0A0A0A' : ''}"><b style="font-size:12.5px;display:block;min-height:32px">${n}</b><span class="mono" style="font-weight:700;font-size:12.5px">Rp${p}</span></div>`).join('')}</div>
  <div class="card" style="flex:1;display:flex;flex-direction:column">
    <div class="ch">Pesanan saat ini<span class="muted">Nadia Rahma</span></div>
    ${[['Air Mineral 600ml', 2, '10.000'], ['Protein Shake Coklat', 1, '25.000'], ['Kopi Hitam Dingin', 1, '12.000']].map(([n, q, p]) => `<div class="row"><span><b>${n}</b><br><span class="muted">${q} ×</span></span><b class="mono">Rp ${p}</b></div>`).join('')}
    <div style="flex:1"></div>
    <div class="row" style="font-size:16px"><b>Total</b><b class="mono">Rp 47.000</b></div>
    <div style="display:flex;gap:8px;margin-top:8px"><span class="pill" style="flex:1;justify-content:center">Tunai</span><span class="pill dark" style="flex:1.4;justify-content:center;padding:12px">${ic('qr', 15)}Bayar QRIS</span></div>
  </div>
</section>`);

// ---------- front desk: check-in ----------
const qrCells = Array.from({ length: 21 * 21 }, (_, i) => { const x = i % 21, y = (i / 21) | 0; const f = (a, b) => x >= a && x < a + 7 && y >= b && y < b + 7 && !(x > a && x < a + 6 && y > b && y < b + 6 && !(x > a + 1 && x < a + 5 && y > b + 1 && y < b + 5)); if (f(0, 0) || f(14, 0) || f(0, 14)) return 1; if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) return 0; return ((x * 7 + y * 13 + x * y) % 5) < 2 ? 1 : 0; });
const checkin = page(`${rail('Check-in')}
<main class="main">
  <div class="top"><div><h1>Check-in</h1><div class="sub">Scan kartu member atau cari nama · Contoh data</div></div><div class="seg"><span class="pill">${ic('search', 15)}Cari member…</span><span class="pill dark">Check-in manual</span></div></div>
  <div class="k" style="grid-template-columns:1fr 1.25fr;flex:1">
    <div class="card" style="display:flex;flex-direction:column;gap:16px">
      <div style="flex:1;border-radius:14px;background:#0A0A0A;display:grid;place-items:center;position:relative;overflow:hidden">
        <div style="position:absolute;inset:0;background:radial-gradient(60% 60% at 50% 50%,#2E2E2E,#0A0A0A)"></div>
        <div style="position:relative;width:250px;height:250px;border-radius:18px;padding:22px;background:#fff;display:grid;grid-template-columns:repeat(21,1fr);gap:0">${qrCells.map((c) => `<i style="background:${c ? '#0A0A0A' : '#fff'}"></i>`).join('')}</div>
        <div style="position:absolute;width:300px;height:300px;border:3px solid #30D158;border-radius:24px;box-shadow:0 0 0 2000px rgba(0,0,0,.25)"></div>
        <div style="position:absolute;bottom:16px;color:#fff;font-weight:600;font-size:13px;display:flex;gap:8px;align-items:center"><span class="dot"></span>Kamera aktif · arahkan kartu ke kotak</div>
      </div>
      <div style="display:flex;align-items:center;gap:14px;padding:14px;border-radius:14px;background:#E8F8EC">
        <span class="av" style="width:44px;height:44px;background:#30D158;color:#04140A">${ic('check', 22)}</span>
        <span style="flex:1"><b style="font-size:15px">Andi Pratama</b><br><span class="muted" style="color:#1B7A37">Membership aktif s.d. 12 Mar 2027 · check-in 18:31</span></span>
        <span class="badge">BERHASIL</span>
      </div>
    </div>
    <div class="card"><div class="ch"><span class="t"><span class="dot"></span>Check-in hari ini</span><span class="muted">87 member · 6 quick visit</span></div>
      ${[['Andi Pratama', '18:31', 'Membership', ''], ['Putri Ayu', '18:24', 'PT · sisa 7 sesi', ''], ['Bagus Wicaksono', '18:20', 'Membership', ''], ['Nadia Rahma', '18:12', 'Kelas Zumba · 19:00', ''], ['Fajar Nugroho', '18:05', 'Quick visit', 'g'], ['Lia Anggraini', '17:58', 'Membership', ''], ['Rizky Ramadhan', '17:51', 'Habis 2 hari lagi', 'r'], ['Maya Sari', '17:44', 'PT · sisa 3 sesi', ''], ['Yoga Pradana', '17:40', 'Membership', '']].map(([n, t, d, b]) => `<div class="row"><span class="who"><span class="av">${ini(n)}</span><span><b>${n}</b><br><span class="muted">${d}</span></span></span><span style="display:flex;gap:12px;align-items:center"><span class="badge ${b}">${b === 'r' ? 'Perlu perpanjang' : b === 'g' ? 'Harian' : 'Aktif'}</span><span class="mono muted">${t}</span></span></div>`).join('')}
    </div>
  </div>
</main>`);

// ---------- member ----------
const member = page(`${side('Status', [['home', 'Status'], ['dumb', 'Program'], ['card', 'Kartu'], ['clock', 'Riwayat'], ['cal', 'Kelas']])}
<main class="main" style="padding:26px 60px">
  <div class="top"><div class="who"><span class="av" style="width:42px;height:42px">MD</span><div><h1 style="font-size:22px">Halo, Member Demo</h1><div class="sub">Member ID · GYM-0001 · Contoh data</div></div></div><span class="pill">${ic('out', 15)}Keluar</span></div>
  <div class="k" style="grid-template-columns:1.1fr 1fr;flex:1">
    <div style="display:flex;flex-direction:column;gap:16px">
      <div style="border-radius:20px;padding:24px;background:linear-gradient(135deg,#0A0A0A,#2E2E2E);color:#fff;position:relative;overflow:hidden;min-height:220px;display:flex;flex-direction:column">
        <div style="position:absolute;right:-60px;top:-60px;width:240px;height:240px;border-radius:50%;background:radial-gradient(closest-side,rgba(48,209,88,.35),transparent)"></div>
        <div style="display:flex;justify-content:space-between;align-items:center">${MARK.replace('#0A0A0A', '#fff')}<span class="badge">● ACTIVE</span></div>
        <div style="margin-top:auto"><div style="font-size:12px;opacity:.6;letter-spacing:.1em">MEMBER CARD</div><div style="font-size:26px;font-weight:800;letter-spacing:-.02em;margin-top:4px">Member Demo</div><div style="display:flex;justify-content:space-between;margin-top:10px;font-size:13px;opacity:.8"><span class="mono">GYM-0001</span><span>Aktif s.d. 11 Sep 2027</span></div></div>
      </div>
      <div class="card" style="display:flex;align-items:center;gap:18px">
        <div style="width:84px;height:84px;border-radius:50%;border:7px solid #30D158;display:grid;place-items:center;font-weight:800;font-size:22px">363</div>
        <div><div class="muted" style="text-transform:uppercase;letter-spacing:.06em;font-weight:700">Hari aktif tersisa</div><div style="font-size:22px;font-weight:800;margin-top:4px">11 Sep 2027</div><div class="muted">Membership 12 bulan</div></div>
      </div>
      <div style="padding:16px;border-radius:999px;background:#0A0A0A;color:#fff;font-weight:700;text-align:center;display:flex;gap:10px;justify-content:center;align-items:center">${ic('qr')}Check-in sekarang</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:16px">
      <div class="k" style="grid-template-columns:repeat(3,1fr)">${[['34/35', 'Sesi PT'], ['35/36', 'Sesi kelas'], ['12', 'Check-in bulan ini']].map(([v, l]) => `<div class="card" style="text-align:center"><div style="font-size:24px;font-weight:800" class="mono">${v}</div><div class="muted">${l}</div></div>`).join('')}</div>
      <div class="card"><div class="ch"><span class="t"><span class="dot"></span>Paket aktif</span></div>
        ${[['PT Private 35 sesi', 'Sisa 34 sesi · Coach Demo'], ['Kelas 36x', 'Zumba, Body Pump, Yoga']].map(([n, d]) => `<div class="row"><span><b>${n}</b><br><span class="muted">${d}</span></span><span class="badge">Aktif</span></div>`).join('')}
      </div>
      <div class="card" style="flex:1"><div class="ch"><span class="t"><span class="dot"></span>Riwayat terakhir</span></div>
        ${[['Check-in', 'Hari ini · 18:31'], ['Sesi PT · Upper body', 'Kemarin · 07:00'], ['Kelas Zumba', 'Sen, 30 Nov · 19:00'], ['Check-in', 'Sen, 30 Nov · 18:52']].map(([n, d]) => `<div class="row"><b>${n}</b><span class="muted">${d}</span></div>`).join('')}
      </div>
    </div>
  </div>
</main>`);

const { chromium } = playwright();
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 806 }, deviceScaleFactor: 1.25 });
const tmp = path.join(root, '.gymos-tmp.html');
for (const [name, html] of Object.entries({ owner, pos, checkin, member })) {
  writeFileSync(tmp, html);
  await p.goto(pathToFileURL(tmp).href);
  await p.evaluate(() => document.fonts.ready);
  const png = path.join(root, `.gymos-${name}.png`);
  await p.screenshot({ path: png });
  execFileSync('convert', [png, '-resize', '1600x', '-quality', '82', '-define', 'webp:method=6', path.join(out, `gymos-${name}.webp`)]);
  rmSync(png);
  console.log('gymos', name);
}
rmSync(tmp, { force: true });
await b.close();
