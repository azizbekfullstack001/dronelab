// Ish buyurtmalari (xonadon, ofis, bino) va do'kon katalogi.
export const CAT = ['enc', 'prot', 'cable', 'fit', 'acc'];
export const CATALOG = [
  { id: 'enc6', cat: 'enc', price: 55, max: 1 }, { id: 'enc8', cat: 'enc', price: 70, max: 1 }, { id: 'enc12', cat: 'enc', price: 105, max: 1 }, { id: 'enc18', cat: 'enc', price: 150, max: 1 },
  { id: 'rcd25', cat: 'prot', price: 190 }, { id: 'rcd40', cat: 'prot', price: 210 }, { id: 'rcd63', cat: 'prot', price: 280 },
  { id: 'mcb6', cat: 'prot', price: 38 }, { id: 'mcb10', cat: 'prot', price: 40 }, { id: 'mcb16', cat: 'prot', price: 42 }, { id: 'mcb20', cat: 'prot', price: 50 }, { id: 'mcb32', cat: 'prot', price: 65 },
  { id: 'cable1_5', cat: 'cable', price: 520 }, { id: 'cable2_5', cat: 'cable', price: 840 }, { id: 'cable4', cat: 'cable', price: 1300 }, { id: 'cable6', cat: 'cable', price: 1900 },
  { id: 'conduit', cat: 'cable', price: 90 },
  { id: 'box', cat: 'fit', price: 6 }, { id: 'socket', cat: 'fit', price: 22 }, { id: 'switch', cat: 'fit', price: 20 }, { id: 'lamp', cat: 'fit', price: 70 },
  { id: 'comb', cat: 'acc', price: 28 }, { id: 'bars', cat: 'acc', price: 35 }
];
export const ITEM = Object.fromEntries(CATALOG.map(c => [c.id, c]));
export const cableSec = (id) => +id.slice(5).replace('_', '.');
export const MCB_SEC = { 6: 1.5, 10: 1.5, 16: 2.5, 20: 4, 32: 6 };   // avtomat toki -> eng kichik mos kabel kesimi
export const CONDUIT_COIL = 25, CABLE_COIL = 100;

// Barcha uchun umumiy: ofis/bino/xonadon. Devor koordinatalari: u (chapdan o'ngga, xona ichidan qaraganda), v (balandlik)
export const JOBS = [
  {
    id: 'flat', W: 4.2, D: 3.4, H: 2.7, rcd: 40, level: 1,
    panel: { wall: 'N', u: 0.95, v: 1.5 },
    window: { wall: 'S', u: 1.5, v: 0.95, w: 1.2, h: 1.1 },
    bench: { x: 0.45, z: 1.7, rot: Math.PI / 2 }, ladder: { x: 0.2, z: 0.45, rot: Math.PI / 2 },
    circuits: [
      { id: 'c1', key: 'light', rating: 10, sec: 1.5, points: [{ id: 'S1', type: 'switch', wall: 'N', u: 1.9, v: 1.1 }, { id: 'L1', type: 'lamp', wall: 'E', u: 1.7, v: 2.0 }] },
      { id: 'c2', key: 'sock', rating: 16, sec: 2.5, points: [{ id: 'K1', type: 'socket', wall: 'N', u: 3.1, v: 0.35 }, { id: 'K2', type: 'socket', wall: 'E', u: 0.8, v: 0.35 }, { id: 'K3', type: 'socket', wall: 'E', u: 2.6, v: 0.35 }] }
    ]
  },
  {
    id: 'office', W: 6.0, D: 4.2, H: 2.8, rcd: 40, level: 2,
    panel: { wall: 'N', u: 0.9, v: 1.5 },
    window: { wall: 'S', u: 3.3, v: 0.95, w: 1.5, h: 1.2 },
    bench: { x: 0.45, z: 2.3, rot: Math.PI / 2 }, ladder: { x: 0.2, z: 0.45, rot: Math.PI / 2 },
    circuits: [
      { id: 'c1', key: 'light', rating: 10, sec: 1.5, points: [{ id: 'S1', type: 'switch', wall: 'N', u: 2.0, v: 1.1 }, { id: 'L1', type: 'lamp', wall: 'E', u: 1.2, v: 2.05 }, { id: 'L2', type: 'lamp', wall: 'E', u: 3.0, v: 2.05 }] },
      { id: 'c2', key: 'desk1', rating: 16, sec: 2.5, points: [{ id: 'K1', type: 'socket', wall: 'N', u: 3.6, v: 1.1 }, { id: 'K2', type: 'socket', wall: 'N', u: 4.8, v: 1.1 }, { id: 'K3', type: 'socket', wall: 'E', u: 2.1, v: 0.35 }] },
      { id: 'c3', key: 'desk2', rating: 16, sec: 2.5, points: [{ id: 'K4', type: 'socket', wall: 'S', u: 0.9, v: 1.1 }, { id: 'K5', type: 'socket', wall: 'S', u: 2.3, v: 1.1 }] },
      { id: 'c4', key: 'ac', rating: 20, sec: 4, points: [{ id: 'K6', type: 'socket', wall: 'E', u: 3.7, v: 2.15 }] }
    ]
  },
  {
    id: 'building', W: 5.2, D: 3.2, H: 2.8, rcd: 63, level: 3,
    panel: { wall: 'N', u: 0.9, v: 1.5 },
    window: { wall: 'S', u: 3.2, v: 1.0, w: 1.0, h: 0.9 },
    bench: { x: 0.45, z: 1.6, rot: Math.PI / 2 }, ladder: { x: 0.2, z: 0.45, rot: Math.PI / 2 },
    circuits: [
      { id: 'c1', key: 'emerg', rating: 10, sec: 1.5, points: [{ id: 'S1', type: 'switch', wall: 'N', u: 2.1, v: 1.1 }, { id: 'L1', type: 'lamp', wall: 'E', u: 0.9, v: 2.1 }, { id: 'L2', type: 'lamp', wall: 'E', u: 2.3, v: 2.1 }] },
      { id: 'c2', key: 'service', rating: 16, sec: 2.5, points: [{ id: 'K1', type: 'socket', wall: 'N', u: 3.5, v: 1.1 }, { id: 'K2', type: 'socket', wall: 'E', u: 1.6, v: 0.35 }] },
      { id: 'c3', key: 'pump', rating: 20, sec: 4, points: [{ id: 'K3', type: 'socket', wall: 'S', u: 0.8, v: 0.5 }] },
      { id: 'c4', key: 'vent', rating: 6, sec: 1.5, points: [{ id: 'K4', type: 'socket', wall: 'S', u: 2.0, v: 2.1 }] },
      { id: 'c5', key: 'heat', rating: 32, sec: 6, points: [{ id: 'K5', type: 'socket', wall: 'N', u: 4.6, v: 0.5 }] }
    ]
  }
];
