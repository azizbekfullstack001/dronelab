// Yong'in laboratoriyasi: 6-bosqich — xonada sinov: robot olovni topadi va suv sepib o'chiradi. Statistika ekranda.
import * as THREE from 'three';
import { placeArcha } from '../common/archa.js';
import { orbit, label } from '../common/scene3d.js';
import { el, toast, safetyAlert, $ } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { makeRobot, placeRobot, setNozzle, setWater, setLed } from './model.js';
import { FireSim } from './sim.js';
import { R, ROOM, FURNITURE, WINDOW, SCENARIOS, pinName } from './geom.js';
import { currentCode, compileCheck, codeStatus } from './code.js';
import { DEFAULT_WIRING, checkWiring } from './wiring.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MAX_DROPS = 700, MAX_PUDDLES = 220, MAX_SMOKE = 90;

function floorTexture() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 768; const g = cv.getContext('2d');
  g.fillStyle = '#b98a5e'; g.fillRect(0, 0, 1024, 768);
  for (let y = 0; y < 768; y += 32) for (let x = -((y / 32) % 4) * 40; x < 1024; x += 160) {
    const c = 150 + Math.random() * 40; g.fillStyle = `rgb(${c + 40},${c},${c - 40})`; g.fillRect(x + 1, y + 1, 158, 30);
    g.strokeStyle = 'rgba(80,50,20,.25)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + 4, y + 6 + k * 6); g.bezierCurveTo(x + 50, y + 3 + k * 6, x + 100, y + 10 + k * 6, x + 155, y + 6 + k * 6); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function smokeTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(120,120,120,.9)'); gr.addColorStop(1, 'rgba(120,120,120,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv);
}
function glowTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,200,80,1)'); gr.addColorStop(0.4, 'rgba(255,120,20,.5)'); gr.addColorStop(1, 'rgba(255,80,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv);
}

export class RunMode {
  constructor(ctx) { this.ctx = ctx; this.inited = false; this.speed = 1; this.cam = 'top'; this.showRays = true; this.running = false; this.placing = false; this.scn = localStorage.getItem('firelab.scn') || 'uchta'; }

