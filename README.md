# XNK — official site (xnkproduction.web.id)

Static, mobile-first company site for XNK: the XNK Coach and XNK Gym OS apps, studio services, web and video work, and the founder story. Indonesian first, English toggle.

## Edit the text

All copy (Indonesian + English), contacts, prices, projects and videos live in **`content.js`**. Change it and push; Cloudflare rebuilds the site.

- Studio prices: fill `price` in `services.items` (empty = "Hubungi kami").
- Testimonials: fill `quote` in `testimonials.items` (empty = labelled placeholder).
- Showreel: put a YouTube ID in `site.showreelId`.
- Analytics: put the Cloudflare Web Analytics token in `site.analyticsToken`.

## Build

```sh
node tools/build.mjs        # -> dist/  (no dependencies; this is the Cloudflare build command)
node tools/check.mjs        # local server + Playwright: phone & desktop, overflow, errors, EN toggle
```

Asset tools (run on a machine with Playwright + ImageMagick; outputs are committed):

| Tool | Makes |
| --- | --- |
| `tools/frames.mjs` | Real frames from each YouTube video (`src/assets/img/frames/`) |
| `tools/covers.mjs` | Designed video covers from the chosen frame (`src/assets/img/covers/`) |
| `tools/gymos-shots.mjs` | Gym OS screens recreated with sample data (`src/assets/img/shots/gymos-*.webp`) |
| `tools/brand.mjs` | Favicons, app icons, Open Graph images |

## Deploy

Cloudflare Pages, connected to this repo. Build command `node tools/build.mjs`, output directory `dist`. DNS steps: [docs/deploy.md](docs/deploy.md).

## Files

- `content.js` — all copy and data
- `src/site.css`, `src/site.js` — styles and behaviour (no framework)
- `src/assets/` — fonts, images; `src/public/` — favicons, `_headers`, `_redirects`
- `docs/` — deploy/DNS, social bios, Wix shutdown, testimonial request
