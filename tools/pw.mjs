// Loads Playwright from the local or global node_modules (only needed for the
// asset tools and checks, never for the Cloudflare build).
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

export function playwright() {
  const req = createRequire(import.meta.url);
  try { return req('playwright'); } catch {}
  const root = execSync('npm root -g').toString().trim();
  return createRequire(root + '/')('playwright');
}
