// "Human3D" — Mixamo skeletli haqiqiy inson modeli (models/human3D.glb, Mike Alger, CC-BY 4.0).
// Suyak nomlari 'mixamorig_Hips_01' ko'rinishida; AvatarStudent esa 'Hips' kabi nomlarni kutadi — shu yerda moslashtiramiz.
import * as THREE from 'three';
import { loadGLBScene } from '../vrlab/glb.js';

export const HUMAN_URL = 'models/human3D.glb';
export async function loadHuman(url = HUMAN_URL) {
  const { root } = await loadGLBScene(url);
  const byName = {};
  root.traverse(o => { if (!o.isBone) return; const m = /^mixamorig[_:](.+?)_(\d+)$/.exec(o.name); if (m && !byName[m[1]]) byName[m[1]] = o; });
  // Sketchfab eksporti: skinli meshlar masshtablangan tugun ichida. glTF qoidasiga ko'ra skinli mesh tugunining o'z matritsasi
  // inobatga olinmaydi — meshlarni ildizga (birlik matritsa) ko'chirib, shunday bog'laymiz.
  const meshes = []; root.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
  root.updateMatrixWorld(true);
  for (const m of meshes) {
    m.removeFromParent(); root.add(m); m.position.set(0, 0, 0); m.quaternion.set(0, 0, 0, 1); m.scale.set(1, 1, 1);
    m.updateMatrixWorld(true); m.bind(m.skeleton, new THREE.Matrix4());
    m.frustumCulled = false; m.castShadow = true;
  }
  return { root, byName };
}
