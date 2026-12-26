// Uch qavat xonalaridagi (2-qavatda — kafedradagi) kompyuterlar (tarmoq dvigateliga ulangan) va devorga osilgan tarmoq shkaflari.
// Kompyuterlar dastlab hech narsaga ulanmagan va IP manzilsiz — talaba o'zi switch o'rnatib, kabel tortib, sozlaydi.
import * as THREE from 'three';
import { hqCanvas, HQ, ANISO } from './quality.js';
import { makePCBatch, PC_LOCAL } from './pcmodel.js';
import { FH } from './building.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// [nom, qavat, x, z, ry, xona yorlig'i]
export const FLOOR_PCS = [
  ...[['PC11', -3.4, -2.9], ['PC12', -3.4, -0.1], ['PC13', -3.4, 2.7], ['PC14', -6.6, -2.9], ['PC15', -6.6, -0.1], ['PC16', -6.6, 2.7]].map(([n, x, z]) => [n, -1, x, z, 0, '114 — Dasturlash xonasi']),
  ...[['B1', 7.6, -2.6], ['B2', 7.6, 0.2], ['B3', 5.6, -2.6]].map(([n, x, z]) => [n, -1, x, z, Math.PI, '115 — Raqamli texnologiyalar kafedrasi']),
  ...[['N1', 2.25, -1.5], ['N2', 2.25, 1.5]].map(([n, x, z]) => [n, 0, x, z, Math.PI, '216 — Kompyuter tarmoqlari kafedrasi']),
  ...[['PC31', -3.4, -2.9], ['PC32', -3.4, -0.1], ['PC33', -3.4, 2.7], ['PC34', -6.6, -2.9], ['PC35', -6.6, -0.1], ['PC36', -6.6, 2.7]].map(([n, x, z]) => [n, 1, x, z, 0, '314 — Informatika xonasi']),
  ...[['K1', 7.6, -2.6], ['K2', 7.6, 0.2], ['K3', 5.6, -2.6]].map(([n, x, z]) => [n, 1, x, z, Math.PI, '315 — Axborot texnologiyalari kafedrasi'])
];
// devor shkaflari (12U): sotib olingan switch/router shu yerga o'rnatiladi
export const CABINETS = [
  { id: 'cab114', level: -1, pos: V(-0.1, -FH, -2.0), ry: -Math.PI / 2, label: '114-xona devor shkafi (12U)', room: '114' },
  { id: 'cab115', level: -1, pos: V(0.1, -FH, -1.2), ry: Math.PI / 2, label: '115-xona devor shkafi (12U)', room: '115' },
  { id: 'cab314', level: 1, pos: V(-0.1, FH, -2.0), ry: -Math.PI / 2, label: '314-xona devor shkafi (12U)', room: '314' },
  { id: 'cab315', level: 1, pos: V(0.1, FH, -1.2), ry: Math.PI / 2, label: '315-xona devor shkafi (12U)', room: '315' }
];

export function buildFloorPCs(bld, world, net) {
  const items = [];
  for (const L of [-1, 0, 1]) {
    const list = FLOOR_PCS.filter(p => p[1] === L), parent = bld.levels[L];
    const screens = list.map(() => {
      const { c: real, g } = hqCanvas(1024, 576, HQ > 1 ? 1 : 0.5);
      // telefonda ekran tasviri yarim o'lchamda (xotira tejaladi), chizish esa 1024×576 hisobida
      const proxy = { width: 1024, height: 576, getContext: () => g };
      const tex = new THREE.CanvasTexture(real); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = ANISO; return { canvas: proxy, tex };
    });
    const groups = makePCBatch(parent, list.map(([, , x, z, ry], i) => ({ x, y: L * FH, z, ry, tex: screens[i].tex })));
    list.forEach(([name, , x, z, ry, room], i) => {
      const dev = net.byName(name); if (!dev) return; const g = groups[i], toW = v => g.localToWorld(v.clone()), y = L * FH;
      const B = PC_LOCAL.box, c = Math.cos(ry), s = Math.sin(ry), corners = [[B.x0, B.z0], [B.x1, B.z0], [B.x0, B.z1], [B.x1, B.z1]].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]);
      world.colliders.push({ x0: Math.min(...corners.map(p => p[0])), x1: Math.max(...corners.map(p => p[0])), z0: Math.min(...corners.map(p => p[1])), z1: Math.max(...corners.map(p => p[1])), y0: y - 1, y1: y + 2.6 });
      const cp = toW(V(0.62, 0, PC_LOCAL.screen.z)), chair = world.anchors.chair(cp.x, cp.z, ry - Math.PI / 2); chair.position.y = y; parent.attach(chair);
      items.push({
        id: name, kind: 'pc', dev, group: g, chair, chairHome: chair.position.clone(), screen: screens[i], level: L, room,
        label: `${name} · ${room}`, stand: toW(V(0.62, 0, PC_LOCAL.screen.z)).setY(y), face: ry + Math.PI / 2 + Math.PI,
        center: toW(V(0, 0.95, 0.1)), screenW: toW(PC_LOCAL.screen.clone()), screenN: V(1, 0, 0).applyAxisAngle(V(0, 1, 0), ry),
        keyboard: toW(PC_LOCAL.keyboard.clone()),
        portWorld: n => toW((n === 'RS 232' ? PC_LOCAL.rs232 : PC_LOCAL.nic).clone()), ports: () => [dev.ifaces.get('FastEthernet0'), dev.rs232].filter(Boolean)
      });
    });
  }
  return items;
}
