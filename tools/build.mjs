// Builds the static site into dist/ from content.js + src/.
// No dependencies: runs on Cloudflare Pages with plain Node (build command: node tools/build.mjs).
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import C from '../content.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const src = path.join(root, 'src');

// ---------- helpers ----------
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let EN = []; // English strings for the current page, indexed by data-t
const plain = (s) => String(s).replace(/\s*\|\s*/g, ' ');
const id = (o) => plain(typeof o === 'string' ? o : o.id);
/** "lead-in | key part" -> soft grey lead-in + bold key part (emphasis by weight, not colour). */
const split = (s) => { const [a, b] = String(s).split('|').map((x) => x.trim()); return `<span class="soft">${h(a)}</span> <span class="key">${h(b)}</span>`; };
/** Translatable text: renders Indonesian, registers English for the toggle. */
const t = (o, tag = 'span', attrs = '') => {
  if (typeof o === 'string') return tag ? `<${tag}${attrs}>${h(o)}</${tag}>` : h(o);
  if (o.id.includes('|')) { const k = EN.push(o.en) - 1; return `<${tag || 'span'}${attrs} data-th="${k}">${split(o.id)}</${tag || 'span'}>`; }
  const k = EN.push(o.en) - 1;
  return `<${tag || 'span'}${attrs} data-t="${k}">${h(o.id)}</${tag || 'span'}>`;
};
const waUrl = (key) => `https://wa.me/${C.contact.whatsapp}?text=${encodeURIComponent(C.wa[key].id)}`;
const waAttr = (key) => `href="${h(waUrl(key))}" data-wa="${key}" target="_blank" rel="noopener"`;
const ext = (u) => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
const img = (p, alt, w, h2, cls = '', lazy = true, extra = '') =>
  `<img src="/assets/img/${p}" alt="${h(alt)}" width="${w}" height="${h2}"${cls ? ` class="${cls}"` : ''}${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}${extra}>`;
/** A real video frame, cropped like its cover (fx/fy/zoom hide burned-in text). size: '' | 'md' | 'sm'. */
const FRAME_W = { '': [1280, 720], md: [960, 540], sm: [480, 270] };
const frameImg = (v, n, size, alt, style = '') =>
  `<img class="ff" src="/assets/img/frames/${v.id}-${n}${size ? '-' + size : ''}.webp" alt="${h(alt)}" width="${FRAME_W[size][0]}" height="${FRAME_W[size][1]}" loading="lazy" decoding="async" style="${style}--fx:${v.fx}%;--fy:${v.fy}%;--z:${v.zoom}">`;
const shotSize =(s) => (s.startsWith('gymos-') ? [1600, 896] : s === 'klien-desktop' ? [1920, 1200] : [780, 1688]);

const MARK = JSON.parse(readFileSync(path.join(src, 'mark.json'), 'utf8'));
const mark = (cls = 'mark') => `<svg class="${cls}" viewBox="${MARK.viewBox}" aria-hidden="true"><path d="${MARK.d}" fill="currentColor"/></svg>`;

const ICONS = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  wa: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 8.5c0 3.5 2.6 6.5 6.5 6.5l1-1.6-2-1-1 .9c-1.2-.5-2.4-1.7-2.9-2.9l.9-1-1-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
};
const icon = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

// ---------- asset fingerprint ----------
const css = readFileSync(path.join(src, 'site.css'), 'utf8');
const js = readFileSync(path.join(src, 'site.js'), 'utf8');
const ver = createHash('sha256').update(css + js).digest('hex').slice(0, 10);

// ---------- shared chrome ----------
function head({ title, description, pathName, og = '/assets/og.png', jsonld = [] }) {
  const url = C.site.url + pathName;
  const analytics = C.site.analyticsToken
    ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token: C.site.analyticsToken })}'></script>`
    : '';
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${h(id(title))}</title>
<meta name="description" content="${h(id(description))}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#000000">
<meta name="color-scheme" content="light">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="XNK">
<meta property="og:locale" content="id_ID">
<meta property="og:locale:alternate" content="en_US">
<meta property="og:title" content="${h(id(title))}">
<meta property="og:description" content="${h(id(description))}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${C.site.url}${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${h(id(title))}">
<meta name="twitter:description" content="${h(id(description))}">
<meta name="twitter:image" content="${C.site.url}${og}">
<link rel="preload" href="/assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${ver}">
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
<script defer src="/assets/site.js?v=${ver}"></script>
${analytics}
</head>`;
}

function nav(home = true) {
  const pre = home ? '' : '/';
  return `<a class="skip" href="#main">${t({ id: 'Langsung ke isi', en: 'Skip to content' }, '')}</a>
