// Talaba modeli: tools/model/student.mjs noldan chizib beradi (models/talaba.glb). Barcha VR laboratoriyalar va xonadagi do'stlar shu modeldan foydalanadi.
import * as THREE from 'three';
import { loadGLBScene } from '../vrlab/glb.js';
import { thin } from './thin.js';

export const HUMAN_URL = 'models/talaba.glb';
const HOODIE = 0xe4e6ea, logoSrc = 'img/oxu-logo.webp'; let logo = null;
// do'stlar kiyimi rangidan ajraladi: rang taxallusdan olinadi, har safar bir xil chiqadi
const TINTS = [0x3f7ad6, 0x2f9e7e, 0xd9822b, 0x8a63c9, 0xc94f5d, 0x3aa3b5, 0x6f8f3a, 0xb3548f];
export const tintOf = nick => { let h = 0; for (const c of String(nick || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return TINTS[h % TINTS.length]; };

// thinCell — xonadagi do'stlar uchun yengil nusxa (geometriya hamma do'st uchun umumiy)
const thins = new Map();
export async function loadHuman({ url = HUMAN_URL, tint = HOODIE, onProgress, thinCell = 0 } = {}) {
  const { root, byName } = await loadGLBScene(url, onProgress);
  root.traverse(o => {
    if (!o.isSkinnedMesh) return; if (thinCell && o.geometry.index && o.geometry.index.count > 9000) { const k = o.name + thinCell; if (!thins.has(k)) thins.set(k, thin(o.geometry, thinCell)); o.geometry = thins.get(k); }
    o.frustumCulled = false; const m = o.material; m.metalness = 0;
    if (m.name === 'kiyim' || o.name === 'kiyim') m.color.setHex(tint);
    if (o.name === 'belgi') { logo ||= new THREE.TextureLoader().load(logoSrc, t => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; t.needsUpdate = true; }); logo.flipY = false; m.map = logo; m.vertexColors = false; m.transparent = true; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.needsUpdate = true; }
  });
  return { root, byName };
}
