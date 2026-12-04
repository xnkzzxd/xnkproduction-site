"""Sets the xnkproduction.web.id DNS records in Cloudflare (idempotent).

- admin / owner / member -> CNAME jiz-dan.github.io, DNS only (GitHub Pages breaks behind the proxy)
- @ / www               -> CNAME xnkproduction-site.pages.dev, proxied (Cloudflare Pages)
- removes any other A/AAAA/CNAME on those five names (e.g. old GitHub A records on the root)

Needs a Cloudflare token with Zone > DNS > Edit for this zone. In the cloud session the
proxy adds the token itself; elsewhere set CF_API_TOKEN.
Run: python3 tools/cf-dns.py          (dry run: shows what would change)
     python3 tools/cf-dns.py --apply  (makes the changes)
"""
import json, os, sys, urllib.request

ZONE = '91b157634e6021dd8f5716a77672228d'  # xnkproduction.web.id
DOMAIN = 'xnkproduction.web.id'
WANT = {
    f'admin.{DOMAIN}': ('jiz-dan.github.io', False),
    f'owner.{DOMAIN}': ('jiz-dan.github.io', False),
    f'member.{DOMAIN}': ('jiz-dan.github.io', False),
    DOMAIN: ('xnkproduction-site.pages.dev', True),
    f'www.{DOMAIN}': ('xnkproduction-site.pages.dev', True),
}
API = f'https://api.cloudflare.com/client/v4/zones/{ZONE}/dns_records'
APPLY = '--apply' in sys.argv


def call(method, url, body=None):
    req = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body else None)
    req.add_header('Content-Type', 'application/json')
    tok = os.environ.get('CF_API_TOKEN')
    if tok:
        req.add_header('Authorization', 'Bearer ' + tok)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        return json.load(e)


res = call('GET', API + '?per_page=200')
if not res.get('success'):
    sys.exit('Cannot read DNS records: ' + '; '.join(e.get('message', '') for e in res.get('errors', [])))
records = res['result']

for name, (target, proxied) in WANT.items():
    mine = [r for r in records if r['name'] == name and r['type'] in ('A', 'AAAA', 'CNAME')]
    ok = [r for r in mine if r['type'] == 'CNAME' and r['content'] == target]
    keep = ok[0] if ok else None
    for r in mine:
        if r is not keep:
            print(f'delete  {r["type"]:5} {name} -> {r["content"]}')
            if APPLY:
                print('   ', call('DELETE', f'{API}/{r["id"]}').get('success'))
    body = {'type': 'CNAME', 'name': name, 'content': target, 'proxied': proxied, 'ttl': 1}
    if keep and keep['proxied'] == proxied:
        print(f'ok      CNAME {name} -> {target} ({"proxied" if proxied else "DNS only"})')
    elif keep:
        print(f'update  CNAME {name} -> {target} set {"proxied" if proxied else "DNS only"}')
        if APPLY:
            print('   ', call('PATCH', f'{API}/{keep["id"]}', {'proxied': proxied}).get('success'))
    else:
        print(f'create  CNAME {name} -> {target} ({"proxied" if proxied else "DNS only"})')
        if APPLY:
            print('   ', call('POST', API, body).get('success'))

print('\napplied' if APPLY else '\ndry run only; add --apply to make these changes')
