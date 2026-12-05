#!/usr/bin/env python3
"""Cloudflare Pages + DNS setup for xnkproduction.web.id (idempotent, stdlib only).

Steps
  1. Pages project (repo xnkzzxd/xnkproduction-site, branch main, `node tools/build.mjs`, `dist`);
     checks that the *.pages.dev address serves the site.
  2. Zone: adds it if missing, prints its nameservers, prints the current DNS records,
     makes admin/owner/member CNAME -> jiz-dan.github.io DNS only, and deletes the four old
     root A records ONLY when those three CNAMEs are confirmed present and DNS only.
  3. Custom domains (apex + www) on the Pages project, once the zone is Active.
  4. Verify: root, admin., owner., member. (HTTP status codes).

Nothing is changed unless --apply is given; --dry-run (default) only prints.

Token: never stored here. Set CF_API_TOKEN, or run where a proxy injects the Authorization
header (then leave it unset). Scopes: Zone:Edit, DNS:Edit, Cloudflare Pages:Edit,
Account settings:Read.

Usage:  python3 tools/cloudflare_setup.py              # dry run
        python3 tools/cloudflare_setup.py --apply      # make the changes
        python3 tools/cloudflare_setup.py --only verify
"""
import argparse, json, os, sys, urllib.error, urllib.request

DOMAIN = 'xnkproduction.web.id'
PROJECT = 'xnkproduction-site'
REPO_OWNER, REPO = 'xnkzzxd', 'xnkproduction-site'
BRANCH = 'main'
BUILD_CMD, OUT_DIR = 'node tools/build.mjs', 'dist'
KEEP_CNAMES = {f'{s}.{DOMAIN}': 'jiz-dan.github.io' for s in ('admin', 'owner', 'member')}
OLD_A = {'185.199.108.153', '185.199.109.153', '185.199.110.153', '185.199.111.153'}
API = 'https://api.cloudflare.com/client/v4'

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('--apply', action='store_true', help='make changes (default is a dry run)')
ap.add_argument('--dry-run', action='store_true', help='print only (default)')
ap.add_argument('--only', choices=['pages', 'dns', 'domains', 'verify'], help='run a single step')
args = ap.parse_args()
APPLY = args.apply and not args.dry_run


def cf(method, path, body=None):
    req = urllib.request.Request(API + path, method=method,
                                 data=json.dumps(body).encode() if body is not None else None)
    req.add_header('Content-Type', 'application/json')
    tok = os.environ.get('CF_API_TOKEN')
    if tok and tok != 'proxy-injected':
        req.add_header('Authorization', 'Bearer ' + tok)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        try:
            return json.load(e)
        except Exception:
            return {'success': False, 'errors': [{'message': f'HTTP {e.code}'}], 'result': None}


def must(res, what):
    if not res.get('success'):
        sys.exit(f'FAILED {what}: ' + '; '.join(e.get('message', '?') for e in res.get('errors', [])))
    return res['result']


def want(step):
    return args.only in (None, step)


def act(msg):
    print(('DO      ' if APPLY else 'WOULD   ') + msg)


def status(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'site-check'})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception as e:
        return f'error ({type(e).__name__})'


# ---- zone / account ----
zones = must(cf('GET', f'/zones?name={DOMAIN}'), 'zone lookup')
if zones:
    zone = zones[0]
    account_id = zone['account']['id']
else:
    zone = None
    accts = must(cf('GET', '/accounts'), 'account lookup (needs Account settings:Read)')
    account_id = accts[0]['id']
    act(f'add zone {DOMAIN} (full, free plan)')
    if APPLY:
        zone = must(cf('POST', '/zones', {'name': DOMAIN, 'account': {'id': account_id}, 'type': 'full'}),
                    'add zone')
zid = zone['id'] if zone else None
zstatus = zone['status'] if zone else 'missing'
print(f'zone {DOMAIN}: {zstatus}')
if zone:
    print('Cloudflare nameservers:', ', '.join(zone['name_servers']))

# ---- 1. Pages project ----
pages_dev = f'{PROJECT}.pages.dev'
if want('pages'):
    print('\n== 1. Pages project ==')
    res = cf('GET', f'/accounts/{account_id}/pages/projects/{PROJECT}')
    if res.get('success'):
        p = res['result']
        pages_dev = p['subdomain']
        bc = p.get('build_config') or {}
        print(f'ok      project {PROJECT}: branch {p["production_branch"]}, build "{bc.get("build_command")}", '
              f'output "{bc.get("destination_dir")}", repo {(p.get("source") or {}).get("config", {}).get("repo_name")}')
        if (bc.get('build_command'), bc.get('destination_dir'), p['production_branch']) != (BUILD_CMD, OUT_DIR, BRANCH):
            print('WARNING build settings differ from the expected ones')
    else:
        act(f'create Pages project {PROJECT} from github {REPO_OWNER}/{REPO} ({BRANCH}, "{BUILD_CMD}", {OUT_DIR})')
        if APPLY:
            body = {'name': PROJECT, 'production_branch': BRANCH,
                    'build_config': {'build_command': BUILD_CMD, 'destination_dir': OUT_DIR, 'root_dir': ''},
                    'source': {'type': 'github', 'config': {
                        'owner': REPO_OWNER, 'repo_name': REPO, 'production_branch': BRANCH,
                        'pr_comments_enabled': True, 'deployments_enabled': True,
                        'production_deployments_enabled': True, 'preview_deployment_setting': 'all'}}}
            must(cf('POST', f'/accounts/{account_id}/pages/projects', body),
                 'create Pages project (the Cloudflare GitHub app must be installed on the repo)')
    print(f'https://{pages_dev} -> HTTP {status("https://" + pages_dev)}')

