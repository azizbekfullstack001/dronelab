// Oddiy GLB (glTF 2.0 ikkilik) yuklovchi: mesh, indekslar, PBR material, ichki PNG teksturalar
// va skelet (skin: JOINTS_0/WEIGHTS_0 + suyaklar). Tashqi kutubxonasiz ishlaydi (internet kerak emas).
import * as THREE from 'three';

const COMP = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const GET = { 5120: 'Int8', 5121: 'Uint8', 5122: 'Int16', 5123: 'Uint16', 5125: 'Uint32', 5126: 'Float32' };
const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const ATTR = { POSITION: 'position', NORMAL: 'normal', TEXCOORD_0: 'uv', COLOR_0: 'color', JOINTS_0: 'skinIndex', WEIGHTS_0: 'skinWeight' };

async function download(url, onProgress) {
  const res = await fetch(url); if (!res.ok) throw Object.assign(new Error(url + ': ' + res.status), { final: res.status < 500 });
  const total = +res.headers.get('content-length') || 0;
  if (!res.body) return res.arrayBuffer();
  const rd = res.body.getReader(), parts = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; globalThis.loadGuard?.beat(); if (onProgress && total) onProgress(Math.min(1, got / total)); }
  const buf = new Uint8Array(got); let o = 0; for (const p of parts) { buf.set(p, o); o += p.length; } return buf.buffer;
}
// og'ir modellarning yengil nusxasi (tools/slim-glb.html + gzip): 11.7 MB o'rniga 3.4 MB. Brauzer yoki server buni eplay olmasa, asl fayl olinadi
const GZ = new Set(['models/komputer_desktop.glb', 'models/talaba.glb']);
async function packed(url, onProgress) {
  if (!GZ.has(url.replace(/^\//, '')) || typeof DecompressionStream === 'undefined') return null;
  try {
    let buf = await download(url + '.gz', onProgress); const h = new Uint8Array(buf, 0, 2);
    if (h[0] === 0x1f && h[1] === 0x8b) buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    return new DataView(buf).getUint32(0, true) === 0x46546c67 ? buf : null;
  } catch { return null; }
}
const again = new Map();        // talaba modeli bir necha marta kerak bo'ladi (do'stlar): fayl bir marta yuklanib, ochiladi
async function readGLB(url, onProgress) {
  if (/talaba/.test(url) && GZ.has(url.replace(/^\//, '')) && !again.has(url)) { const p = packed(url, onProgress); again.set(url, p); p.then(b => b || again.delete(url)); }
  let buf = again.has(url) ? await again.get(url) : await packed(url, onProgress);
  // qisqa uzilishda o'zi yana ikki marta urinadi
  for (let i = 0; !buf; i++) { try { buf = await download(url, onProgress); break; } catch (e) { if (e.final || i === 2) throw e; await new Promise(r => setTimeout(r, 800 + i * 1400)); } }
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('GLB emas');
  let off = 12, json = null, bin = null;
  while (off < buf.byteLength) {
    const len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true);
    if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, off + 8, len)));
    else if (type === 0x004e4942) bin = new Uint8Array(buf, off + 8, len);
    off += 8 + len;
  }
  const view = i => { const bv = json.bufferViews[i]; return bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength); };
  const accessor = i => {
    const a = json.accessors[i], bv = json.bufferViews[a.bufferView], T = COMP[a.componentType], n = SIZE[a.type];
    const bytes = view(a.bufferView), start = bytes.byteOffset + (a.byteOffset || 0);
    if (bv.byteStride && bv.byteStride !== n * T.BYTES_PER_ELEMENT) {
      const out = new T(a.count * n), src = new DataView(bytes.buffer), g = 'get' + GET[a.componentType];
      for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) out[k * n + c] = src[g](start + k * bv.byteStride + c * T.BYTES_PER_ELEMENT, true);
      return { arr: out, n, norm: !!a.normalized };
    }
    return { arr: new T(bytes.buffer.slice(start, start + a.count * n * T.BYTES_PER_ELEMENT)), n, norm: !!a.normalized };
  };
  // rasmlar navbat bilan emas, hammasi birga ochiladi
  const bmps = (json.images || []).map(im => { const p = createImageBitmap(new Blob([view(im.bufferView)], { type: im.mimeType || 'image/png' }), { imageOrientation: 'none' }); p.catch(() => {}); return p; });
  const texCache = {};
  const texture = async (i, srgb) => {
    const key = i + (srgb ? 's' : 'l'); if (texCache[key]) return texCache[key];
    const bmp = await bmps[json.textures[i].source];
    const tex = new THREE.Texture(bmp); tex.flipY = false; tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8; tex.needsUpdate = true;
    return (texCache[key] = tex);
  };
  const material = async i => {
    const m = (json.materials || [])[i] || {}, p = m.pbrMetallicRoughness || {};
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: p.metallicFactor ?? 1, roughness: p.roughnessFactor ?? 1, side: m.doubleSided ? THREE.DoubleSide : THREE.FrontSide });
    if (p.baseColorFactor) mat.color.setRGB(...p.baseColorFactor.slice(0, 3));
    // sahnada atrof-muhit xaritasi yo'q: to'liq metall sirtlar qora ko'rinmasligi uchun cheklanadi
    mat.metalness = Math.min(mat.metalness, 0.35);
    if (p.baseColorTexture) mat.map = await texture(p.baseColorTexture.index, true);
    if (p.metallicRoughnessTexture) { const t = await texture(p.metallicRoughnessTexture.index, false); mat.metalnessMap = t; mat.roughnessMap = t; }
    if (m.normalTexture) mat.normalMap = await texture(m.normalTexture.index, false);
    if (m.emissiveTexture) { mat.emissiveMap = await texture(m.emissiveTexture.index, true); mat.emissive.setRGB(...(m.emissiveFactor || [1, 1, 1])); }
    // eski KHR_materials_pbrSpecularGlossiness: diffuse rang/tekstura va yaltiroqlik → standart materialga
    const sg = m.extensions && m.extensions.KHR_materials_pbrSpecularGlossiness;
    if (sg) {
      if (sg.diffuseFactor) mat.color.setRGB(...sg.diffuseFactor.slice(0, 3));
      if (sg.diffuseTexture) mat.map = await texture(sg.diffuseTexture.index, true);
      mat.metalness = 0.15; mat.roughness = 1 - 0.6 * (sg.glossinessFactor ?? 1);
    }
    return mat;
  };
  const geometry = prim => {
    const g = new THREE.BufferGeometry(), A = prim.attributes;
    for (const [k, name] of Object.entries(ATTR)) if (A[k] != null) { const { arr, n, norm } = accessor(A[k]); g.setAttribute(name, new THREE.BufferAttribute(arr, n, norm)); }
    if (prim.indices != null) g.setIndex(new THREE.BufferAttribute(accessor(prim.indices).arr, 1));
    return g;
  };
  const trs = (o, node) => {
    if (node.matrix) new THREE.Matrix4().fromArray(node.matrix).decompose(o.position, o.quaternion, o.scale);
    if (node.translation) o.position.fromArray(node.translation);
    if (node.rotation) o.quaternion.fromArray(node.rotation);
    if (node.scale) o.scale.fromArray(node.scale);
  };
  return { json, accessor, material, geometry, trs };
}

