// Saralash stansiyasi simulyatsiyasi: lenta, buyumlar, robot qo'l, sensorlar, statistika
import * as THREE from 'three';
import { workbenchScene, label } from '../common/scene3d.js';
import { sfx } from '../common/audio.js';
import { makeStation, placeStation, setArm, HOME } from './model.js';
import { G, COLORS, COLOR_KEYS, BINS, SHAPES, SHAPE_KEYS, fk, binPos, jawGap, tcsPulse, BELT_REFL } from './geom.js';

const SLEW = { b: 330, s: 330, e: 360, g: 700 }; // servo tezligi, °/s

function itemMesh(shape, color, s, shade) {
  let geo;
  if (shape === 'kub') geo = new THREE.BoxGeometry(s, s, s);
  else if (shape === 'silindr') geo = new THREE.CylinderGeometry(s / 2, s / 2, s, 24);
  else if (shape === 'shar') geo = new THREE.SphereGeometry(s / 2, 20, 14);
  else if (shape === 'piramida') { geo = new THREE.ConeGeometry(s * 0.66, s, 4); geo.rotateY(Math.PI / 4); }
  else geo = new THREE.CylinderGeometry(s * 0.62, s * 0.62, s, 3);
  const c = new THREE.Color(COLORS[color].hex).multiplyScalar(shade);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.45 }));
  m.castShadow = m.receiveShadow = true;
  return m;
}

export function emptyStats() {
  const byColor = {}; COLOR_KEYS.forEach(k => byColor[k] = { bin: [0, 0, 0, 0], reject: 0, floor: 0, spawned: 0 });
  const matrix = {}; COLOR_KEYS.forEach(k => { matrix[k] = {}; SHAPE_KEYS.forEach(s => matrix[k][s] = 0); });
  return { byColor, matrix, correct: 0, wrong: 0, missed: 0, rejectOk: 0, floor: 0, t0: null, last: null, hits: 0 };
}