<header class="nav ink" id="top">
  <div class="nav-in">
    <a class="brand" href="/" aria-label="XNK">${mark()}<span>XNK</span><span class="rec" aria-hidden="true"><i></i>REC</span></a>
    <nav class="links" aria-label="Menu">
      ${C.nav.map((n) => `<a href="${pre}${n.href}">${t(n.label, '')}</a>`).join('')}
    </nav>
    <div class="nav-act">
      <button class="lang" type="button" aria-label="Bahasa / Language"><b data-l="id">ID</b><span>/</span><b data-l="en">EN</b></button>
      <a class="btn btn-sm btn-primary mag" ${waAttr('umum')}>${icon('wa')}${t({ id: 'Chat', en: 'Chat' }, '')}</a>
      <button class="menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu">${icon('menu')}</button>
    </div>
  </div>
</header>
<div class="menu ink" id="menu" hidden>
  <button class="menu-x" type="button" aria-label="Tutup">${icon('close')}</button>
  <nav>${C.nav.map((n, i) => `<a href="${pre}${n.href}" style="--i:${i}">${t(n.label, '')}</a>`).join('')}</nav>
  <a class="btn btn-primary btn-lg" ${waAttr('umum')}>${icon('wa')}${t(C.hero.ctaMain, '')}</a>
</div>`;
}

function footer() {
  const lab = (l) => (typeof l === 'string' ? h(l) : t(l, ''));
  return `<footer class="foot ink">
  <div class="wrap">
    <div class="foot-top">
      <div class="foot-brand">
        <a class="brand" href="/">${mark()}<span>XNK</span></a>
        <p class="foot-tag">${t(C.footer.tagline, '')}</p>
        <p class="muted">${h(C.site.city)} · ${h(C.site.region)}</p>
      </div>
      ${C.footer.groups.map((g) => `<div class="foot-col"><h3>${lab(g.title)}</h3><ul>${g.links.map((l) => `<li><a href="${h(l.href)}"${ext(l.href)}>${lab(l.label)}</a></li>`).join('')}</ul></div>`).join('')}
    </div>
    <div class="foot-bot mono">
      <span>© ${C.site.year} XNK${C.site.legalName ? ' · ' + h(C.site.legalName) : ''} · ${h(C.site.founder)}, ${h(C.site.city)}</span>
      <span><a href="https://wa.me/${C.contact.whatsapp}" target="_blank" rel="noopener">WhatsApp</a> · <a href="mailto:${C.contact.email}">${h(C.contact.email)}</a></span>
    </div>
  </div>
</footer>`;
}

function end() {
  const i18n = { en: EN, wa: Object.fromEntries(Object.entries(C.wa).map(([k, v]) => [k, v])), phone: C.contact.whatsapp };
  return `<script type="application/json" id="i18n">${JSON.stringify(i18n).replace(/</g, '\\u003c')}</script>
</body>
</html>`;
}

const sectionHead = (s, extra = '') => `<div class="sec-head rv">
  <p class="eyebrow mono">${t(s.eyebrow, '')}</p>
  <h2>${t(s.title, '')}</h2>
  ${s.sub ? `<p class="lead">${t(s.sub, '')}</p>` : ''}${extra}