# ---- 2. DNS ----
dns_ok = False
if want('dns'):
    print('\n== 2. DNS records ==')
    if not zid:
        print('zone does not exist yet (dry run); would add it, then manage records.')
    else:
        recs = must(cf('GET', f'/zones/{zid}/dns_records?per_page=200'), 'list DNS records')
        print('current records:')
        for r in recs:
            print(f'  {r["type"]:6}{r["name"]:34}{r["content"]:36}{"proxied" if r["proxied"] else "DNS only"}')
        if not recs:
            print('  (none)')
        for name, target in KEEP_CNAMES.items():
            cur = [r for r in recs if r['name'] == name and r['type'] == 'CNAME' and r['content'] == target]
            other = [r for r in recs if r['name'] == name and r['type'] != 'CNAME' or
                     (r['name'] == name and r['type'] == 'CNAME' and r['content'] != target)]
            if other:
                print(f'WARNING {name} has other records ({", ".join(r["type"] + " " + r["content"] for r in other)}); left alone')
            if not cur:
                act(f'create CNAME {name} -> {target} (DNS only)')
                if APPLY:
                    must(cf('POST', f'/zones/{zid}/dns_records',
                            {'type': 'CNAME', 'name': name, 'content': target, 'proxied': False, 'ttl': 1}),
                         f'create {name}')
            elif cur[0]['proxied']:
                act(f'set {name} to DNS only')
                if APPLY:
                    must(cf('PATCH', f'/zones/{zid}/dns_records/{cur[0]["id"]}', {'proxied': False}), f'patch {name}')
            else:
                print(f'ok      CNAME {name} -> {target} (DNS only)')
        # re-read and confirm the three CNAMEs before any delete
        recs = must(cf('GET', f'/zones/{zid}/dns_records?per_page=200'), 'list DNS records')
        confirmed = all(any(r['name'] == n and r['type'] == 'CNAME' and r['content'] == t and not r['proxied']
                            for r in recs) for n, t in KEEP_CNAMES.items())
        old = [r for r in recs if r['type'] == 'A' and r['name'] == DOMAIN and r['content'] in OLD_A]
        dns_ok = confirmed
        if not old:
            print('ok      no old GitHub Pages A records on the root')
        elif not confirmed:
            print(f'SKIP    {len(old)} old A record(s) NOT deleted: admin/owner/member CNAMEs are not all confirmed '
                  f'as DNS only' + ('' if APPLY else ' (a dry run cannot create them; --apply will, then delete)'))
        else:
            print('admin/owner/member CNAMEs confirmed and preserved.')
            for r in old:
                act(f'DELETE A {r["name"]} -> {r["content"]}')
                if APPLY:
                    must(cf('DELETE', f'/zones/{zid}/dns_records/{r["id"]}'), 'delete A record')

# ---- 3. custom domains ----
if want('domains'):
    print('\n== 3. Pages custom domains ==')
    res = cf('GET', f'/accounts/{account_id}/pages/projects/{PROJECT}/domains')
    have = {d['name']: d['status'] for d in (res.get('result') or [])}
    if zstatus != 'active':
        print(f'zone is {zstatus}, not active: domains are only added once it is Active.')
    for name in (DOMAIN, f'www.{DOMAIN}'):
        if name in have:
            print(f'ok      {name}: {have[name]}')
        elif zstatus == 'active':
            act(f'add custom domain {name}')
            if APPLY:
                must(cf('POST', f'/accounts/{account_id}/pages/projects/{PROJECT}/domains', {'name': name}),
                     f'add domain {name}')
        else:
            print(f'WAIT    {name} not attached yet')
    # Pages only creates these itself if the zone was already Active when the domain was added
    if zstatus == 'active' and zid:
        recs = must(cf('GET', f'/zones/{zid}/dns_records?per_page=200'), 'list DNS records')
        for name in (DOMAIN, f'www.{DOMAIN}'):
            cur = [r for r in recs if r['name'] == name and r['type'] == 'CNAME' and r['content'] == pages_dev]
            if cur and cur[0]['proxied']:
                print(f'ok      CNAME {name} -> {pages_dev} (proxied)')
                continue
            clash = [r for r in recs if r['name'] == name and r['type'] in ('A', 'AAAA', 'CNAME') and r not in cur]
            if clash:
                print(f'WARNING {name} has conflicting records; resolve by hand')
                continue
            act(f'{"set proxied" if cur else "create"} CNAME {name} -> {pages_dev} (proxied)')
            if APPLY:
                if cur:
                    must(cf('PATCH', f'/zones/{zid}/dns_records/{cur[0]["id"]}', {'proxied': True}), name)
                else:
                    must(cf('POST', f'/zones/{zid}/dns_records',
                            {'type': 'CNAME', 'name': name, 'content': pages_dev, 'proxied': True, 'ttl': 1}), name)

# ---- 4. verify ----
if want('verify'):
    print('\n== 4. Verify (HTTP status) ==')
    for h in (DOMAIN, f'www.{DOMAIN}', f'admin.{DOMAIN}', f'owner.{DOMAIN}', f'member.{DOMAIN}'):
        print(f'  https://{h:34} {status("https://" + h)}')

# ---- hand-off ----
print('\n== Owner, by hand ==')
if zone and zstatus != 'active':
    print('At the registrar (idwebhost, member area -> domain -> Nameservers) replace ns1/ns2.idwebhost.id with:')
    for ns in zone['name_servers']:
        print('   ', ns)
    print('idwebhost has no DNS/nameserver API that this script can use; this step is manual.')
    print('Then wait for the zone to turn Active and re-run with --apply (adds the custom domains).')
print('Roll the API token(s) and R2 key that were pasted in chat earlier.')
if not APPLY:
    print('\nDRY RUN only. Add --apply to make the changes above.')
