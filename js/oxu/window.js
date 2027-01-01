// Deraza: oq plastik rom, ikki tabaqa, dastak, tokcha va o'ralgan parda. Ortida — haqiqiy Buxoro (Poi Kalon, tepadan).
// Manzara devorga yopishtirilgan rasm emas: har piksel ko'z nuri bo'yicha uzoqdagi panoramaga tushadi, shuning uchun
// yurganda minora rom ortida siljiydi, yonma-yon derazalar esa bitta shaharning turli bo'lagini ko'rsatadi.
import * as THREE from 'three';
import { ANISO, texLoad } from './quality.js';
import { bakeStatic } from './bake.js';

const FH = 3.6, FAR = 46, W = new THREE.Vector3(-1.5, 0, 0);        // manzaragacha masofa (m); binoning o'rtasi
let view = null, kit = null;
export const WINDOWS = [];                               // { m: dunyo matritsasi, w, h } — ustiga narsa tushmaganini tekshirish uchun (tools/tests/ui-windows.js)
function viewMat() {
  if (view) return view;
  const t = texLoad('img/building/poi-kalon.webp'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
  return view = new THREE.ShaderMaterial({
    uniforms: { map: { value: t }, mid: { value: W }, far: { value: FAR }, gy: { value: -FH - 0.35 }, sn: { value: 0 }, tm: { value: 0 } },
    vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec2 vU; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalize(mat3(modelMatrix) * normal); vU = uv; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `uniform sampler2D map; uniform vec3 mid; uniform float far; uniform float gy, sn, tm; varying vec3 vP; varying vec3 vN; varying vec2 vU;
      float flakes(vec2 p, float k, float sp) { p *= k; p.y += tm * sp * k; p.x += sin(tm * 0.35 + floor(p.y) * 1.7) * 0.22 + tm * 0.12 * k; vec2 id = floor(p), f = fract(p) - 0.5; float r = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453), q = fract(r * 57.31), s = 0.032 + 0.05 * fract(r * 17.7); f -= (vec2(r, q) - 0.5) * 0.7; float aa = fwidth(p.x) * 0.8 + 0.01; return step(0.45, fract(r * 91.7)) * (1.0 - smoothstep(s - aa, s + aa, length(f))); }
      void main() {
        vec3 o = -normalize(vN), r = normalize(cross(o, vec3(0.0, 1.0, 0.0))), d = normalize(vP - cameraPosition); float c = max(dot(d, o), 0.04);
        vec3 q = vP + d * (far / c); float x = dot(q - mid, r), a = clamp(atan(x, far) / 1.5, -1.0, 1.0), h = atan(q.y - cameraPosition.y * 0.93, length(vec2(x, far)));
        vec2 uv = vec2(0.5 + 0.5 * a * (1.34 - 0.34 * a * a), 0.485 + h * 0.94);
        float low = 1.0 - smoothstep(0.012, 0.075, uv.y);
        vec3 col = texture2D(map, vec2(uv.x, clamp(uv.y, 0.004, 0.996))).rgb; col = mix(col, vec3(0.42, 0.55, 0.78), smoothstep(0.99, 1.25, uv.y));
        // rasm tugagan joydan pastda — bino oldidagi g'isht yotqizilgan maydon: rasm chekkasi cho'zilmaydi
        if (low > 0.0) {
          vec3 base = texture2D(map, vec2(uv.x, 0.05), 6.0).rgb; base = mix(base, vec3(0.36, 0.31, 0.235), 0.45 + 0.4 * (1.0 - smoothstep(-0.25, 0.06, uv.y)));
          float t = (cameraPosition.y - gy) / max(-d.y, 0.02); vec2 g = (cameraPosition + d * t).xz; vec2 b = g * vec2(2.2, 4.4); b.x += 0.5 * mod(floor(b.y), 2.0); vec2 id = floor(b), w = fract(b), aa = fwidth(b) + 0.02;
          float joint = max(1.0 - smoothstep(0.03, 0.05 + aa.x, min(w.x, 1.0 - w.x)), 1.0 - smoothstep(0.05, 0.09 + aa.y, min(w.y, 1.0 - w.y))), near = 1.0 - smoothstep(0.25, 0.8, max(aa.x, aa.y)), n = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
          float big = 0.5 + 0.5 * sin(g.x * 0.7 + sin(g.y * 0.5) * 1.7) * sin(g.y * 0.6 + 1.3); vec3 brick = base * (0.92 + 0.12 * big) * mix(1.0, (0.88 + 0.24 * n) * (1.0 - 0.38 * joint), near);
          col = mix(col, brick, low);
        }
        // qish: tomlar va yer oqaradi, osmon bulutli, uch qatlam qor
        if (sn > 0.0) {
          float lum = dot(col, vec3(0.3, 0.59, 0.11)), sky = smoothstep(-0.015, 0.05, h), lie = (1.0 - sky) * (0.3 + 0.55 * smoothstep(0.1, 0.4, lum)); vec3 w = mix(col, vec3(0.78, 0.84, 0.92) * (0.62 + 0.55 * min(lum * 1.7, 1.0)), lie); w = mix(w, vec3(0.6, 0.67, 0.76), sky * 0.72); w = mix(w, vec3(0.7, 0.76, 0.84), 0.16);
          vec2 e2 = vec2(dot(d, r), d.y) / c; float fl = flakes(e2, 5.0, 0.16) + 0.8 * flakes(e2 + 3.1, 10.0, 0.11) + 0.6 * flakes(e2 + 7.7, 19.0, 0.075); col = mix(col, w + vec3(0.85) * min(fl, 1.0), sn);
        }
        float f = pow(1.0 - c, 4.0) * 0.32; col = mix(col, vec3(0.78, 0.82, 0.88), f);                                  // oyna qiya qaralganda xonani aks ettiradi
        vec2 e = min(vU, 1.0 - vU); col *= 0.86 + 0.14 * smoothstep(0.0, 0.06, min(e.x, e.y));                            // rom soyasi
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }` });
}
const mats = () => kit ||= { pvc: new THREE.MeshStandardMaterial({ color: 0xf6f7f8, roughness: 0.34, metalness: 0.02 }), gum: new THREE.MeshStandardMaterial({ color: 0x2a2e34, roughness: 0.9 }), stone: new THREE.MeshStandardMaterial({ color: 0xeceae5, roughness: 0.28 }), steel: new THREE.MeshStandardMaterial({ color: 0xb9bfc7, roughness: 0.3, metalness: 0.8 }), seam: new THREE.MeshStandardMaterial({ color: 0x868e99, roughness: 0.95 }), side: new THREE.MeshStandardMaterial({ color: 0xdfe3e8, roughness: 0.4 }), cloth: new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.95 }) };

