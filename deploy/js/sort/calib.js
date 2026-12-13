// Saralash laboratoriyasi: 5-bosqich — robot qo'lni kalibrlash (servo burchaklarini topish)
import * as THREE from 'three';
import { orbit } from '../common/scene3d.js';
import { el, toast, $ } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { SortSim } from './sim.js';
import { G, BINS, COLORS, DEFAULT_CALIB, fk, ik, binPos } from './geom.js';

export const loadCalib = state => { const c = state.calib; return c ? { ...DEFAULT_CALIB, ...c, pick: { ...DEFAULT_CALIB.pick, ...c.pick }, carry: { ...DEFAULT_CALIB.carry, ...c.carry }, bins: c.bins || DEFAULT_CALIB.bins } : JSON.parse(JSON.stringify(DEFAULT_CALIB)); };

export class CalibMode {
  constructor(ctx) { this.ctx = ctx; this.inited = false; }
  init() {
    this.sim = new SortSim();
    this.sim.cfg.auto = false;
    this.scene = this.sim.scene; this.camera = this.sim.camera;
    this.camera.position.set(-0.15, 0.45, 0.55);
    const mk = (r, c, o = 0.35) => new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false }));
    this.tipDot = mk(0.005, 0xff3355, 0.9); this.scene.add(this.tipDot);
    this.pickMark = mk(0.016, 0x22c55e); this.pickMark.position.set(G.PICK_X, G.BELT_Y + 0.015, G.BELT_Z); this.scene.add(this.pickMark);
    this.binMarks = BINS.map((b, i) => { const p = binPos(i); const m = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.002, 8, 32), new THREE.MeshBasicMaterial({ color: COLORS[b.color].hex })); m.rotation.x = Math.PI / 2; m.position.set(p.x, 0.17, p.z); this.scene.add(m); return m; });
    // tip → yerga proyeksiya chizig'i
    this.drop = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineDashedMaterial({ color: 0xff3355, dashSize: 0.006, gapSize: 0.004 }));
    this.scene.add(this.drop);
    this.queue = [];
    this.inited = true;
  }
  get calib() { return loadCalib(this.ctx.state); }
  saveCalib(c) { this.ctx.state.calib = c; this.renderPanel(); }

  slider(k, name, min, max) {
    const v = Math.round(this.sim.target[k]);
    const val = el('b', {}, `${v}°`);
    const inp = el('input', { type: 'range', min, max, step: 1, value: v });
    inp.oninput = () => { this.queue = []; this.sim.target[k] = +inp.value; val.textContent = inp.value + '°'; if (!this.sndT || performance.now() - this.sndT > 180) { sfx.servo(0.15); this.sndT = performance.now(); } };
    this.sliders[k] = { inp, val };
    return el('label', { class: 'field' }, el('span', {}, name, val), inp);
  }

  renderPanel() {
    const L = this.left; L.innerHTML = '';
    const c = this.calib;
    this.sliders = {};
    this.readout = el('div', { class: 'formula', style: 'font-size:12px' });
    const t = this.sim.target;
    const poseBtn = (txt, fn) => el('button', { class: 'btn ghost sm', style: 'width:100%;text-align:left;margin-top:4px', onclick: fn }, txt);
    L.append(
      el('div', { class: 'step-head' }, el('span', { class: 'num' }, '5 / 7'), el('h3', { style: 'margin:0' }, "🎯 Kalibrlash")),
      el('p', {}, "Haqiqiy robotda servolar har xil o'rnatiladi, shuning uchun qo'l qaysi burchakda qayerga yetishini sinab topamiz. Slayderlar bilan qisqichni yashil sharga (olish nuqtasi) olib boring va saqlang."),
      this.slider('b', 'Asos (aylanish)', 0, 180),
      this.slider('s', 'Yelka', 10, 170),
      this.slider('e', 'Tirsak', 30, 180),
      this.slider('g', 'Qisqich (ochiq ↔ yopiq)', 20, 150),
      this.readout,
      el('h4', { style: 'margin-top:12px' }, '📌 Holatlarni saqlash'),
      poseBtn(`🟢 Olish nuqtasi: ${c.pick.b}° / ${c.pick.s}° / ${c.pick.e}°  ← saqlash`, () => { this.saveCalib({ ...c, pick: { b: Math.round(t.b), s: Math.round(t.s), e: Math.round(t.e) } }); sfx.snap(); toast('Olish nuqtasi saqlandi', 'ok'); }),
      poseBtn(`⬆ Tashish holati: yelka ${c.carry.s}° / tirsak ${c.carry.e}°  ← saqlash`, () => { this.saveCalib({ ...c, carry: { s: Math.round(t.s), e: Math.round(t.e) } }); sfx.snap(); toast('Tashish holati saqlandi', 'ok'); }),
      ...BINS.map((b, i) => poseBtn(`■ ${COLORS[b.color].name} quti: asos ${c.bins[i]}°  ← saqlash`, () => { const bins = [...c.bins]; bins[i] = Math.round(t.b); this.saveCalib({ ...c, bins }); sfx.snap(); })),
      poseBtn(`✋ Qisqich: ochiq ${c.open}° / yopiq ${c.close}°  ← joriyni «yopiq» deb saqlash`, () => { this.saveCalib({ ...c, close: Math.round(t.g) }); sfx.snap(); }),
      el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:10px' },
        el('button', { class: 'btn sm', onclick: () => this.testItem() }, '📦 Sinov buyumi'),
        el('button', { class: 'btn sm', onclick: () => this.runSequence() }, '▶ Ketma-ketlikni sinash'),
        el('button', { class: 'btn ghost sm', onclick: () => this.autoIK() }, '🧮 IK bilan hisoblash'),
        el('button', { class: 'btn ghost sm', onclick: () => { this.saveCalib(JSON.parse(JSON.stringify(DEFAULT_CALIB))); toast('Standart qiymatlar tiklandi', 'info'); } }, '↺ Standart')),
      el('div', { class: 'info-box', html: "🧮 <b>Teskari kinematika (IK).</b> Nuqta berilgan — burchaklarni topish kerak. Asos burchagi: θ = atan2(z, x). Qo'l tekisligida bo'g'imlar uchburchak hosil qiladi, kosinuslar teoremasi: <code>d² = L1² + L2² − 2·L1·L2·cos(tirsak)</code>. Bu yerda L1 = L2 = 120 mm." }),
      el('button', { class: 'btn', style: 'margin-top:6px', onclick: () => { this.ctx.state.markDone('kalibr'); this.ctx.go('kod'); } }, 'Kod yozishga o\'tish →')
    );
  }

  testItem() {
    const s = this.sim;
    s.items.filter(it => it.state === 'belt').forEach(it => s.removeItem(it));
    const it = s.spawn(G.PICK_X); if (it) { sfx.place(); toast(`${COLORS[it.color].name} ${it.shape} olish nuqtasiga qo'yildi`, 'info'); }
  }
  autoIK() {
    const p = ik(G.PICK_X, G.BELT_Y + 0.015, G.BELT_Z);
    const bp = binPos(0); const cr = ik(bp.x, 0.17, bp.z);
    if (!p || !cr) { toast('Nuqta qo\'l yetadigan masofadan tashqarida', 'err'); return; }
    const c = this.calib;
    this.saveCalib({ ...c, pick: { b: Math.round(p.b), s: Math.round(p.s), e: Math.round(p.e) }, carry: { s: Math.round(cr.s), e: Math.round(cr.e) }, bins: BINS.map((b, i) => { const q = binPos(i); return Math.round(Math.atan2(q.z - G.BASE_Z, q.x - G.BASE_X) * 180 / Math.PI); }) });
    const d = Math.hypot(G.BELT_Z - G.BASE_Z, G.BELT_Y + 0.015 + G.GRIP - G.H0);
    toast(`IK: masofa d = ${(d * 1000).toFixed(0)} mm → tirsak = ${p.e.toFixed(1)}°, yelka = ${p.s.toFixed(1)}°`, 'ok', 6000);
  }
  runSequence() {
    const c = this.calib, s = this.sim;
    if (!s.items.some(it => it.state === 'belt' && Math.abs(it.pos.x - G.PICK_X) < 0.02)) this.testItem();
    const bin = 0;
    const it = s.colorItem(); const bi = it ? Math.max(0, BINS.findIndex(b => b.color === it.color)) : bin;
    const P = (b, sh, e, g) => ({ b, s: sh, e, g });
    this.queue = [
      P(c.pick.b, c.carry.s, c.carry.e, c.open), P(c.pick.b, c.carry.s, c.pick.e, c.open), P(c.pick.b, c.pick.s, c.pick.e, c.open),
      P(c.pick.b, c.pick.s, c.pick.e, c.close), { wait: 0.3 }, P(c.pick.b, c.carry.s, c.pick.e, c.close), P(c.pick.b, c.carry.s, c.carry.e, c.close),
      P(c.bins[bi], c.carry.s, c.carry.e, c.close), P(c.bins[bi], c.carry.s, c.carry.e, c.open), { wait: 0.4 }, P(c.pick.b, c.carry.s, c.carry.e, c.open)
    ];
    sfx.arm();
  }

  enter() {
    if (!this.inited) this.init();
    this.ctx.canvas.style.display = '';
    this.left = el('div', { class: 'panel left', style: 'width:340px' });
    this.ctx.stage.append(this.left);
    this.controls = orbit(this.camera, this.ctx.canvas, new THREE.Vector3(0, 0.08, -0.05));
    this.controls.minDistance = 0.15; this.controls.maxDistance = 1.6;
    this.sim.onHit = () => toast("⚠ Qisqich lentaga/stolga urildi! Yelka yoki tirsak burchagini kattalashtiring.", 'warn');
    const c = this.calib;
    Object.assign(this.sim.target, { b: c.pick.b, s: c.carry.s, e: c.carry.e, g: c.open });
    this.renderPanel();
    $('#hint').textContent = 'Slayderlarni suring · sichqoncha bilan aylantiring';
  }
  exit() { this.left.remove(); this.controls.dispose(); this.queue = []; $('#hint').textContent = ''; }

  update(dt) {
    const s = this.sim;
    if (this.queue.length) {
      const q = this.queue[0];
      if (q.wait != null) { q.wait -= dt; if (q.wait <= 0) this.queue.shift(); }
      else {
        if (!q.started) { q.started = true; Object.assign(s.target, { b: q.b, s: q.s, e: q.e, g: q.g }); if (Math.abs(q.b - s.arm.b) + Math.abs(q.s - s.arm.s) + Math.abs(q.e - s.arm.e) > 3) sfx.servo(0.3); }
        const err = ['b', 's', 'e', 'g'].reduce((a, k) => a + Math.abs(s.target[k] - s.arm[k]), 0);
        if (err < 0.5) this.queue.shift();
      }
      if (this.sliders) for (const k of ['b', 's', 'e', 'g']) { const S = this.sliders[k]; S.inp.value = Math.round(s.target[k]); S.val.textContent = Math.round(s.target[k]) + '°'; }
    }
    s.update(dt);
    const t = s.tip();
    this.tipDot.position.set(t.x, t.y, t.z);
    this.drop.geometry.setFromPoints([new THREE.Vector3(t.x, t.y, t.z), new THREE.Vector3(t.x, 0.001, t.z)]); this.drop.computeLineDistances();
    const dPick = Math.hypot(t.x - G.PICK_X, t.z - G.BELT_Z, t.y - (G.BELT_Y + 0.015));
    this.pickMark.material.color.set(dPick < 0.02 ? 0x22c55e : 0xfacc15);
    const over = BINS.findIndex((b, i) => { const p = binPos(i); return Math.hypot(t.x - p.x, t.z - p.z) < G.BIN_HALF - 0.005; });
    this.binMarks.forEach((m, i) => m.scale.setScalar(i === over ? 1.4 : 1));
    if (this.readout) {
      this.readout.innerHTML = `Qisqich uchi:  x=${(t.x * 1000).toFixed(0)}  y=${(t.y * 1000).toFixed(0)}  z=${(t.z * 1000).toFixed(0)} mm
Asosdan masofa: ${(t.r * 1000).toFixed(0)} mm
Olish nuqtasigacha: <b style="color:${dPick < 0.02 ? 'var(--c-ok)' : 'var(--c-warn)'}">${(dPick * 1000).toFixed(0)} mm</b> ${dPick < 0.02 ? '✔ ushlay oladi' : ''}
Ostida: ${over >= 0 ? `<b style="color:${COLORS[BINS[over].color].css}">${COLORS[BINS[over].color].name} quti</b>` : '—'}${s.held ? `\nUshlab turibdi: ${COLORS[s.held.color].name} ${s.held.shape}` : ''}`;
    }
    this.controls.update();
  }
}
