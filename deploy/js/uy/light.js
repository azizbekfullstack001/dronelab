// Xona yorug'ligi: har xonaning o'z chirog'i va kunduzgi yorug'ligi bor, devordan qo'shni xonaga o'tmaydi. Oddiy nuqtali chiroqlar o'rniga
// bitta kichik shader qo'shimchasi: bo'lak qaysi xonada ekanini o'zi topadi. Shuning uchun o'nta xona ham bitta xonadek arzon chiziladi.
import * as THREE from 'three';
import { ROOMS, FH } from './data.js';
const NR = ROOMS.length, V4 = () => new THREE.Vector4(), V3 = () => new THREE.Vector3(), V2 = () => new THREE.Vector2(), arr = f => Array.from({ length: NR }, f);
export const RL = { uRB: { value: arr(V4) }, uRY: { value: arr(V2) }, uRP: { value: arr(V3) }, uRC: { value: arr(V3) }, uRA: { value: arr(V3) }, uRG: { value: arr(V3) } };
ROOMS.forEach((r, i) => { RL.uRB.value[i].set(...r.r); RL.uRY.value[i].set(r.L * FH - 0.05, r.L * FH + FH - 0.02); RL.uRP.value[i].set((r.r[0] + r.r[1]) / 2, r.L * FH + 2.72, (r.r[2] + r.r[3]) / 2); });
const HEAD = `uniform vec4 uRB[${NR}]; uniform vec2 uRY[${NR}]; uniform vec3 uRP[${NR}]; uniform vec3 uRC[${NR}]; uniform vec3 uRA[${NR}]; uniform vec3 uRG[${NR}];\n`;
const BODY = `{
  vec3 wp = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz, wn = normalize((vec4(normal, 0.0) * viewMatrix).xyz), q = wp + wn * 0.05;
  for (int i = 0; i < ${NR}; i++) { vec4 b = uRB[i]; if (q.x > b.x && q.x < b.y && q.z > b.z && q.z < b.w && q.y > uRY[i].x && q.y < uRY[i].y) {
    vec3 l = uRP[i] - wp; float d = length(l), nl = max(dot(wn, l / max(d, 0.01)), 0.0);
    irradiance = uRA[i] * (0.78 + 0.22 * wn.y) + uRC[i] * (nl * 0.85 + 0.24) / (1.0 + d * d * 0.13) + uRG[i] * (0.55 + 0.45 * max(dot(wn, normalize(vec3(uRP[i].x, uRY[i].x + 1.2, b.z + 0.3) - wp)), 0.0));
    #if defined( USE_ENVMAP ) && defined( STANDARD )
      float dim = clamp(dot(irradiance, vec3(0.2)), 0.05, 1.0); iblIrradiance *= dim; radiance *= dim;
    #endif
    break; } }
}
#include <lights_fragment_end>`;
const hook = function (s) { Object.assign(s.uniforms, RL); s.fragmentShader = HEAD + s.fragmentShader.replace('#include <lights_fragment_end>', BODY); };
THREE.MeshStandardMaterial.prototype.onBeforeCompile = hook;
const WARM = [new THREE.Color(1, 0.72, 0.42), new THREE.Color(1, 0.88, 0.7), new THREE.Color(0.93, 0.97, 1)], tmp = new THREE.Color();
// i-xona: chiroq { on, lvl, warm }, kun yorug'ligi (0–1), rangli yorug'lik
export function setRoom(i, lamp, day, glow, dt) {
  const k = Math.min(1, dt * 7), C = RL.uRC.value[i], A = RL.uRA.value[i], G = RL.uRG.value[i], w = WARM[lamp ? lamp.warm ?? 1 : 1], p = lamp && lamp.on ? 5.2 * (0.1 + 0.9 * (lamp.lvl ?? 100) / 100) : 0; C.lerp({ x: w.r * p, y: w.g * p, z: w.b * p }, k);
  A.lerp({ x: 0.05 + 2.25 * day, y: 0.065 + 2.3 * day, z: 0.11 + 2.45 * day }, k); if (glow) { tmp.set(glow[0]); G.lerp({ x: tmp.r * glow[1], y: tmp.g * glow[1], z: tmp.b * glow[1] }, k); } else G.lerp({ x: 0, y: 0, z: 0 }, k);
}