export class SortSim {
  constructor() {
    const { scene } = workbenchScene({ size: 0.5, color: 0x2f6d7d });
    this.scene = scene;
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.01, 20);
    this.camera.position.set(0.05, 0.5, 0.68);
    this.st = makeStation(); scene.add(this.st);
    placeStation(this.st, 'all');
    this.arm = { ...HOME }; this.target = { ...HOME };
    this.items = []; this.itemGroup = new THREE.Group(); scene.add(this.itemGroup);
    this.beltCmd = 0; this.beltV = 0; this.travel = 0; this.nextSpawn = 0.02;
    this.cfg = { colors: { qizil: true, yashil: true, kok: true, sariq: true, oq: true }, shapes: Object.fromEntries(SHAPE_KEYS.map(k => [k, true])), spacing: 0.16, auto: true, light: 1 };
    this.time = 0;
    this.stats = emptyStats();
    // IR nuri
    this.irBeam = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.002, G.BELT_W + 0.02), new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.5 }));
    this.irBeam.position.set(G.IR_X, G.BELT_Y + 0.012, G.BELT_Z); scene.add(this.irBeam);
    // quti yorliqlari
    this.binLabels = BINS.map((b, i) => { const p = binPos(i); return { pos: new THREE.Vector3(p.x, G.BIN_H + 0.03, p.z), sprite: null, text: '' }; });
    this.rejectLabel = { pos: new THREE.Vector3(G.REJECT_X, 0.1, G.BELT_Z), sprite: null, text: '' };
    this.updateLabels();
    setArm(this.st, this.arm.b, this.arm.s, this.arm.e, this.arm.g);
  }

  resetItems() { this.items.forEach(it => this.itemGroup.remove(it.mesh)); this.items = []; this.held = null; this.travel = 0; this.nextSpawn = 0.02; }
  resetStats() { this.stats = emptyStats(); this.updateLabels(); }

  spawn(x = G.BELT_X0 + 0.03, opts = {}) {
    const cols = COLOR_KEYS.filter(k => this.cfg.colors[k]); const shs = SHAPE_KEYS.filter(k => this.cfg.shapes[k]);
    if (!cols.length || !shs.length) return null;
    const color = opts.color || cols[Math.floor(Math.random() * cols.length)];
    const shape = opts.shape || shs[Math.floor(Math.random() * shs.length)];
    const s = 0.026 + Math.random() * 0.006, shade = 0.9 + Math.random() * 0.15;
    const mesh = itemMesh(shape, color, s, shade);
    const it = { mesh, color, shape, s, shade, state: 'belt', pos: new THREE.Vector3(x, G.BELT_Y + s / 2, G.BELT_Z + (Math.random() - 0.5) * 0.012), vel: new THREE.Vector3(), rotY: Math.random() * Math.PI };
    mesh.rotation.y = it.rotY;
    this.itemGroup.add(mesh); this.items.push(it);
    this.stats.byColor[color].spawned++;
    return it;
  }

  tip() { return fk(this.arm.b, this.arm.s, this.arm.e); }

  // ---- sensorlar ----
  irBlocked() { return this.items.some(it => it.state === 'belt' && Math.abs(it.pos.x - G.IR_X) < it.s / 2 && Math.abs(it.pos.z - G.BELT_Z) < 0.04); }
  colorItem() { return this.items.find(it => it.state === 'belt' && Math.abs(it.pos.x - G.PICK_X) < it.s / 2 - 0.002); }
  // filtr: 0 qizil, 1 yashil, 2 ko'k, 3 filtrsiz
  tcs(filter) {
    const it = this.colorItem();
    const refl = it ? COLORS[it.color].refl.map(v => Math.min(1, v * it.shade)) : BELT_REFL;
    const v = filter === 3 ? (refl[0] + refl[1] + refl[2]) / 3 * 1.4 : refl[filter];
    return tcsPulse(Math.min(1, v), this.cfg.light);
  }

  // ---- landing: buyum qayerga tushdi ----
  groundAt(x, z) {
    for (let i = 0; i < 4; i++) { const p = binPos(i); if (Math.abs(x - p.x) < G.BIN_HALF - 0.004 && Math.abs(z - p.z) < G.BIN_HALF - 0.004) return { kind: 'bin', i, y: 0.004 }; }
    if (Math.abs(x - G.REJECT_X) < 0.034 && Math.abs(z - G.BELT_Z) < 0.052) return { kind: 'reject', y: 0.004 };
    if (x > G.BELT_X0 && x < G.BELT_X1 && Math.abs(z - G.BELT_Z) < G.BELT_W / 2) return { kind: 'belt', y: G.BELT_Y };
    return { kind: 'floor', y: 0 };
  }

  land(it, gnd) {
    const S = this.stats; const bc = S.byColor[it.color];
    if (S.t0 == null) S.t0 = this.time;
    S.last = { color: it.color, shape: it.shape, kind: gnd.kind, i: gnd.i, t: this.time };
    if (gnd.kind === 'belt') { it.state = 'belt'; it.pos.y = G.BELT_Y + it.s / 2; sfx.place(); return; }
    if (gnd.kind === 'bin') {
      const n = this.items.filter(o => o.state === 'bin' && o.bin === gnd.i).length;
      it.state = 'bin'; it.bin = gnd.i;
      it.pos.y = gnd.y + it.s / 2 + Math.min(n, 6) * 0.006;
      bc.bin[gnd.i]++; S.matrix[it.color][it.shape]++;
      if (BINS[gnd.i].color === it.color) { S.correct++; sfx.tone(1200, 0.08, 'triangle', 0.18); sfx.tone(1600, 0.1, 'triangle', 0.15, 0.07); }
      else { S.wrong++; sfx.tone(300, 0.15, 'sawtooth', 0.12); }
      sfx.place();
      // eski buyumlarni tozalash (qutida ko'pi bilan 14 ta ko'rinadi)
      const inBin = this.items.filter(o => o.state === 'bin' && o.bin === gnd.i);
      if (inBin.length > 14) this.removeItem(inBin[0]);
    } else if (gnd.kind === 'reject') {
      it.state = 'reject'; it.pos.y = gnd.y + it.s / 2;
      bc.reject++;
      if (it.color === 'oq') S.rejectOk++; else S.missed++;
      sfx.place();
      const rj = this.items.filter(o => o.state === 'reject'); if (rj.length > 10) this.removeItem(rj[0]);
    } else {
      it.state = 'floor'; it.pos.y = it.s / 2;
      bc.floor++; S.floor++; sfx.bump();
      const fl = this.items.filter(o => o.state === 'floor'); if (fl.length > 8) this.removeItem(fl[0]);
    }
    this.updateLabels();
  }
  removeItem(it) { this.itemGroup.remove(it.mesh); it.mesh.geometry.dispose(); this.items.splice(this.items.indexOf(it), 1); }

  updateLabels() {
    const S = this.stats;
    this.binLabels.forEach((L, i) => {
      const n = COLOR_KEYS.reduce((a, k) => a + S.byColor[k].bin[i], 0);
      const ok = S.byColor[BINS[i].color].bin[i];
      const text = `${COLORS[BINS[i].color].name}: ${n}${n - ok ? ` (${n - ok} xato)` : ''}`;
      if (text === L.text) return;
      if (L.sprite) { this.scene.remove(L.sprite); L.sprite.material.map.dispose(); }
      L.sprite = label(text, { size: 0.016, bg: n - ok ? 'rgba(254,226,226,.95)' : 'rgba(255,255,255,.92)' }); L.sprite.position.copy(L.pos); this.scene.add(L.sprite); L.text = text;
    });
    const rn = COLOR_KEYS.reduce((a, k) => a + S.byColor[k].reject, 0);
    const R = this.rejectLabel, text = `Chiqindi: ${rn}`;
    if (text !== R.text) { if (R.sprite) this.scene.remove(R.sprite); R.sprite = label(text, { size: 0.014 }); R.sprite.position.copy(R.pos); this.scene.add(R.sprite); R.text = text; }
  }

  // ---- fizika qadami ----
  step(dt) {
    this.time += dt;
    // servo harakati
    for (const k of ['b', 's', 'e', 'g']) {
      const d = this.target[k] - this.arm[k];
      this.arm[k] += Math.max(-SLEW[k] * dt, Math.min(SLEW[k] * dt, d));
    }
    // konveyer (PWM < 64 da motor qo'zg'almaydi)
    const want = G.VBELT * Math.max(0, Math.min(1, (this.beltCmd - 0.25) / 0.75));
    this.beltV += (want - this.beltV) * Math.min(1, dt / 0.08);
    const ds = this.beltV * dt;
    this.travel += ds;
    if (this.cfg.auto && this.travel >= this.nextSpawn) {
      const near = this.items.some(it => it.state === 'belt' && it.pos.x < G.BELT_X0 + 0.08);
      if (!near && this.items.filter(it => it.state === 'belt').length < 8) this.spawn();
      this.nextSpawn = this.travel + this.cfg.spacing * (0.85 + Math.random() * 0.4);
    }
    const tip = this.tip();
    // qisqich: ushlash / qo'yib yuborish
    if (this.held) {
      if (this.arm.g > 72) { const it = this.held; it.state = 'fall'; it.vel.set(0, 0, 0); this.held = null; }
    } else if (this.arm.g < 68 && !this.graspTried) {
      this.graspTried = true;
      const it = this.items.find(o => (o.state === 'belt' || o.state === 'floor' || o.state === 'reject') && Math.hypot(o.pos.x - tip.x, o.pos.z - tip.z) < 0.024 && Math.abs(o.pos.y - tip.y) < 0.026);
      if (it) { it.state = 'held'; this.held = it; it.offY = it.pos.y - tip.y; sfx.snap(); }
    }
    if (this.arm.g > 75) this.graspTried = false;
    // qo'l lentaga/stolga urilishi
    const overBelt = tip.x > G.BELT_X0 && tip.x < G.BELT_X1 && Math.abs(tip.z - G.BELT_Z) < G.BELT_W / 2 + 0.01;
    const lowLim = overBelt ? G.BELT_Y + 0.006 : 0.008;
    const hitNow = tip.y < lowLim;
    if (hitNow && !this.hitting) { this.stats.hits++; sfx.bump(); this.onHit && this.onHit(); }
    this.hitting = hitNow;
    // buyumlar
    for (const it of [...this.items]) {
      if (it.state === 'belt') {
        it.pos.x += ds;
        if (it.pos.x > G.BELT_X1 + 0.004) { it.state = 'fall'; it.vel.set(Math.max(this.beltV, 0.12), 0.05, 0); }
      } else if (it.state === 'held') {
        it.pos.set(tip.x, Math.max(tip.y + Math.min(0, it.offY), tip.y - 0.004), tip.z);
      } else if (it.state === 'fall') {
        it.vel.y -= 9.81 * dt; it.pos.addScaledVector(it.vel, dt);
        const gnd = this.groundAt(it.pos.x, it.pos.z);
        if (gnd.kind === 'reject' && it.pos.y < 0.07 && it.pos.y > 0.06) { /* qutining chetidan o'tish */ }
        if (it.pos.y - it.s / 2 <= gnd.y) { it.vel.set(0, 0, 0); this.land(it, gnd); }
      }
    }
  }

  update(dt) {
    const n = Math.max(1, Math.ceil(dt / 0.004));
    for (let i = 0; i < n; i++) { this.preStep && this.preStep(dt / n); this.step(dt / n); }
    this.render(dt);
  }

  render(dt) {
    const u = this.st.userData;
    setArm(this.st, this.arm.b, this.arm.s, this.arm.e, this.held ? Math.max(this.arm.g, (this.held.s - 0.012) / 0.06 * 180) : this.arm.g);
    u.beltTex.offset.x -= this.beltV * dt / 0.06;
    u.rollers.forEach(r => r.rotation.z -= this.beltV * dt / 0.012);
    for (const it of this.items) it.mesh.position.copy(it.pos);
    this.irBeam.material.color.set(this.irBlocked() ? 0x22ff44 : 0xff2020);
    this.irBeam.material.opacity = this.irBlocked() ? 0.8 : 0.45;
  }

  setLcd(lines, bl) { this.st.userData.lcd.draw(lines, bl); }
}