</div>`;

// ---------- home sections ----------
function hero() {
  const words = C.hero.title;
  const split = (s) => s.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${h(w)}</span></span>`).join(' ');
  const k = EN.push(words.en) - 1;
  // montage: real frames from the videos + app screens in three drifting columns
  const frames = C.video.items.flatMap((v) => v.frames.map((n) => ({ v, n })));
  const shots = ['coach-dashboard', 'klien-latihan', 'klien-progres', 'klien-makan'].map((s) => ({ shot: s }));
  const cols = [[], [], []];
  frames.forEach((f, i) => cols[i % 3].push(f));
  cols[0].splice(1, 0, shots[0]); cols[1].splice(3, 0, shots[1]); cols[2].splice(0, 0, shots[2]); cols[2].splice(5, 0, shots[3]);
  const tile = (x) => x.shot
    ? `<figure class="tile tile-phone">${img(`shots/${x.shot}.webp`, '', 780, 1688)}</figure>`
    : `<figure class="tile">${frameImg(x.v, x.n, 'sm', '')}</figure>`;
  return `<section class="hero ink" aria-labelledby="hero-title">
  <div class="montage" aria-hidden="true">
    ${cols.map((c, i) => `<div class="mcol mcol-${i}"><div class="mtrack">${c.map(tile).join('')}${c.map(tile).join('')}</div></div>`).join('')}
  </div>
  <div class="hero-scrim" aria-hidden="true"></div>
  <div class="grain" aria-hidden="true"></div>
  <div class="wrap hero-in">
    <p class="eyebrow mono hero-eye"><span class="dot"></span>${t(C.hero.eyebrow, '')}</p>
    <h1 id="hero-title" class="hero-title" data-split="${k}">${split(words.id)}</h1>
    <p class="hero-sub">${t(C.hero.sub, '')}</p>
    <div class="hero-cta">
      <a class="btn btn-primary btn-lg mag" ${waAttr('umum')}>${icon('wa')}${t(C.hero.ctaMain, '')}</a>
      <a class="btn btn-ghost btn-lg" href="#aplikasi">${t(C.hero.ctaApps, '')}${icon('arrow')}</a>
    </div>
  </div>
  <div class="wrap hero-proof"><div class="proof" role="list">
    ${C.proof.map((p) => `<div class="proof-i rv" role="listitem"><b class="mono" data-count="${h(p.n)}">${h(p.n)}</b>${t(p.label, '')}</div>`).join('')}
  </div></div>
</section>`;
}

function device(app, shots) {
  const [w, hh] = shotSize(shots[0]);
  const frames = shots.map((s, i) => img(`shots/${s}.webp`, `${app.name}`, ...shotSize(s), i === 0 ? 'on' : '', true, ` data-shot="${i}"`)).join('');
  return app.device === 'phone'
    ? `<div class="dev dev-phone"><div class="dev-screen">${frames}</div></div>`
    : `<div class="dev dev-laptop"><div class="dev-screen">${frames}</div><div class="dev-base"></div></div>`;
}

function apps() {
  return `<section class="sec apps" id="aplikasi" aria-labelledby="apps-h">
  <div class="wrap">${sectionHead(C.apps).replace('<h2>', '<h2 id="apps-h">')}</div>
  ${C.apps.items.map((a) => `<article class="app app-${a.key}" id="app-${a.key}">
    <div class="wrap app-grid">
      <div class="app-stage"><div class="glow" aria-hidden="true"></div><div class="par">${device(a, a.shots)}${a.sampleNote ? `<p class="note mono">${t(a.sampleNote, '')}</p>` : ''}</div></div>
      <div class="app-copy">
        <div class="app-head rv">
          <p class="app-for mono"><span class="pip"></span>${h(a.name)} · ${t(a.for, '')}</p>
          <h3>${t(a.title, '')}</h3>
          <p class="lead">${t(a.body, '')}</p>
        </div>
        <ol class="steps">
          ${a.features.map((f, i) => `<li class="step rv" data-step="${i}"><span class="mono step-n">0${i + 1}</span>${t(f, '')}</li>`).join('')}
        </ol>
        <div class="app-foot rv">
          <p class="price mono">${t(a.price, '')}</p>
          ${a.usedBy ? `<p class="used">${icon('check')}${t(a.usedBy, '')}</p>` : ''}
          <div class="row">
            <a class="btn btn-primary mag" ${waAttr(a.wa)}>${icon('wa')}${t(a.waLabel, '')}</a>
            ${a.links.map((l) => `<a class="btn btn-ghost" href="${h(l.href)}"${ext(l.href)}>${t(l.label, '')}${icon('arrow')}</a>`).join('')}
          </div>
        </div>
      </div>
    </div>
  </article>`).join('')}
</section>`;
}

