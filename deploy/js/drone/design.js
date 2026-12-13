// 2-bo'lim: Loyiha lab — o'z droningizni loyihalang va hisoblang
import * as THREE from 'three';
import { orbit } from '../common/scene3d.js';
import { el, $ } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { makeDrone, spinProps } from './parts.js';
import { MOTORS, compute, loadDesign, saveDesign, armLength, DEFAULT_DESIGN } from './physics.js';

const PRESETS = [
  { name: '5" Freestyle', d: { ...DEFAULT_DESIGN } },
  { name: '3" Mikro', d: { arms: 4, frameInch: 3, motor: 'm1404', propInch: 3, pitch: 3, blades: 3, cells: 4, mAh: 650, payload: 0 } },
  { name: '7" Uzoq masofa', d: { arms: 4, frameInch: 7, motor: 'm2806', propInch: 7, pitch: 3.5, blades: 2, cells: 6, mAh: 3000, payload: 0 } },
  { name: '10" Kino (GoPro)', d: { arms: 4, frameInch: 10, motor: 'm3115', propInch: 10, pitch: 5, blades: 2, cells: 6, mAh: 5000, payload: 150 } },
  { name: 'Geksakopter yuk', d: { arms: 6, frameInch: 13, motor: 'm4114', propInch: 13, pitch: 5, blades: 2, cells: 6, mAh: 10000, payload: 1500 } }
];