  init() {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf3f4ef); scene.fog = new THREE.Fog(0xf3f4ef, 8, 16);
    scene.add(new THREE.HemisphereLight(0xfff4e6, 0x403830, 1.3));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(1.5, 4, 2); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.2, bottom: -2.2, near: 0.5, far: 10 }); sun.shadow.bias = -0.0006;
    scene.add(sun);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.X * 2, ROOM.Z * 2), new THREE.MeshStandardMaterial({ map: floorTexture(), roughness: 0.75 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor); this.floor = floor;
    const outer = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0xe4e7e0 })); outer.rotation.x = -Math.PI / 2; outer.position.y = -0.003; scene.add(outer);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xece4d8, roughness: 0.85 });
    const t = 0.06, H = ROOM.WALL_H;
    for (const [x, z, w, d] of [[0, -ROOM.Z - t / 2, ROOM.X * 2 + 2 * t, t], [0, ROOM.Z + t / 2, ROOM.X * 2 + 2 * t, t], [-ROOM.X - t / 2, 0, t, ROOM.Z * 2], [ROOM.X + t / 2, 0, t, ROOM.Z * 2]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), wallMat); m.position.set(x, H / 2, z); m.castShadow = m.receiveShadow = true; scene.add(m);
    }
    // deraza
    this.windowMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.18), new THREE.MeshBasicMaterial({ color: 0x9fd4ff })); this.windowMesh.position.set(WINDOW.x, 0.18, -ROOM.Z + 0.001); scene.add(this.windowMesh);
    const sunPatch = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.7), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.35, depthWrite: false }));
    sunPatch.rotation.x = -Math.PI / 2; sunPatch.position.set(WINDOW.x, 0.002, -ROOM.Z + 0.35); scene.add(sunPatch); this.sunPatch = sunPatch;
    // mebel
    for (const f of FURNITURE) {
      const mat = new THREE.MeshStandardMaterial({ color: f.color, roughness: 0.8 });
      let m;
      if (f.t === 'cyl') { m = new THREE.Group(); const pot = new THREE.Mesh(new THREE.CylinderGeometry(f.r, f.r * 0.8, f.h * 0.45, 24), mat); pot.position.y = f.h * 0.225; m.add(pot); const leaf = new THREE.Mesh(new THREE.SphereGeometry(f.r * 1.3, 16, 12), new THREE.MeshStandardMaterial({ color: 0x2f7d32 })); leaf.position.y = f.h * 0.75; m.add(leaf); m.position.set(f.x, 0, f.z); }
      else {
        m = new THREE.Mesh(new THREE.BoxGeometry(f.w, f.h, f.d), mat); m.position.set(f.x, f.h / 2, f.z); m.rotation.y = f.r || 0;
        if (f.name === 'Divan') { const back = new THREE.Mesh(new THREE.BoxGeometry(f.w, 0.2, 0.12), mat); back.position.set(0, f.h / 2 + 0.1, -f.d / 2 + 0.06); m.add(back); }
        if (f.name === 'Karavot') { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.2), new THREE.MeshStandardMaterial({ color: 0xffffff })); p.position.set(0, f.h / 2 + 0.03, f.d / 2 - 0.15); m.add(p); }
      }
      m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
      scene.add(m);
    }
    this.archa = placeArcha(scene, { h: .7, x: -ROOM.X - .42, z: -ROOM.Z + .1, ry: .6 });
    // robot
    this.robot = makeRobot(); placeRobot(this.robot, 'all'); this.robot.userData.wires.visible = true; scene.add(this.robot);
    // sensor nurlari
    this.rays = ['L', 'M', 'R'].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24, -R.SENSOR_FOV / 2, R.SENSOR_FOV), new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; });
    this.sonarLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0x38bdf8 })); scene.add(this.sonarLine);
    // suv tomchilari va ko'lmaklar
    this.dropMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.007, 6, 4), new THREE.MeshBasicMaterial({ color: 0x7dd3fc }), MAX_DROPS); this.dropMesh.count = 0; this.dropMesh.frustumCulled = false; scene.add(this.dropMesh);
    this.pudMesh = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 16), new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.4, depthWrite: false }), MAX_PUDDLES); this.pudMesh.count = 0; this.pudMesh.frustumCulled = false; scene.add(this.pudMesh);
    // olov va tutun
    this.fireGroup = new THREE.Group(); scene.add(this.fireGroup);
    this.glowTex = glowTexture();
    const smTex = smokeTexture();
    this.smoke = Array.from({ length: MAX_SMOKE }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smTex, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); return { s, life: 0 }; });
    this.scene = scene;
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.02, 40);
    this.ray = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.sim = new FireSim({
      onSerial: (s, w) => this.serialAdd(s, w),
      onAlert: a => { safetyAlert({ title: a.title, body: a.body, fix: a.fix }); },
      onEvent: (e, d) => this.onEvent(e, d)
    });
    this.inited = true;
  }

  // ---------- olov ko'rinishi ----------
  buildFires() {
    this.fireGroup.clear(); this.fireVis = [];
    const logMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.9 });
    const flameMats = [0xff3b00, 0xff8a00, 0xffd23f].map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    for (const f of this.sim.fires) {
      const g = new THREE.Group(); g.position.set(f.x, 0, f.z);
      [0.6, -0.6].forEach(a => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.12, 8), logMat); l.rotation.z = Math.PI / 2; l.rotation.y = a; l.position.y = 0.012; l.castShadow = true; g.add(l); });
      const flames = new THREE.Group(); g.add(flames);
      const cones = [[0.05, 0.16, 0, 0, 0], [0.035, 0.22, 1, 0.015, 0.01], [0.022, 0.26, 2, -0.01, -0.008], [0.03, 0.14, 1, -0.025, 0.02], [0.03, 0.15, 0, 0.025, -0.02]].map(([r, h, m, x, z]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10, 1, true), flameMats[m]); c.position.set(x, h / 2, z); c.userData.h = h; flames.add(c); return c; });
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.set(0.5, 0.5, 1); glow.position.y = 0.08; g.add(glow);
      const light = new THREE.PointLight(0xff7a1a, 0, 1.4, 1.6); light.position.y = 0.12; g.add(light);
      const lb = label('🔥 ' + f.id, { size: 0.07, bg: 'rgba(30,10,0,.85)', color: '#ffd7a8' }); lb.position.y = 0.36; g.add(lb);
      this.fireGroup.add(g);
      this.fireVis.push({ f, g, flames, cones, glow, light, lb, wasOut: false, smokeT: 0 });
    }
  }
  syncFires(dt) {
    for (const v of this.fireVis) {
      const { f } = v;
      if (f.out) {
        if (!v.wasOut) { v.wasOut = true; v.flames.visible = false; v.glow.visible = false; v.light.intensity = 0; v.smokeT = 6; v.g.remove(v.lb); v.lb = label('✔ ' + f.id, { size: 0.07, bg: 'rgba(5,46,22,.9)', color: 'var(--c-ok)' }); v.lb.position.y = 0.2; v.g.add(v.lb); }
        if (v.smokeT > 0) { v.smokeT -= dt; if (Math.random() < dt * 8) this.puff(f.x, f.z); }
        continue;
      }
      const k = 0.35 + 0.8 * f.I;
      v.flames.visible = true; v.glow.visible = true;
      v.flames.scale.set(k, k * (0.9 + Math.random() * 0.25), k);
      v.cones.forEach(c => { c.rotation.y += dt * 3; c.scale.y = 0.85 + Math.random() * 0.3; });
      v.glow.scale.setScalar(0.25 + 0.5 * f.I); v.light.intensity = 0.4 + 2.2 * f.I * (0.85 + Math.random() * 0.3);
      if (Math.random() < dt * 2 * f.I) this.puff(f.x, f.z, 0.3);
    }
    for (const p of this.smoke) {
      if (p.life <= 0) continue;
      p.life -= dt; const k = 1 - p.life / p.max;
      p.s.position.y += dt * 0.12; p.s.position.x += dt * 0.02;
      const sc = 0.06 + k * 0.25; p.s.scale.set(sc, sc, 1); p.s.material.opacity = (1 - k) * p.op;
      if (p.life <= 0) p.s.visible = false;
    }
  }
  puff(x, z, op = 0.55) {
    const p = this.smoke.find(q => q.life <= 0); if (!p) return;
    p.life = p.max = 2.5 + Math.random(); p.op = op; p.s.visible = true; p.s.position.set(x + (Math.random() - 0.5) * 0.05, 0.15, z + (Math.random() - 0.5) * 0.05);
  }

  // ---------- simulyatsiyani boshlash ----------
  restart(keepFires) {
    const S = this.sim;
    S.wiring = this.ctx.state.wiring || DEFAULT_WIRING();
    S.sunForce = this.sunForce;
    const custom = keepFires ? S.fires.map(f => [f.x, f.z, f.I0]) : null;
    S.reset(this.scn, custom);
    this.serialBuf = ''; this.serialDirty = true; this.doneShown = false; this.err = null;
    const src = currentCode(this.ctx.state), chk = compileCheck(src), cs = codeStatus(this.ctx.state);
    if (!this.warned && (cs.empty || cs.partial)) { this.warned = true; toast(cs.empty ? "Kod hali yozilmagan — to'liq dastur yuklandi. «Kod» bosqichida uni avtomatik yozdirib, o'zingiz to'ldirishingiz mumkin." : `Kod ${cs.step}/${cs.total}-qadamda to'xtagan — robot ishlashi uchun to'liq dastur yuklandi.`, 'warn', 6000); }
    if (!chk.ok) this.err = chk.errors.filter(e => !e.warn).map(e => `${e.line ? e.line + '-qator: ' : ''}${e.msg}`).join('<br>');
    else { const r = S.load(src); if (!r.ok) this.err = r.error; }
    this.buildFires();
    this.pudMesh.count = 0; this.dropMesh.count = 0;
    const ov = this.ctx.stage.querySelector('.fire-done'); if (ov) ov.remove();
    this.renderLeft(); this.renderStats(true);
  }
  onEvent(e, d) {
    if (e === 'bump') sfx.bump();
    else if (e === 'servo') { if (!this.servoT || performance.now() - this.servoT > 250) { sfx.servo(0.2); this.servoT = performance.now(); } }
    else if (e === 'out') { sfx.noise(0.8, 3000, 0.6, 0.25, 0, 'highpass'); sfx.success(); toast(`✔ ${d.id}-olov o'chirildi!`, 'ok', 1800); }
    else if (e === 'done') this.showDone(d);
    else if (e === 'error') { this.err = d; this.renderLeft(); toast('Dastur xato bilan to\'xtadi', 'err'); }
  }
  showDone(s) {
    if (this.doneShown) return; this.doneShown = true;
    const box = el('div', { class: 'fire-done' },
      el('div', { class: 'stars' }, '★'.repeat(s.stars) + '☆'.repeat(3 - s.stars)),
      el('h2', {}, '🧯 Barcha olovlar o\'chirildi!'),
      el('div', { class: 'stats', style: 'grid-template-columns:repeat(3,1fr)' },
        ...[['Vaqt', s.t.toFixed(1) + ' s'], ['Suv', Math.round(s.used) + ' ml'], ['Aniqlik', Math.round(s.acc * 100) + ' %'], ["To'qnashuv", s.bumps], ['Qizib ketish', s.overheat], ['Yo\'l', s.dist.toFixed(1) + ' m']].map(([a, b]) => el('div', { class: 'stat' }, el('small', {}, a), el('b', {}, b)))),
      el('p', { class: 'muted small' }, s.stars === 3 ? "A'lo! Tez, tejamkor va xavfsiz." : s.stars === 2 ? "Yaxshi! To'qnashuv va qizib ketishni kamaytirsangiz — 3 yulduz." : "Olovlar o'chdi, lekin suv ko'p sarflandi (aniqlik past). Soploni olovga qarating, nasosni o'z vaqtida o'chiring."),
      el('div', { style: 'display:flex;gap:8px;justify-content:center' }, el('button', { class: 'btn', onclick: () => { this.restart(); this.running = true; this.renderLeft(); } }, '↺ Qayta'), el('button', { class: 'btn ghost', onclick: () => box.remove() }, 'Yopish')));
    this.ctx.stage.append(box); this.ctx.state.markDone('ishga');
  }

  // ---------- panellar ----------
  renderLeft() {
    const L = this.left; L.innerHTML = '';
    const wir = this.ctx.state.wiring || DEFAULT_WIRING(), bad = checkWiring(wir).filter(i => i.kind === 'bad');
    const seg = (items, cur, fn) => el('div', { class: 'seg' }, ...items.map(([v, t]) => el('button', { class: cur === v ? 'on' : '', onclick: () => fn(v) }, t)));
    L.append(
      el('div', { class: 'step-head' }, el('span', { class: 'num' }, '6 / 6'), el('h3', { style: 'margin:0' }, '🧯 Xonada sinov')),
      el('div', { style: 'display:flex;gap:6px;margin:6px 0' },
        el('button', { class: 'btn', style: 'flex:1', onclick: () => { this.running = !this.running; if (this.running) sfx.arm(); this.renderLeft(); } }, this.running ? '⏸ Pauza' : '▶ Boshlash'),
        el('button', { class: 'btn ghost', onclick: () => { this.restart(); } }, '↺ Qayta')),
      el('label', { class: 'field' }, el('span', {}, 'Ssenariy'), (() => { const s = el('select', {}, ...Object.entries(SCENARIOS).map(([k, v]) => el('option', { value: k, ...(k === this.scn ? { selected: '' } : {}) }, v.name))); s.onchange = () => { this.scn = s.value; localStorage.setItem('firelab.scn', s.value); this.restart(); }; return s; })()),
      el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' },
        el('button', { class: 'btn ghost sm' + (this.placing ? ' on' : ''), onclick: () => { this.placing = !this.placing; this.renderLeft(); $('#hint').textContent = this.placing ? 'Polni bosing — olov qo\'yiladi' : ''; } }, this.placing ? '🔥 Olov qo\'yish: YOQIQ' : '🔥 Olov qo\'yish'),
        el('label', { class: 'small', style: 'display:flex;align-items:center;gap:4px;cursor:pointer' }, el('input', { type: 'checkbox', ...(this.sunForce || SCENARIOS[this.scn].sun ? { checked: '' } : {}), onchange: e => { this.sunForce = e.target.checked; this.sim.sun = e.target.checked || !!SCENARIOS[this.scn].sun; this.sunPatch.visible = this.sim.sun; } }), '☀ Quyosh nuri')),
      el('label', { class: 'field' }, el('span', {}, 'Tezlik'), seg([[1, '1×'], [2, '2×'], [4, '4×']], this.speed, v => { this.speed = v; this.renderLeft(); })),
      el('label', { class: 'field' }, el('span', {}, 'Kamera'), seg([['top', 'Tepadan'], ['follow', 'Kuzatish'], ['free', 'Erkin']], this.cam, v => { this.cam = v; this.controls.enabled = v === 'free'; this.renderLeft(); })),
      el('label', { class: 'small', style: 'display:block;cursor:pointer;margin:4px 0' }, el('input', { type: 'checkbox', ...(this.showRays ? { checked: '' } : {}), onchange: e => { this.showRays = e.target.checked; } }), ' Sensor ko\'rish maydonlarini ko\'rsatish'),
      el('label', { class: 'small', style: 'display:block;cursor:pointer;margin:4px 0' }, el('input', { type: 'checkbox', ...(this.manual ? { checked: '' } : {}), onchange: e => { this.manual = e.target.checked; this.sim.manual = this.manual ? [0, 0] : null; } }), " Qo'lda boshqarish (W A S D)")
    );
    if (bad.length) L.append(el('div', { class: 'info-box', style: 'border-color:#ef4444;background:rgba(239,68,68,.08)', html: `⚠ <b>Ulanishda ${bad.length} ta xato.</b> Robot shu xatolar bilan ishlaydi: ${bad[0].msg}` }));
    if (this.err) L.append(el('div', { class: 'info-box', style: 'border-color:#ef4444;background:rgba(239,68,68,.08)' }, el('b', {}, '✖ Dastur xatosi: '), el('span', {}, this.err), el('br'), el('button', { class: 'btn sm', style: 'margin-top:6px', onclick: () => this.ctx.go('kod') }, 'Kodga qaytish')));
    this.liveEl = el('div', {}); L.append(el('h4', { style: 'margin:12px 0 4px' }, '📡 Sensorlar (jonli)'), this.liveEl);
    L.append(el('div', { class: 'info-box', html: "💡 Olov sensori: <b>qiymat qancha kichik — olov shuncha yaqin/kuchli</b>. Robot eng kichik qiymatli sensor tomonga buriladi. Polni bosib (🔥 Olov qo'yish) o'zingiz olov qo'shing." }));
    this.renderLive();
  }
  renderLive() {
    if (!this.liveEl) return;
    const S = this.sim, s = S.lastSens, r = S.robot, P = S.P;
    const bar = (name, v, pin) => el('div', { class: 'sens' }, el('span', {}, name, el('small', { class: 'muted' }, ' ' + pinName(pin))), el('div', { class: 'bar' }, el('i', { style: `width:${clamp((1023 - v) / 1023 * 100, 0, 100)}%;background:${v < 260 ? '#ef4444' : v < 900 ? '#f59e0b' : '#22c55e'}` })), el('b', {}, Math.round(v)));
    const d = S.lastSonar ?? S.sonar();
    this.liveEl.innerHTML = '';
    this.liveEl.append(bar('Chap', s.L, P.OLOV_CHAP), bar('Markaz', s.M, P.OLOV_MARKAZ), bar("O'ng", s.R, P.OLOV_ONG),
      el('div', { class: 'stats', style: 'margin-top:8px' },
        el('div', { class: 'stat' }, el('small', {}, 'HC-SR04'), el('b', {}, d >= 4 ? '> 400 sm' : Math.round(d * 100) + ' sm')),
        el('div', { class: 'stat' }, el('small', {}, 'Soplo servo'), el('b', {}, Math.round(r.servo) + '°')),
        el('div', { class: 'stat' + (r.pump ? ' good' : '') }, el('small', {}, 'Nasos'), el('b', {}, r.pump ? '💦 ISHLAYAPTI' : "o'chiq")),
        el('div', { class: 'stat' }, el('small', {}, 'Motorlar (chap/o\'ng)'), el('b', { style: 'font-size:14px' }, `${(r.vL * 100).toFixed(0)} / ${(r.vR * 100).toFixed(0)} sm/s`))),
      el('div', { class: 'small muted' }, `Suv: ${Math.round(S.water)} / ${R.TANK_ML} ml`), el('div', { class: 'bar' }, el('i', { style: `width:${S.water / R.TANK_ML * 100}%;background:#38bdf8` })));
  }
  renderStats(force) {
    const S = this.sim, st = S.stats, n = S.fires.length, out = S.fires.filter(f => f.out).length;
    const acc = st.hits + st.miss ? st.hits / (st.hits + st.miss) : 0;
    const T = this.statsEl; if (!T) return;
    T.innerHTML = '';
    T.append(el('div', { class: 'stats' },
      el('div', { class: 'stat ' + (out === n && n ? 'good' : 'mid') }, el('small', {}, "O'chirilgan olovlar"), el('b', {}, `${out} / ${n}`)),
      el('div', { class: 'stat' }, el('small', {}, 'Vaqt'), el('b', {}, (S.done ? S.done.t : S.t).toFixed(1) + ' s')),
      el('div', { class: 'stat' }, el('small', {}, 'Suv sarfi'), el('b', {}, Math.round(st.used) + ' ml')),
      el('div', { class: 'stat ' + (acc > 0.5 ? 'good' : acc > 0.25 ? 'mid' : st.hits + st.miss ? 'bad' : '') }, el('small', {}, 'Aniqlik (tekkan suv)'), el('b', {}, Math.round(acc * 100) + ' %')),
      el('div', { class: 'stat ' + (st.bumps ? 'mid' : '') }, el('small', {}, "To'qnashuvlar"), el('b', {}, st.bumps)),
      el('div', { class: 'stat ' + (st.overheat ? 'bad' : '') }, el('small', {}, 'Qizib ketish'), el('b', {}, st.overheat)),
      el('div', { class: 'stat' }, el('small', {}, "Yurgan yo'l"), el('b', {}, st.dist.toFixed(2) + ' m')),
      el('div', { class: 'stat' }, el('small', {}, 'Faol olovlar'), el('b', {}, n - out))));
    T.append(el('table', { class: 'mini' }, el('tr', { class: 'muted' }, el('td', {}, '#'), el('td', {}, 'Kuchi'), el('td', {}, 'Topildi'), el('td', {}, "O'chdi"), el('td', {}, 'Tekkan')),
      ...S.fires.map(f => el('tr', {}, el('td', {}, (f.out ? '✔ ' : '🔥 ') + f.id), el('td', {}, el('div', { class: 'bar', style: 'width:60px' }, el('i', { style: `width:${f.I * 100}%;background:#f97316` }))), el('td', { class: 'num' }, f.tSeen != null ? f.tSeen.toFixed(1) + 's' : '—'), el('td', { class: 'num' }, f.tOut != null ? f.tOut.toFixed(1) + 's' : '—'), el('td', { class: 'num' }, f.hits)))));
  }
  serialAdd(s, warn) { this.serialBuf += warn ? `\u0001${s}` : s; this.serialDirty = true; }
  flushSerial() {
    if (!this.serialDirty || !this.serialEl) return; this.serialDirty = false;
    let lines = this.serialBuf.split('\n'); if (lines.length > 200) { lines = lines.slice(-200); this.serialBuf = lines.join('\n'); }
    this.serialEl.innerHTML = '';
    lines.forEach(l => { const w = l.startsWith('\u0001'); this.serialEl.append(el('div', { style: w ? 'color:var(--c-warn)' : '' }, (w ? l.slice(1) : l) || ' ')); });
    this.serialEl.scrollTop = this.serialEl.scrollHeight;
  }

  // ---------- kirish/chiqish ----------
  enter() {
    if (!this.inited) this.init();
    this.ctx.canvas.style.display = '';
    this.left = el('div', { class: 'panel left' });
    this.statsEl = el('div'); this.serialEl = el('div', { class: 'serial', style: 'height:150px' });
    this.right = el('div', { class: 'panel right' }, el('h3', {}, '📊 Statistika'), this.statsEl, el('h4', { style: 'margin-top:10px' }, '🖥 Serial monitor'), this.serialEl);
    this.ctx.stage.append(this.left, this.right);
    this.controls = orbit(this.camera, this.ctx.canvas, new THREE.Vector3(0, 0, 0)); this.controls.enabled = this.cam === 'free';
    this.camera.position.set(0, 4.3, 2.9); this.controls.target.set(0, 0, 0.15);
    this.motorSnd = sfx.carMotorLoop(); this.buzz = sfx.buzzer();
    this.keys = {};
    this._kd = e => { if (e.target.closest('input, select, textarea')) return; this.keys[e.key.toLowerCase()] = true; };
    this._ku = e => { this.keys[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', this._kd); window.addEventListener('keyup', this._ku);
    this._dn = e => { this.down = [e.clientX, e.clientY]; };
    this._up = e => { if (this.placing && this.down && Math.hypot(e.clientX - this.down[0], e.clientY - this.down[1]) < 5) this.placeFire(e); };
    this.ctx.canvas.addEventListener('pointerdown', this._dn); this.ctx.canvas.addEventListener('pointerup', this._up);
    $('#hint').textContent = '';
    this.restart(); this.running = true; this.renderLeft();
  }
  exit() {
    this.left.remove(); this.right.remove(); this.controls.dispose();
    const ov = this.ctx.stage.querySelector('.fire-done'); if (ov) ov.remove();
    this.motorSnd.stop(); this.buzz.set(0); this.running = false;
    window.removeEventListener('keydown', this._kd); window.removeEventListener('keyup', this._ku);
    this.ctx.canvas.removeEventListener('pointerdown', this._dn); this.ctx.canvas.removeEventListener('pointerup', this._up);
  }
  placeFire(e) {
    const r = this.ctx.canvas.getBoundingClientRect();
    this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.mouse, this.camera);
    const hit = this.ray.intersectObject(this.floor)[0]; if (!hit) return;
    if (this.sim.addFire(+hit.point.x.toFixed(2), +hit.point.z.toFixed(2))) { this.buildFires(); sfx.whoosh(); this.doneShown = false; const ov = this.ctx.stage.querySelector('.fire-done'); if (ov) ov.remove(); }
    else toast("Bu yerda mebel bor — olovni bo'sh polga qo'ying.", 'warn');
  }

  update(dt) {
    this.archa && this.archa(dt);
    const S = this.sim;
    if (this.manual) { const k = this.keys, v = 0.3; let l = 0, r = 0; if (k.w) { l += v; r += v; } if (k.s) { l -= v; r -= v; } if (k.a) { l -= v * 0.7; r += v * 0.7; } if (k.d) { l += v * 0.7; r -= v * 0.7; } S.manual = [l, r]; }
    if (this.running && !this.err) {
      const n = Math.max(1, Math.round(dt * this.speed * 120));
      for (let i = 0; i < n && !S.done; i++) S.step(1 / 120);
      if (S.done) this.running = false;
    } else if (this.running && this.manual) { for (let i = 0; i < Math.round(dt * 120); i++) S.step(1 / 120); }
    // robot
    const r = S.robot, rb = this.robot;
    rb.position.set(r.x, 0, r.z); rb.rotation.y = -r.a;
    setNozzle(rb, r.servo); setWater(rb, S.water / R.TANK_ML); setLed(rb, r.led);
    rb.userData.wheels.forEach((w, i) => { w.rotation.z = -r.wheel * (i < 2 ? 1 : 1); });
    // sensor nurlari
    const s = S.lastSens;
    ['L', 'M', 'R'].forEach((k, i) => {
      const m = this.rays[i], side = i - 1, a = r.a + side * R.SENSOR_ANG;
      m.visible = this.showRays;
      m.position.set(r.x + Math.cos(r.a) * R.SENSOR_FWD - Math.sin(r.a) * side * 0.045, 0.004 + i * 0.0005, r.z + Math.sin(r.a) * R.SENSOR_FWD + Math.cos(r.a) * side * 0.045);
      m.rotation.z = -a; m.material.color.setHex(s[k] < 260 ? 0xef4444 : s[k] < 900 ? 0xf59e0b : 0x22c55e); m.material.opacity = s[k] < 900 ? 0.2 : 0.08;
    });
    const d = Math.min(4, S.lastSonar ?? 4), ox = r.x + Math.cos(r.a) * 0.13, oz = r.z + Math.sin(r.a) * 0.13;
    this.sonarLine.geometry.setFromPoints([new THREE.Vector3(ox, 0.06, oz), new THREE.Vector3(ox + Math.cos(r.a) * d, 0.06, oz + Math.sin(r.a) * d)]); this.sonarLine.visible = this.showRays;
    // suv
    const M4 = new THREE.Matrix4();
    const nd = Math.min(MAX_DROPS, S.drops.length);
    for (let i = 0; i < nd; i++) { const q = S.drops[i]; M4.makeTranslation(q.x, q.y, q.z); this.dropMesh.setMatrixAt(i, M4); }
    this.dropMesh.count = nd; this.dropMesh.instanceMatrix.needsUpdate = true;
    const np = Math.min(MAX_PUDDLES, S.puddles.length), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
    for (let i = 0; i < np; i++) { const p = S.puddles[i]; M4.compose(new THREE.Vector3(p.x, 0.0015, p.z), Q, new THREE.Vector3(p.s, p.s, 1)); this.pudMesh.setMatrixAt(i, M4); }
    this.pudMesh.count = np; this.pudMesh.instanceMatrix.needsUpdate = true;
    this.sunPatch.visible = S.sun; this.windowMesh.material.color.setHex(S.sun ? 0xfff3b0 : 0x9fd4ff);
    this.syncFires(dt);
    // ovoz
    const active = this.running || this.manual;
    this.motorSnd.set(active ? Math.abs(r.vL) / 0.4 : 0, active ? Math.abs(r.vR) / 0.4 : 0);
    const B = S.board, tone = active && B && B.toneState && B.clock < B.toneState.until && B.toneState.pin === S.P.BUZZER ? B.toneState.f : 0;
    this.buzz.set(tone);
    if (active && r.pump && (!this.pumpT || performance.now() - this.pumpT > 140)) { sfx.noise(0.16, 1800, 0.8, 0.07); this.pumpT = performance.now(); }
    if (active && S.fires.some(f => !f.out) && Math.random() < dt * 6) sfx.noise(0.03, 2500 + Math.random() * 3000, 3, 0.05);
    // kamera
    if (this.cam === 'top') { this.camera.position.lerp(new THREE.Vector3(0, 4.3, 2.9), 0.08); this.camera.lookAt(0, 0, 0.15); }
    else if (this.cam === 'follow') { const fx = Math.cos(r.a), fz = Math.sin(r.a); this.camera.position.lerp(new THREE.Vector3(r.x - fx * 0.75, 0.55, r.z - fz * 0.75), 0.1); this.camera.lookAt(r.x + fx * 0.35, 0.05, r.z + fz * 0.35); }
    else this.controls.update();
    // panellar
    this.uiT = (this.uiT || 0) + dt;
    if (this.uiT > 0.15) { this.uiT = 0; this.renderLive(); this.renderStats(); this.flushSerial(); }
  }
}