function services() {
  const S = C.services;
  return `<section class="sec" id="layanan" aria-labelledby="svc-h">
  <div class="wrap">
    ${sectionHead(S).replace('<h2>', '<h2 id="svc-h">')}
    <div class="svc-grid">
      ${S.items.map((s, i) => `<article class="svc rv" style="--i:${i}">
        <div class="svc-ic">${icon(s.icon)}</div>
        <h3>${t(s.title, '')}</h3>
        <p>${t(s.body, '')}</p>
        <p class="svc-ex mono">${t({ id: 'Contoh', en: 'Example' }, '')}: ${h(s.example)}</p>
        <div class="svc-foot">
          <span class="mono svc-price">${s.price ? `${t(S.from, '')} ${h(s.price)}` : t(S.ask, '')}</span>
          <a class="btn btn-sm btn-ghost" ${waAttr(s.key)} aria-label="WhatsApp: ${h(id(s.title))}">${icon('wa')}${t({ id: 'Tanya', en: 'Ask' }, '')}</a>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>`;
}

function work() {
  const W = C.work;
  const names = W.sites.map((s) => s.name);
  const marquee = `<div class="marquee" aria-hidden="true"><div class="mq">${[...names, ...names].map((n) => `<span>${h(n)}</span>`).join('<i>·</i>')}</div></div>`;
  return `<section class="sec" id="karya" aria-labelledby="work-h">
  ${marquee}
  <div class="wrap">
    ${sectionHead(W).replace('<h2>', '<h2 id="work-h">')}
    <div class="chips" role="group" aria-label="Filter">
      <button type="button" class="chip on" data-f="all" aria-pressed="true">${t(W.filterAll, '')}</button>
      ${Object.entries(W.tags).map(([k, v]) => `<button type="button" class="chip" data-f="${k}" aria-pressed="false">${t(v, '')}</button>`).join('')}
    </div>
    <div class="work-grid">
      ${W.sites.map((s) => `<a class="site rv" data-tag="${s.tag}" href="${h(s.url)}"${ext(s.url)}>
        <div class="browser"><div class="bar"><i></i><i></i><i></i><span class="mono">${h(s.url.replace(/^https?:\/\//, '').replace(/\/$/, '') || 'xnkproduction.web.id/gym-os')}</span></div>${img(`web/${s.key}.webp`, s.name, 960, 600)}</div>
        <div class="site-meta">
          <span class="tag tag-${s.tag} mono">${t(W.tags[s.tag], '')}</span>
          <h3>${h(s.name)}</h3>
          <p>${t(s.what, '')}</p>
        </div>
        <span class="site-go">${icon('ext')}</span>
      </a>`).join('')}
    </div>
  </div>
</section>`;
}

function videoSec() {
  const V = C.video;
  // showreel montage: one real frame per video, a different one than its cover
  const reel = V.items.map((v, i) => frameImg(v, v.frames.find((n) => n !== v.frame) || v.frame, 'md', '', `--i:${i};`)).join('');
  return `<section class="sec video ink" id="video" aria-labelledby="vid-h">
  <div class="wrap">
    ${sectionHead(V).replace('<h2>', '<h2 id="vid-h">')}
    <div class="reel rv" ${C.site.showreelId ? `data-yt="${h(C.site.showreelId)}"` : ''}>
      <div class="reel-frames" aria-hidden="true">${reel}</div>
      <div class="reel-ui"><span class="mono"><span class="dot"></span>${C.site.showreelId ? 'SHOWREEL' : t(V.reelSoon, '')}</span><span class="mono">XNK · 2022—${C.site.year}</span></div>
    </div>
    <div class="vid-grid">
      ${V.items.map((v) => `<button type="button" class="vid rv" data-yt="${v.id}" aria-label="${h(id(V.play))}: ${h(v.title)}">
        ${img(`covers/${v.id}-sm.webp`, v.title, 640, 360)}
        <span class="vid-frames" aria-hidden="true" data-frames="${v.frames.map((n) => `${v.id}-${n}-md`).join(',')}" style="--fx:${v.fx}%;--fy:${v.fy}%;--z:${v.zoom}"></span>
        <span class="vid-play">${icon('play')}</span>
      </button>`).join('')}
    </div>
    <p class="center"><a class="btn btn-ghost" href="${C.contact.youtube}" target="_blank" rel="noopener">${t(V.channel, '')}${icon('ext')}</a></p>
  </div>
  <dialog class="yt" aria-label="Video"><button class="yt-x" type="button" aria-label="Tutup">${icon('close')}</button><div class="yt-box"></div></dialog>
</section>`;
}

function story() {
  const S = C.story;
  return `<section class="sec story" id="cerita" aria-labelledby="story-h">
  <div class="wrap story-grid">
    <div>
      ${sectionHead(S).replace('<h2>', '<h2 id="story-h">')}
      ${S.body.map((p) => `<p class="story-p rv">${t(p, '')}</p>`).join('')}
      <blockquote class="quote rv">${t(S.quote, '')}<cite class="mono">— ${h(C.site.founder)} · <a href="${C.contact.founderInstagram}" target="_blank" rel="noopener">${t(S.founderLink, '')}</a></cite></blockquote>
    </div>
    <div>
      <ol class="tl">
        ${S.timeline.map((x) => `<li class="rv"><span class="mono tl-y">${h(x.year)}</span>${t(x.text, 'p')}</li>`).join('')}
      </ol>
      <div class="record rv">
        <h3 class="mono">${t(S.recordTitle, '')}</h3>
        <ul>${S.record.map((r) => `<li>${icon('check')}<span>${t(r.text, '')}${r.event ? ` · ${h(r.event)}` : ''}${r.source ? ` <a class="src mono" href="${h(r.source)}" target="_blank" rel="noopener">${t(S.sourceLabel, '')}</a>` : ''}</span></li>`).join('')}</ul>
      </div>
    </div>
  </div>
</section>`;
}

function testimonials() {
  const T = C.testimonials;
  return `<section class="sec" id="testimoni" aria-labelledby="tst-h">
  <div class="wrap">
    ${sectionHead({ eyebrow: T.eyebrow, title: T.title, sub: T.note }).replace('<h2>', '<h2 id="tst-h">')}
    <div class="tst-grid">
      ${T.items.map((x) => x.quote
        ? `<figure class="tst rv"><blockquote>“${h(x.quote)}”</blockquote><figcaption><b>${h(x.name)}</b><span class="mono">${h(x.role)}</span></figcaption></figure>`
        : `<figure class="tst tst-empty rv"><blockquote class="mono">${t(T.placeholder, '')}</blockquote><figcaption><b>${h(x.name)}</b><span class="mono">${h(x.role)}</span></figcaption></figure>`).join('')}
    </div>
  </div>
</section>`;
}

function contact() {
  const K = C.contactSection;
  return `<section class="sec" id="kontak" aria-labelledby="ct-h">
  <div class="wrap">
    <div class="cta ink rv">
      <div class="glow" aria-hidden="true"></div>
      <p class="eyebrow mono">${t(K.eyebrow, '')}</p>
      <h2 id="ct-h">${t(K.title, '')}</h2>
      <p class="lead">${t(K.sub, '')}</p>
      <div class="row center-row">
        <a class="btn btn-primary btn-lg mag" ${waAttr('umum')}>${icon('wa')}${t(K.wa, '')}</a>
        <a class="btn btn-ghost btn-lg" href="mailto:${C.contact.email}">${icon('mail')}${t(K.email, '')}</a>
        <a class="btn btn-ghost btn-lg" href="${C.contact.instagram}" target="_blank" rel="noopener">${icon('ig')}${h(C.contact.instagramHandle)}</a>
      </div>
      <p class="mono muted cta-contact">+${C.contact.whatsapp.replace(/^62(\d{3})(\d{4})(\d+)/, '62 $1-$2-$3')} · ${h(C.contact.email)}</p>
    </div>
  </div>
</section>`;
}

// ---------- structured data ----------
const person = { '@type': 'Person', name: C.site.founder, jobTitle: 'Founder', address: { '@type': 'PostalAddress', addressLocality: C.site.city, addressRegion: 'Jawa Tengah', addressCountry: 'ID' } };
const brandLd = {
  '@context': 'https://schema.org', '@type': 'Brand', name: 'XNK', alternateName: 'XNK Production', url: C.site.url + '/',
  logo: C.site.url + '/icon-512.png', slogan: C.hero.title.id,
  sameAs: [C.contact.instagram, C.contact.youtube, C.contact.linktree],
};
const appsLd = C.apps.items.map((a) => ({
  '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: a.name, applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web, Android, Windows, macOS', description: a.body.id, author: person,
  url: a.key === 'coach' ? 'https://xnk.web.id/' : C.site.url + '/gym-os/',
}));
const siteLd = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'XNK', url: C.site.url + '/', inLanguage: ['id', 'en'], publisher: { ...person } };

// ---------- pages ----------
function homePage() {
  EN = [];
  const body = `<body class="home">
${nav(true)}
<main id="main">
${hero()}
${apps()}
${services()}
${work()}
${videoSec()}
${story()}
${testimonials()}
${contact()}
</main>
${footer()}`;
  return head({ title: C.seo.title, description: C.seo.description, pathName: '/', jsonld: [brandLd, siteLd, ...appsLd] }) + body + end();
}

function gymosPage() {
  EN = [];
  const G = C.gymos;
  const body = `<body class="page-gymos">
${nav(false)}
<main id="main">
<section class="hero hero-sm ink">
  <div class="grain" aria-hidden="true"></div>
  <div class="wrap hero-in">
    <p class="eyebrow mono hero-eye"><span class="dot dot-green"></span>${t(G.eyebrow, '')}</p>
    <h1 class="hero-title hero-title-sm">${t(G.title, '')}</h1>
    <p class="hero-sub">${t(G.sub, '')}</p>
    <div class="hero-cta">
      <a class="btn btn-primary btn-lg mag" ${waAttr('gymos')}>${icon('wa')}${t({ id: 'Konsultasi gratis', en: 'Free consultation' }, '')}</a>
      <a class="btn btn-ghost btn-lg" href="#demo">${t({ id: 'Coba demo', en: 'Try the demo' }, '')}${icon('arrow')}</a>
    </div>
  </div>
  <div class="wrap gos-hero-shot rv"><div class="glow glow-green" aria-hidden="true"></div>${img('shots/gymos-owner.webp', 'XNK Gym OS', 1600, 896, 'gos-shot', false)}<p class="note mono">${t(C.apps.items[1].sampleNote, '')}</p>}</div>
