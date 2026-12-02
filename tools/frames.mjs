// Downloads the three real frames YouTube publishes from inside each video
// (maxres1/2/3 = about 25 %, 50 %, 75 % of the runtime) and makes web sizes.
// Output: src/assets/img/frames/<id>-<n>.webp (1280x720), -md (960x540), -sm (480x270)
// Run: node tools/frames.mjs   (needs curl + ImageMagick; output is committed)
import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import C from '../content.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'src/assets/img/frames');
mkdirSync(dir, { recursive: true });
const tmp = path.join(root, '.frame.jpg');
for (const v of C.video.items) {
  for (const n of [1, 2, 3]) {
    const full = path.join(dir, `${v.id}-${n}.webp`);
    if (!existsSync(full)) {
      execFileSync('curl', ['-sfo', tmp, `https://i.ytimg.com/vi/${v.id}/maxres${n}.jpg`]);
      execFileSync('convert', [tmp, '-quality', '76', '-define', 'webp:method=6', full]);
    }
    execFileSync('convert', [full, '-resize', '960x540', '-quality', '72', '-define', 'webp:method=6', path.join(dir, `${v.id}-${n}-md.webp`)]);
    execFileSync('convert', [full, '-resize', '480x270', '-quality', '70', '-define', 'webp:method=6', path.join(dir, `${v.id}-${n}-sm.webp`)]);
  }
  console.log('frames', v.id);
}
rmSync(tmp, { force: true });
