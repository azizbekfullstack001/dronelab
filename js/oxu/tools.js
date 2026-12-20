// Montajchi asboblari (rasm + 3D model) va do'kondagi qurilmalarning old paneli rasmi.
import * as THREE from 'three';
import { Network } from '../net/engine.js';
import { deviceArt } from '../net/devart.js';
import { frontOf, PANELS, faceSize } from '../net/panels.js';
import { chassis } from './devices.js';
import { model } from './serverroom.js';
import { crimperHeld, CRIMP_IMG } from './crimp3d.js';

// ---------------- asboblar ----------------
const svgUrl = s => 'data:image/svg+xml;utf8,' + encodeURIComponent(s);
export const TOOLS = [
  { id: 'screwdriver', key: '1', name: 'Otvertka', use: "Vintlarni qo'lda burash. Har bir vint 3 marta buraladi.", img: 'img/panels/tool-screwdriver.webp' },
  { id: 'drill', key: '2', name: 'Shurupovyort', use: "Akkumulyatorli. Vintni bir bosishda buraydi.", img: 'img/panels/tool-drill.webp' },
  { id: 'pliers', key: '3', name: 'Ombur', use: "Quti tasmasini kesadi, relsga qafasli gaykalarni kiritadi.", img: 'img/panels/tool-pliers.webp' },
  { id: 'clamp', key: '4', name: 'Qisqich', use: "Rostlanadigan jag'li ombur. Vint burilguncha jihozni ushlab turadi.", img: 'img/panels/tool-clamp.webp' },
  { id: 'crimper', key: '5', name: 'RJ45 qisqichi (krimper)', use: "Kabel qobig'ini kesadi va uchiga RJ45 ulagichni siqadi. Kabel stendida ishlatiladi.", img: CRIMP_IMG }
];
export const toolById = id => TOOLS.find(t => t.id === id);

// 3D: qo'ldagi asbob. Lokal o'qlar: ushlash nuqtasi — (0,0,0) (musht ichi); -Z — asbobning ishchi uchi mushtdan chiqadigan tomon
// (ko'rsatkich barmoq tomoni); +Y — barmoqlar tomon. Shurupovyortda: dastagi mushtda, -Z — dastak yuqorisi, korpus va bita +Y (oldinga).
// Skanerlangan modellar (Poly Haven, CC0). rot — model o'qlarini shu tizimga buradi, at — ushlash nuqtasining modeldagi o'rni.
const HOLD = {
  screwdriver: { file: 'screwdriver', rot: [-Math.PI / 2, 0, 0], at: [0, -0.03, 0] },
  drill: { file: 'drill_01', basis: [[0, 0, 1], [0, 0, -1], [0, 1, 0]], at: [0.018, 0.088, -0.003] },
  pliers: { file: 'pliers', rot: [-Math.PI / 2, 0, 0], at: [0.004, -0.07, 0] },
  clamp: { file: 'tongue_groove_pliers', rot: [0, 0, Math.PI / 2], at: [0, 0, 0.1] }
};
export function toolMesh(id) {
  if (id === 'crimper') return crimperHeld();
  const g = new THREE.Group(), h = HOLD[id]; if (!h) return g;
  model(h.file).then(m => {
    const w = new THREE.Group(); m.position.set(-h.at[0], -h.at[1], -h.at[2]); w.add(m);
    if (id === 'drill') w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0))); else w.rotation.set(...h.rot);
    g.add(w);
  }).catch(() => { /* model yuklanmadi — qo'l bo'sh ko'rinadi */ });
  return g;
}