</section>

<section class="sec" aria-labelledby="roles-h">
  <div class="wrap">
    <div class="sec-head rv"><p class="eyebrow mono">${t({ id: 'Tiga layar, satu sistem', en: 'Three screens, one system' }, '')}</p><h2 id="roles-h">${t({ id: 'Owner, front desk, dan member.', en: 'Owner, front desk and members.' }, '')}</h2></div>
    <div class="roles">
      ${G.roles.map((r) => `<article class="role rv">
        <div class="role-shot">${img(`shots/${r.shot}.webp`, `XNK Gym OS ${r.name}`, 1600, 896)}</div>
        <h3>${h(r.name)}</h3><p>${t(r.body, '')}</p>
        <a class="link" href="${r.url}" target="_blank" rel="noopener">${h(r.url.replace('https://', '').replace(/\/$/, ''))} ${icon('ext')}</a>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="sec" aria-labelledby="feat-h">
  <div class="wrap">
    <div class="sec-head rv"><h2 id="feat-h">${t(G.featuresTitle, '')}</h2></div>
    <div class="feat-grid">${G.features.map((f, i) => `<div class="feat rv" style="--i:${i}"><span class="mono step-n">0${i + 1}</span><h3>${t(f.t, '')}</h3><p>${t(f.d, '')}</p></div>`).join('')}</div>
  </div>
</section>

<section class="sec" id="harga" aria-labelledby="price-h">
  <div class="wrap">
    <div class="sec-head rv"><p class="eyebrow mono">${t(G.pricingTitle, '')}</p><h2 id="price-h">${t(G.pricingNote, '')}</h2></div>
    <div class="price-grid">
      ${G.pricing.map((p) => `<article class="pcard rv${p.featured ? ' pcard-on' : ''}">
        <h3>${t(p.name, '')}</h3>
        <p class="pnum">${h(p.price)}</p><p class="mono muted">${t(p.unit, '')}</p>
        <ul>${p.items.map((x) => `<li>${icon('check')}${t(x, '')}</li>`).join('')}</ul>
      </article>`).join('')}
    </div>
    <p class="center"><a class="btn btn-primary btn-lg mag" ${waAttr('gymos')}>${icon('wa')}${t({ id: 'Konsultasi gratis via WhatsApp', en: 'Free consultation on WhatsApp' }, '')}</a></p>
  </div>
</section>

<section class="sec" id="demo" aria-labelledby="demo-h">
  <div class="wrap">
    <div class="sec-head rv"><h2 id="demo-h">${t(G.demoTitle, '')}</h2><p class="lead">${t(G.demoNote, '')}</p></div>
    <div class="demo-grid">
      ${G.demos.map((d) => `<a class="demo rv" href="${d.url}" target="_blank" rel="noopener"><b>${h(d.name)}</b><span class="mono">${t(d.login, '')}</span><span class="demo-go">${t({ id: 'Buka', en: 'Open' }, '')} ${icon('ext')}</span></a>`).join('')}
    </div>
  </div>
</section>

<section class="sec" aria-labelledby="faq-h">
  <div class="wrap narrow">
    <div class="sec-head rv"><h2 id="faq-h">${t(G.faqTitle, '')}</h2></div>
    ${G.faq.map((f) => `<details class="faq rv"><summary>${t(f.q, '')}</summary><p>${t(f.a, '')}</p></details>`).join('')}
  </div>
</section>

<section class="sec"><div class="wrap"><div class="cta ink rv"><div class="glow glow-green" aria-hidden="true"></div><h2>${t(G.ctaTitle, '')}</h2>
  <div class="row center-row"><a class="btn btn-primary btn-lg mag" ${waAttr('gymos')}>${icon('wa')}${t(C.contactSection.wa, '')}</a><a class="btn btn-ghost btn-lg" href="/">${t({ id: 'Kembali ke XNK', en: 'Back to XNK' }, '')}</a></div></div></div></section>
</main>
${footer()}`;
  const ld = { ...appsLd[1], offers: { '@type': 'Offer', price: '299000', priceCurrency: 'IDR', description: 'Setup Rp 4.500.000 + Rp 299.000/bulan' } };
  return head({ title: G.seo.title, description: G.seo.description, pathName: '/gym-os/', og: '/assets/og-gymos.png', jsonld: [ld] }) + body + end();
}

function privacyPage() {
  EN = [];
  const P = C.privacy;
  const body = `<body class="page-plain">
${nav(false)}
<main id="main" class="sec">
  <div class="wrap narrow">
    <p class="eyebrow mono">XNK</p>
    <h1 class="page-h">${t(P.title, '')}</h1>
    <p class="mono muted">${t({ id: 'Diperbarui', en: 'Updated' }, '')} ${h(P.updated)}</p>
    ${P.sections.map((s) => `<h2 class="h-sm">${t(s.h, '')}</h2><p class="prose">${t(s.p, '')}</p>`).join('')}
    <p class="prose"><a href="https://wa.me/${C.contact.whatsapp}" target="_blank" rel="noopener">WhatsApp</a> · <a href="mailto:${C.contact.email}">${h(C.contact.email)}</a></p>
  </div>
</main>
${footer()}`;
  return head({ title: { id: 'Privasi — XNK', en: 'Privacy — XNK' }, description: { id: 'Bagaimana XNK memperlakukan data Anda.', en: 'How XNK handles your data.' }, pathName: '/privasi/' }) + body + end();
}

function notFound() {
  EN = [];
  const body = `<body class="page-plain">
${nav(false)}
<main id="main" class="sec nf">
  <div class="wrap narrow center">
    <p class="mono nf-code"><span class="dot"></span>404 · NO SIGNAL</p>
    <h1 class="page-h">${t({ id: 'Halaman ini tidak ada.', en: 'This page does not exist.' }, '')}</h1>
    <p class="row center-row"><a class="btn btn-primary" href="/">${t({ id: 'Ke beranda', en: 'Go home' }, '')}</a></p>
  </div>
</main>
${footer()}`;
  return head({ title: { id: '404 — XNK', en: '404 — XNK' }, description: C.seo.description, pathName: '/404' }).replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"') + body + end();
}

// ---------- write ----------
rmSync(dist, { recursive: true, force: true });
mkdirSync(path.join(dist, 'assets'), { recursive: true });
cpSync(path.join(src, 'assets'), path.join(dist, 'assets'), { recursive: true });
cpSync(path.join(src, 'public'), dist, { recursive: true });
writeFileSync(path.join(dist, 'assets/site.css'), css);
writeFileSync(path.join(dist, 'assets/site.js'), js);

const pages = { 'index.html': homePage(), 'gym-os/index.html': gymosPage(), 'privasi/index.html': privacyPage(), '404.html': notFound() };
for (const [p, html] of Object.entries(pages)) {
  mkdirSync(path.dirname(path.join(dist, p)), { recursive: true });
  writeFileSync(path.join(dist, p), html);
}

const today = new Date().toISOString().slice(0, 10);
writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', '/gym-os/', '/privasi/'].map((u) => `  <url><loc>${C.site.url}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${C.site.url}/sitemap.xml\n`);
writeFileSync(path.join(dist, 'site.webmanifest'), JSON.stringify({
  name: 'XNK', short_name: 'XNK', start_url: '/', display: 'standalone', background_color: '#0A0A0A', theme_color: '#0A0A0A',
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
}, null, 2));

console.log(`built dist/ (v${ver}): ${Object.keys(pages).join(', ')}`);
