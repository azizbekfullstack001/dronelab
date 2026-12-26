// Poly Haven (CC0) dan model yoki tekstura yuklab, saytga tayyorlash.
//   node tools/polyhaven.mjs model <id> <chiqish.glb> [o'lcham=512] [ishchi papka]
//   node tools/polyhaven.mjs tex   <id> <chiqish papka> [o'lcham=512] [ishchi papka]
// Model: glTF (1k) + .bin + teksturalar bitta .glb ga yig'iladi, teksturalar kichraytiriladi (Windows System.Drawing).
// Tekstura: diffuse va normal xaritalar <id>_diff.jpg, <id>_nor.jpg bo'lib saqlanadi.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const [, , kind, id, out, sizeArg, workArg] = process.argv;
if (!kind || !id || !out) { console.error('ishlatish: model|tex <id> <chiqish> [o\'lcham] [ishchi papka]'); process.exit(1); }
if (!/^[A-Za-z0-9_]+$/.test(id)) { console.error("id faqat harf, raqam va _ bo'lishi kerak"); process.exit(1); }
const SIZE = +(sizeArg || 512), WORK = resolve(workArg || join(process.env.TEMP || '.', 'ph-work'), id);
mkdirSync(WORK, { recursive: true });

const ok = u => /^https:\/\/dl\.polyhaven\.org\//.test(u);
async function get(url, file) {
  if (!ok(url)) throw new Error('kutilmagan manzil: ' + url);
  const r = await fetch(url, { headers: { 'User-Agent': 'lab-asset-fetch' } }); if (!r.ok) throw new Error(r.status + ' ' + url);
  const b = Buffer.from(await r.arrayBuffer()); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, b); return b;
}
// JPG/PNG ni kichraytirish (eni SIZE dan katta bo'lsa); JPG sifati 82
function shrink(file) {
  const ps = `Add-Type -AssemblyName System.Drawing; $p=$args[0]; $s=[int]$args[1]; $i=[System.Drawing.Image]::FromFile($p); if ($i.Width -le $s) { $i.Dispose(); exit 0 }; $h=[int]([math]::Round($i.Height*$s/$i.Width)); $b=New-Object System.Drawing.Bitmap $s,$h; $g=[System.Drawing.Graphics]::FromImage($b); $g.InterpolationMode='HighQualityBicubic'; $g.DrawImage($i,0,0,$s,$h); $i.Dispose(); $t=$p+'.tmp'; if ($p -like '*.png') { $b.Save($t,[System.Drawing.Imaging.ImageFormat]::Png) } else { $c=[System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | ? { $_.MimeType -eq 'image/jpeg' }; $e=New-Object System.Drawing.Imaging.EncoderParameters 1; $e.Param[0]=New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality),82L; $b.Save($t,$c,$e) }; $g.Dispose(); $b.Dispose(); Move-Item -Force $t $p`;
  const ps1 = join(WORK, '..', 'shrink.ps1'); writeFileSync(ps1, ps.replace(/; /g, '\r\n'));
  execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps1, file, String(SIZE)], { stdio: 'inherit' });
}

const info = await (await fetch(`https://api.polyhaven.com/files/${id}`, { headers: { 'User-Agent': 'lab-asset-fetch' } })).json();
if (kind === 'model') {
  const g = info.gltf['1k'].gltf; const gltfFile = join(WORK, 'm.gltf'); await get(g.url, gltfFile);
  for (const [rel, f] of Object.entries(g.include)) { if (rel.includes('..')) throw new Error('yaroqsiz yo\'l'); await get(f.url, join(WORK, rel)); }
  const J = JSON.parse(readFileSync(gltfFile, 'utf8'));
  const chunks = [], pad = b => { const p = (4 - b.length % 4) % 4; return p ? Buffer.concat([b, Buffer.alloc(p)]) : b; };
  let off = 0; const add = b => { const o = off; const pb = pad(b); chunks.push(pb); off += pb.length; return o; };
  const bin = readFileSync(join(WORK, J.buffers[0].uri)); const base = add(bin);
  for (const bv of J.bufferViews) bv.byteOffset = (bv.byteOffset || 0) + base;
  for (const im of J.images || []) {
    const f = join(WORK, decodeURIComponent(im.uri)); shrink(f); const data = readFileSync(f), o = add(data);
    J.bufferViews.push({ buffer: 0, byteOffset: o, byteLength: data.length }); im.bufferView = J.bufferViews.length - 1; im.mimeType = /\.png$/i.test(f) ? 'image/png' : 'image/jpeg'; delete im.uri;
  }
  J.buffers = [{ byteLength: off }];
  J.asset = { ...J.asset, copyright: 'Poly Haven (CC0) — https://polyhaven.com/a/' + id };
  const json = pad(Buffer.from(JSON.stringify(J), 'utf8')); for (let i = json.length - 1; i >= 0 && json[i] === 0; i--) json[i] = 0x20;
  const body = Buffer.concat(chunks), total = 12 + 8 + json.length + 8 + body.length, h = Buffer.alloc(12);
  h.writeUInt32LE(0x46546C67, 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(total, 8);
  const jh = Buffer.alloc(8); jh.writeUInt32LE(json.length, 0); jh.writeUInt32LE(0x4E4F534A, 4);
  const bh = Buffer.alloc(8); bh.writeUInt32LE(body.length, 0); bh.writeUInt32LE(0x004E4942, 4);
  mkdirSync(dirname(resolve(out)), { recursive: true }); writeFileSync(out, Buffer.concat([h, jh, json, bh, body]));
  console.log(`${id} → ${out} (${(total / 1024).toFixed(0)} KB)`);
} else if (kind === 'tex') {
  mkdirSync(out, { recursive: true });
  for (const [k, name] of [['Diffuse', 'diff'], ['nor_gl', 'nor']]) {
    const m = info[k] && info[k]['1k'] && (info[k]['1k'].jpg || info[k]['1k'].png); if (!m) { console.log(id, k, 'yo\'q'); continue; }
    const f = join(out, `${id}_${name}.jpg`); await get(m.url, f); shrink(f); console.log(f, (readFileSync(f).length / 1024).toFixed(0) + ' KB');
  }
} else { console.error('model yoki tex'); process.exit(1); }