// ---------------- qurilma rasmlari ----------------
const tmpNet = new Network(); const cache = new Map();
const DECOR_SVG = {
  patch: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 44" width="480" height="44"><rect width="480" height="44" rx="2" fill="#111827"/><rect x="0" y="0" width="22" height="44" fill="#1f2937"/><rect x="458" y="0" width="22" height="44" fill="#1f2937"/><circle cx="11" cy="22" r="4" fill="#475569"/><circle cx="469" cy="22" r="4" fill="#475569"/>${Array.from({ length: 24 }, (_, i) => `<rect x="${34 + i * 17.6}" y="15" width="13" height="12" rx="1" fill="#030712" stroke="#4b5563"/><text x="${40.5 + i * 17.6}" y="38" font-size="6" fill="#9ca3af" text-anchor="middle" font-family="Arial">${i + 1}</text>`).join('')}<text x="240" y="10" font-size="7" fill="#9ca3af" text-anchor="middle" font-family="Arial">CAT6 PATCH PANEL · 24 PORT</text></svg>`,
  manager: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 44" width="480" height="44"><rect width="480" height="44" rx="2" fill="#1f2937"/><rect x="0" y="0" width="22" height="44" fill="#111827"/><rect x="458" y="0" width="22" height="44" fill="#111827"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${46 + i * 66}" y="8" width="44" height="28" rx="10" fill="#030712" stroke="#374151" stroke-width="2"/>`).join('')}</svg>`,
  pdu: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 44" width="480" height="44"><rect width="480" height="44" rx="2" fill="#1f2937"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${40 + i * 50}" y="10" width="30" height="24" rx="4" fill="#030712"/><circle cx="${50 + i * 50}" cy="22" r="2.4" fill="#4b5563"/><circle cx="${60 + i * 50}" cy="22" r="2.4" fill="#4b5563"/>`).join('')}<rect x="444" y="16" width="20" height="12" rx="2" fill="#dc2626"/><circle cx="430" cy="22" r="3" fill="#22c55e"/></svg>`,
  ups: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 88" width="480" height="88"><rect width="480" height="88" rx="3" fill="#111827"/>${Array.from({ length: 30 }, (_, i) => `<rect x="${30 + i * 9}" y="12" width="4" height="64" fill="#030712"/>`).join('')}<rect x="320" y="18" width="120" height="40" rx="3" fill="#0b2a1c" stroke="#374151"/><text x="380" y="44" font-size="16" fill="#4ade80" text-anchor="middle" font-family="Consolas, monospace">230V 100%</text><circle cx="340" cy="70" r="5" fill="#22c55e"/><circle cx="360" cy="70" r="5" fill="#f59e0b"/><rect x="390" y="64" width="40" height="12" rx="3" fill="#374151"/><text x="380" y="84" font-size="7" fill="#9ca3af" text-anchor="middle" font-family="Arial">UPS 1500VA · LINE-INTERACTIVE</text></svg>`
};
export function productImage(p) {
  if (p.panel) return frontOf(p.panel);
  if (cache.has(p.id)) return cache.get(p.id);
  let url;
  if (p.decor) url = svgUrl(DECOR_SVG[p.decor]());
  else {
    const d = tmpNet.add(p.type, 0, 0, 'X' + p.id, p.sku), svg = deviceArt(d, tmpNet);
    if (!svg.getAttribute('width')) { const vb = svg.getAttribute('viewBox').split(' ').map(Number); svg.setAttribute('width', vb[2]); svg.setAttribute('height', vb[3]); }
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    url = svgUrl(new XMLSerializer().serializeToString(svg)); tmpNet.remove(d);
  }
  cache.set(p.id, url); return url;
}
// qo'lda olib yuriladigan qurilma: old paneli rasmli quti
export function carriedMesh(p) {
  const P = PANELS[p.panel], f = P.faces[P.rack], z = faceSize(P, f), h = P.w * z[1] / z[0], g = new THREE.Group();
  const tex = new THREE.TextureLoader().load(frontOf(p.panel)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  if (p.decor !== 'manager' && p.decor !== 'blank') chassis(g, P, h, Math.min(0.42, P.deep || p.depth), false);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(P.w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, transparent: true })); face.position.z = 0.002; g.add(face);
  const c = new THREE.Group(); g.position.z = Math.min(0.42, P.deep || p.depth) / 2; c.add(g); return c;
}