// statik modellar uchun: tekis mesh ro'yxati
export async function loadGLB(url, onProgress) {
  const { json, material, geometry, trs } = await readGLB(url, onProgress);
  const meshes = [];
  for (const node of json.nodes) {
    if (node.mesh == null) continue;
    for (const prim of json.meshes[node.mesh].primitives) { const mesh = new THREE.Mesh(geometry(prim), await material(prim.material ?? 0)); trs(mesh, node); meshes.push(mesh); }
  }
  return meshes;
}

// to'liq sahna: tugunlar ierarxiyasi, suyaklar (Bone) va skinli meshlar (SkinnedMesh)
export async function loadGLBScene(url, onProgress) {
  const { json, accessor, material, geometry, trs } = await readGLB(url, onProgress);
  const jointSet = new Set((json.skins || []).flatMap(s => s.joints));
  const objs = json.nodes.map((n, i) => { const o = jointSet.has(i) ? new THREE.Bone() : new THREE.Group(); o.name = n.name || ''; trs(o, n); return o; });
  const skinned = [];
  for (let i = 0; i < json.nodes.length; i++) {
    const n = json.nodes[i];
    (n.children || []).forEach(c => objs[i].add(objs[c]));
    if (n.mesh == null) continue;
    for (const prim of json.meshes[n.mesh].primitives) {
      const g = geometry(prim), mat = await material(prim.material ?? 0); if (g.attributes.color) mat.vertexColors = true;
      const m = n.skin != null ? new THREE.SkinnedMesh(g, mat) : new THREE.Mesh(g, mat);
      m.name = n.name || ''; objs[i].add(m); if (n.skin != null) skinned.push([m, n.skin]);
    }
  }
  const root = new THREE.Group();
  for (const r of (json.scenes || [{ nodes: [0] }])[json.scene || 0].nodes) root.add(objs[r]);
  root.updateMatrixWorld(true);
  for (const [m, si] of skinned) {
    const s = json.skins[si], bones = s.joints.map(j => objs[j]), ibm = [];
    if (s.inverseBindMatrices != null) { const { arr } = accessor(s.inverseBindMatrices); for (let k = 0; k < bones.length; k++) ibm.push(new THREE.Matrix4().fromArray(arr, k * 16)); }
    m.bind(new THREE.Skeleton(bones, ibm.length ? ibm : undefined), m.matrixWorld);
  }
  const byName = {}; root.traverse(o => { if (o.name) byName[o.name] = o; });
  // animatsiyalar (ixtiyoriy): tugun uuid'lari bo'yicha AnimationClip
  const PATH = { translation: 'position', rotation: 'quaternion', scale: 'scale' };
  const clips = (json.animations || []).map((an, ai) => {
    const tracks = [];
    for (const ch of an.channels) {
      const path = PATH[ch.target.path], node = objs[ch.target.node]; if (!path || !node) continue;
      const smp = an.samplers[ch.sampler], times = accessor(smp.input).arr;
      let vals = accessor(smp.output).arr; const n = path === 'quaternion' ? 4 : 3;
      if (!(vals instanceof Float32Array)) vals = Float32Array.from(vals, v => v / 32767);
      if (smp.interpolation === 'CUBICSPLINE') { const o = new Float32Array(times.length * n); for (let k = 0; k < times.length; k++) for (let c = 0; c < n; c++) o[k * n + c] = vals[k * n * 3 + n + c]; vals = o; }
      const T = path === 'quaternion' ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack;
      const tr = new T(node.uuid + '.' + path, Array.from(times), Array.from(vals));
      if (smp.interpolation === 'STEP') tr.setInterpolation(THREE.InterpolateDiscrete);
      tracks.push(tr);
    }
    return new THREE.AnimationClip(an.name || 'anim' + ai, -1, tracks);
  });
  return { root, byName, clips };
}