// (x, y, z) — oyna markazi, devor yuzasida; ry — xona tomonga qaragan burchak; w × h — oynaning o'lchami
export function buildWindow(parent, x, y, z, ry, w = 1.8, h = 1.5) {
  const m = mats(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  const box = (bw, bh, bd, mt, px, py, pz, cast) => { const q = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mt); q.position.set(px, py, pz); q.receiveShadow = true; q.castShadow = !!cast; g.add(q); };
  g.updateWorldMatrix(true, false); WINDOWS.push({ m: g.matrixWorld.clone(), w, h });
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), viewMat()));
  // tashqi qutisi: chuqur, shuning uchun oyna devor ichida turgandek ko'rinadi
  const D = 0.11, B = 0.055; box(w + B * 2, B, D, m.pvc, 0, h / 2 + B / 2, D / 2 - 0.01); for (const s of [-1, 1]) box(B, h + B, D, m.pvc, s * (w / 2 + B / 2), B / 2, D / 2 - 0.01);
  // devor bilan rom orasidagi chok: oq rom oq devorda ajralib turadi
  for (const s of [-1, 1]) { box(0.007, h + B * 2 + 0.014, 0.004, m.seam, s * (w / 2 + B + 0.0035), 0, 0.001); box(0.004, h, D * 0.7, m.side, s * (w / 2 - 0.002), 0, D * 0.35); } box(w + B * 2 + 0.014, 0.007, 0.004, m.seam, 0, h / 2 + B + 0.0035, 0.001); box(w + 0.25, 0.006, 0.004, m.seam, 0, -h / 2 - 0.078, 0.001);
  // ikki tabaqa, rezina va o'rta ustun
  const n = w > 1.4 ? 2 : 1, sw = w / n; for (let i = 0; i < n; i++) { const c = -w / 2 + sw * (i + 0.5), a = 0.05; for (const s of [-1, 1]) { box(a, h, 0.045, m.pvc, c + s * (sw - a) / 2, 0, 0.024); box(sw - a * 2, a, 0.045, m.pvc, c, s * (h - a) / 2, 0.024); box(0.006, h - a * 2, 0.01, m.gum, c + s * (sw / 2 - a - 0.003), 0, 0.006); box(sw - a * 2, 0.006, 0.01, m.gum, c, s * (h / 2 - a - 0.003), 0.006); } }
  box(0.016, h, 0.05, m.pvc, n > 1 ? 0 : -w / 2 + 0.008, 0, 0.03); const hx = n > 1 ? 0.03 : w / 2 - 0.026; box(0.026, 0.07, 0.012, m.steel, hx, -0.08, 0.052); box(0.016, 0.13, 0.014, m.steel, hx, -0.13, 0.074); box(0.014, 0.014, 0.03, m.steel, hx, -0.075, 0.062);
  // tokcha va tepada o'ralgan parda
  box(w + 0.24, 0.032, 0.25, m.stone, 0, -h / 2 - 0.016, 0.115, true); box(w + 0.2, 0.05, 0.02, m.stone, 0, -h / 2 - 0.05, 0.012);
  box(w + 0.02, 0.075, 0.075, m.pvc, 0, h / 2 - 0.03, 0.09); box(w - 0.03, 0.15, 0.003, m.cloth, 0, h / 2 - 0.14, 0.085); box(w - 0.03, 0.018, 0.012, m.pvc, 0, h / 2 - 0.22, 0.085);
  return bakeStatic(g);
}
// qish bezagi (qish.js): sn — qor bor-yo'qligi, t — vaqt
export const windowSnow = (sn, t) => { if (view) { view.uniforms.sn.value = sn; view.uniforms.tm.value = t; } };
