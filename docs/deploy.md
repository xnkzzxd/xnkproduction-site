# Deploy to Cloudflare Pages and switch the domain

## Status (2026-12-04)

- [x] Site pushed to `xnkzzxd/xnkproduction-site`, branch `main`
- [x] Cloudflare Pages project `xnkproduction-site`, connected to GitHub (every push to `main` deploys)
- [x] Live at https://xnkproduction-site.pages.dev
- [x] Zone `xnkproduction.web.id` added to Cloudflare (status: pending until nameservers change)
- [x] Custom domains `xnkproduction.web.id` and `www.xnkproduction.web.id` attached to the Pages project
- [ ] DNS records in the Cloudflare zone (dashboard → xnkproduction.web.id → DNS → Records):

  | Type | Name | Target | Proxy |
  | --- | --- | --- | --- |
  | CNAME | `admin` | `jiz-dan.github.io` | **DNS only** (scan set it to Proxied: change it) |
  | CNAME | `owner` | `jiz-dan.github.io` | **DNS only** (add) |
  | CNAME | `member` | `jiz-dan.github.io` | **DNS only** (add) |
  | CNAME | `@` | `xnkproduction-site.pages.dev` | Proxied (add if Pages did not create it) |
  | CNAME | `www` | `xnkproduction-site.pages.dev` | Proxied (add if Pages did not create it) |

- [ ] At idwebhost, change the nameservers to **`kate.ns.cloudflare.com`** and **`mitchell.ns.cloudflare.com`**
- [ ] Wait for the zone to show **Active**, then check `xnkproduction.web.id`, `www.`, `admin.`, `owner.`, `member.`
- [ ] Roll the API token and the R2 access key that were pasted in chat

## 1. Connect the repo (one time, about 2 minutes)

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Pick `xnkzzxd/xnkproduction-site`, production branch `main`.
3. Framework preset **None**. Build command `node tools/build.mjs`. Build output directory `dist`.
4. Save and deploy. You get `xnkproduction-site.pages.dev` (the name may differ). Check it there first.

## 2. Current DNS (checked 2026-12-02, unchanged 2026-12-04)

Nameservers: `ns1.idwebhost.id`, `ns2.idwebhost.id`.

| Name | Type | Value | Note |
| --- | --- | --- | --- |
| `xnkproduction.web.id` | A | 185.199.108.153, .109.153, .110.153, .111.153 | old GitHub Pages (root) |
| `admin` | CNAME | `jiz-dan.github.io` | Gym OS admin, keep |
| `owner` | CNAME | `jiz-dan.github.io` | Gym OS owner, keep |
| `member` | CNAME | `jiz-dan.github.io` | Gym OS member, keep |
| `www` | — | none | |

No MX or TXT records exist, so no email setup to move.

## 3. Switch the root domain (recommended: move DNS to Cloudflare)

Cloudflare Pages can serve the bare domain `xnkproduction.web.id` only when the domain's DNS is on Cloudflare.

1. Cloudflare → **Add a domain** → `xnkproduction.web.id` → Free plan. Cloudflare scans existing records.
2. In Cloudflare DNS, make sure these exist, all **DNS only (grey cloud)** so the Gym OS apps keep working:

   | Type | Name | Target | Proxy |
   | --- | --- | --- | --- |
   | CNAME | `admin` | `jiz-dan.github.io` | DNS only |
   | CNAME | `owner` | `jiz-dan.github.io` | DNS only |
   | CNAME | `member` | `jiz-dan.github.io` | DNS only |

   **Delete** the four `A` records on the root (`@` → 185.199.10x.153).
3. At idwebhost (member area → domain → Nameservers), replace `ns1/ns2.idwebhost.id` with the two nameservers Cloudflare shows (like `xxx.ns.cloudflare.com`). Wait until Cloudflare says the domain is **Active** (minutes to a few hours).
4. Pages project → **Custom domains** → add `xnkproduction.web.id`, then add `www.xnkproduction.web.id`. Cloudflare creates the records itself:

   | Type | Name | Target | Proxy |
   | --- | --- | --- | --- |
   | CNAME | `@` | `xnkproduction-site.pages.dev` | Proxied |
   | CNAME | `www` | `xnkproduction-site.pages.dev` | Proxied |

5. Open `https://xnkproduction.web.id`, `https://admin.xnkproduction.web.id`, `owner.`, `member.`: all four must load.

### If you must keep DNS at idwebhost

Only `www` can point to Pages (`CNAME www → xnkproduction-site.pages.dev`, then add `www.xnkproduction.web.id` as a custom domain). The bare domain cannot, unless idwebhost offers a redirect from `xnkproduction.web.id` to `https://www.xnkproduction.web.id`. Moving the nameservers is simpler.

## 4. 2027: xnkproduction.com

Add `xnkproduction.com` to Cloudflare, add it as a custom domain on the same Pages project, then change `site.url` in `content.js` to `https://xnkproduction.com`. Redirect the old domain with a Cloudflare **Redirect Rule**: `xnkproduction.web.id/*` → `https://xnkproduction.com/${1}` (301). Keep `admin.`, `owner.`, `member.` on `.web.id` until the apps move.

## Analytics (optional)

Pages project → **Metrics** → enable Web Analytics, copy the token into `site.analyticsToken` in `content.js`. It is cookie-free. (Cloudflare Web Analytics counts visits, not button clicks.)