export class DesignMode {
  constructor(ctx) { this.ctx = ctx; this.inited = false; }
  init() {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf3f4ef);
    scene.add(new THREE.HemisphereLight(0xdde8ff, 0x202530, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 2.5); sun.position.set(1, 2, 1.2); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1 });
    scene.add(sun);
    const grid = new THREE.GridHelper(4, 80, 0xc9cfc6, 0xe1e5de); scene.add(grid);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.ShadowMaterial({ opacity: 0.35 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    this.scene = scene;
    this.camera = new THREE.PerspectiveCamera(35, 1, 0.01, 50);
    this.camera.position.set(0.5, 0.4, 0.6);
    this.d = loadDesign();
    this.inited = true;
  }

  rebuild() {
    if (this.drone) this.scene.remove(this.drone);
    const d = this.d;
    const L = armLength(d.arms, d.frameInch);
    const motor = MOTORS.find(m => m.id === d.motor);
    const ms = Math.cbrt(motor.mass / 33);
    this.drone = makeDrone({ arms: d.arms, L, propInch: d.propInch, cells: d.cells, mAh: d.mAh, motorScale: ms, payload: d.payload });
    this.drone.position.y = d.payload > 0 ? 0.035 : 0.002;
    this.scene.add(this.drone);
    const dist = Math.max(0.35, L * 4);
    if (this.fitNext) { this.camera.position.set(dist * 0.8, dist * 0.6, dist); this.controls.target.set(0, 0.03, 0); this.fitNext = false; }
  }

  field(label, key, min, max, step, unit = '', fmtFn) {
    const val = el('b', {}, (fmtFn ? fmtFn(this.d[key]) : this.d[key]) + unit);
    const inp = el('input', { type: 'range', min, max, step, value: this.d[key] });
    inp.oninput = () => {
      this.d[key] = +inp.value; val.textContent = (fmtFn ? fmtFn(this.d[key]) : this.d[key]) + unit;
      if (key === 'frameInch' && this.d.propInch > this.d.frameInch + 0.5) { this.d.propInch = this.d.frameInch; }
      this.fitNext = key === 'frameInch';
      this.changed();
    };
    return el('label', { class: 'field' }, el('span', {}, label, val), inp);
  }
  seg(label, key, opts) {
    return el('div', { class: 'field' }, el('span', { class: 'muted small' }, label),
      el('div', { class: 'seg', style: 'margin-top:4px' }, ...opts.map(([v, t]) => el('button', { class: this.d[key] === v ? 'on' : '', onclick: () => { this.d[key] = v; this.fitNext = key === 'arms'; this.changed(true); } }, t))));
  }

  buildLeft() {
    const d = this.d;
    this.left.innerHTML = '';
    const sel = el('select', {}, ...MOTORS.map(m => el('option', { value: m.id, selected: m.id === d.motor ? '' : false }, `${m.name} (${m.mass} g, ${m.imax} A)`)));
    sel.onchange = () => { d.motor = sel.value; this.changed(); };
    const pre = el('select', {}, el('option', { value: '' }, 'Tayyor loyihalar…'), ...PRESETS.map((p, i) => el('option', { value: i }, p.name)));
    pre.onchange = () => { if (pre.value !== '') { this.d = { ...PRESETS[+pre.value].d }; this.fitNext = true; this.changed(true); } };
    this.left.append(
      el('h3', {}, '📐 Dron loyihasi'),
      el('p', { class: 'muted small' }, "Qismlarni tanlang — hisob-kitoblar darhol yangilanadi. Saqlangan loyiha Parvoz bo'limida ishlatiladi."),
      pre,
      this.seg('Rotorlar soni', 'arms', [[4, 'Kvadro (4)'], [6, 'Geksa (6)'], [8, 'Okto (8)']]),
      this.field('Rama o\'lchami', 'frameInch', 3, 15, 1, '"'),
      el('label', { class: 'field' }, el('span', {}, 'Motor'), sel),
      el('p', { class: 'muted small', style: 'margin-top:-6px' }, MOTORS.find(m => m.id === d.motor).note),
      this.field('Propeller diametri', 'propInch', 3, 15, 0.1, '"', v => v.toFixed(1)),
      this.field('Propeller qadami (pitch)', 'pitch', 2, 7, 0.1, '"', v => v.toFixed(1)),
      this.seg('Parraklar soni', 'blades', [[2, '2'], [3, '3'], [4, '4']]),
      this.field('Batareya yacheykalari', 'cells', 2, 6, 1, '', v => `${v}S · ${(v * 3.7).toFixed(1)} V`),
      this.field('Batareya sig\'imi', 'mAh', 450, 12000, 50, ' mAh'),
      this.field('Foydali yuk (kamera, posilka)', 'payload', 0, 3000, 10, ' g'),
      el('div', { style: 'display:flex;gap:8px;margin-top:8px' },
        el('button', { class: 'btn', onclick: () => { saveDesign(this.d); sfx.success(); this.ctx.go('fly'); } }, '🛫 Shu dron bilan uchish'),
        el('button', { class: 'btn ghost', onclick: () => { this.d = { ...DEFAULT_DESIGN }; this.fitNext = true; this.changed(true); } }, '↺'))
    );
  }

  changed(full) {
    saveDesign(this.d);
    if (full) this.buildLeft();
    this.rebuild();
    this.updateResults();
  }

  updateResults() {
    const r = compute(this.d);
    this.r = r;
    const cls = (v, a, b) => v < a ? 'bad' : v < b ? 'mid' : 'good';
    const st = (t, v, c = '') => el('div', { class: 'stat ' + c }, el('small', {}, t), el('b', {}, v));
    const massRows = [['Rama', r.m.frame], ['Motorlar', r.m.motors], ['Propellerlar', r.m.props], ['Batareya', r.m.battery], ['Elektronika', r.m.electronics], ['Yuk', r.m.payload]];
    this.right.innerHTML = '';
    this.right.append(
      el('h3', {}, '📊 Natijalar'),
      el('div', { class: 'stats' },
        st('Umumiy og\'irlik', `${r.massG.toFixed(0)} g`),
        st('Maks. tortish', `${(r.Ttot / 9.81 * 1000).toFixed(0)} g`),
        st('Tortish / og\'irlik', r.tw.toFixed(2), cls(r.tw, 1.6, 2.5)),
        st('Muallaq gaz', `${(r.hoverThr * 100).toFixed(0)}%`, r.hoverThr > 0.7 ? 'bad' : r.hoverThr > 0.5 ? 'mid' : 'good'),
        st('Parvoz (muallaq)', r.hoverMin ? `${r.hoverMin.toFixed(1)} min` : '—', cls(r.hoverMin, 3, 6)),
        st('Parvoz (aralash)', r.mixedMin ? `${r.mixedMin.toFixed(1)} min` : '—'),
        st('Maks. tezlik', r.vmax ? `${(r.vmax * 3.6).toFixed(0)} km/s` : '—'),
        st('Maks. tok', `${r.Imax.toFixed(0)} A`)
      ),
      el('ul', { class: 'warn-list' }, ...r.warnings.map(([c, t]) => el('li', { class: c }, t))),
      el('h4', { style: 'margin-top:12px' }, 'Og\'irlik taqsimoti'),
      ...massRows.filter(x => x[1] > 0).map(([n, v]) => el('div', { style: 'display:grid;grid-template-columns:90px 1fr 54px;gap:6px;align-items:center;font-size:12px;margin:3px 0' },
        el('span', { class: 'muted' }, n), el('div', { class: 'bar' }, el('i', { style: `width:${v / r.massG * 100}%` })), el('span', { style: 'text-align:right;font-family:var(--mono)' }, v.toFixed(0) + ' g'))),
      el('h4', { style: 'margin-top:12px' }, 'Formulalar (tushuntirish)'),
      el('div', { class: 'formula' },
        `Motor aylanishi:  n = KV × U × 0.85\n  = ${r.motor.kv} × ${r.Vnom.toFixed(1)} × 0.85 = ${r.rpm.toFixed(0)} ayl/min\n\n` +
        `Tortish (1 motor):  T = Ct·ρ·n²·D⁴\n  = ${r.Ct.toFixed(3)}·1.225·${r.n.toFixed(0)}²·${r.D.toFixed(3)}⁴\n  = ${r.Tmax.toFixed(1)} N  (${(r.Tmax / 9.81 * 1000).toFixed(0)} g)\n\n` +
        `Og'irlik kuchi:  W = m·g = ${r.mass.toFixed(3)}·9.81 = ${r.W.toFixed(1)} N\n\n` +
        `Muallaq tok:  I ≈ ${r.Ih.toFixed(1)} A\nParvoz vaqti:  t = 0.8·C / I\n  = 0.8·${(this.d.mAh / 1000).toFixed(2)} Ah / ${r.Ih.toFixed(1)} A = ${r.hoverMin.toFixed(1)} min\n\n` +
        `Batareya kamida ${Math.ceil(r.cNeeded)}C bo'lishi kerak`),
      el('p', { class: 'muted small' }, "Eslatma: bu soddalashtirilgan muhandislik modeli. Haqiqiy natija ±15% farq qilishi mumkin.")
    );
  }

  enter() {
    if (!this.inited) this.init();
    this.d = loadDesign();
    this.left = el('div', { class: 'panel left' });
    this.right = el('div', { class: 'panel right', style: 'width:340px' });
    this.ctx.stage.append(this.left, this.right);
    this.controls = orbit(this.camera, this.ctx.canvas, new THREE.Vector3(0, 0.03, 0));
    this.controls.autoRotate = true; this.controls.autoRotateSpeed = 0.8;
    this.fitNext = true;
    this.buildLeft(); this.rebuild(); this.updateResults();
    this.sound = sfx.motorLoop(this.d.arms, 70);
    $('#hint').textContent = "Parametrlarni o'zgartiring va natijani kuzating";
  }
  exit() { this.controls.dispose(); this.left.remove(); this.right.remove(); this.sound && this.sound.stop(); $('#hint').textContent = ''; }
  update(dt) {
    this.controls.update();
    if (this.drone && this.r) {
      const lvl = Math.max(0.05, this.r.hoverThr * 0.5);
      spinProps(this.drone.userData.props, this.drone.userData.props.map(() => lvl), dt);
      this.sound && this.sound.set(this.drone.userData.props.map(() => lvl * 0.4));
    }
  }
}
