// classroom.html dagi modulepreload ro'yxatini yangilaydi: brauzer kod fayllarini zanjir bilan emas, birdaniga so'raydi.
// Ishga tushirish (import qo'shilgan yoki olib tashlanganda): node tools/preload-list.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), page = join(root, 'classroom.html'); let html = readFileSync(page, 'utf8');
const seen = new Set(), walk = f => { if (seen.has(f)) return; if (!existsSync(join(root, f))) throw new Error('topilmadi: ' + f); seen.add(f); const s = readFileSync(join(root, f), 'utf8'); for (const m of s.matchAll(/^\s*(?:import|export)\s(?:[^'"`;()]*?\sfrom\s*)?['"]([^'"]+)['"]/gm)) if (m[1][0] === '.') walk(posix.normalize(posix.join(posix.dirname(f), m[1]))); else if (m[1] === 'three') walk('vendor/three/three.module.js'); };
for (const m of html.matchAll(/<script type="module" src="([^"]+)"/g)) walk(m[1]);
const big = ['models/komputer_desktop.glb.gz', 'models/talaba.glb.gz', 'models/hands/right.glb', 'models/hands/left.glb'];
const nl = html.includes('\r\n') ? '\r\n' : '\n', A = '<!-- yuklash: tools/preload-list.mjs yozadi -->', B = '<!-- /yuklash -->', block = A + nl + [...seen].map(f => `<link rel="modulepreload" href="${f}">`).join(nl) + nl + big.map(f => `<link rel="preload" as="fetch" crossorigin href="${f}">`).join(nl) + nl + B;
if (html.includes(A)) html = html.slice(0, html.indexOf(A)) + block + html.slice(html.indexOf(B) + B.length); else html = html.replace('</head>', () => block + nl + '</head>');
writeFileSync(page, html); console.log(seen.size + ' ta kod fayli, ' + big.length + ' ta model');
