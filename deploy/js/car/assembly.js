// Avto laboratoriyasi: 1–4 bosqichlar — qismlar bilan tanishish va 3D yig'ish
import * as THREE from 'three';
import { workbenchScene, orbit, label, Tweens, easeInOut } from '../common/scene3d.js';
import { el, toast, $ } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { makeCar, placeForStep, STEP_ORDER } from './model.js';

const STEPS = {
  parts: {
    title: '📦 Qismlar', text: "Robot-avtomobil uchun kerakli barcha qismlar gilamchada yotibdi. Har bir qismni bosib, u nima ekanini o'qing.",
    info: "Haqiqiy to'plam narxi ≈ 250–350 ming so'm. Barcha qismlar ochiq (open-source) va maktab laboratoriyasida yig'ish mumkin.",
    quiz: { q: 'Qaysi qism robotning "miyasi" hisoblanadi?', a: ['L298N drayver', 'Arduino UNO', 'HC-SR04'], ok: 1, why: "Arduino dasturni bajaradi va barcha qismlarni boshqaradi. L298N — \"mushak\", HC-SR04 — \"ko'z\"." }
  },
  motors: {
    title: '⚙ Motorlar va g\'ildiraklar', text: "To'rtta TT motorni pastki palubaga mahkamlang va g'ildiraklarni o'qlarga kiydiring. Gilamchadagi qismni bosing yoki \"Hammasini yig'ish\" tugmasini bosing.",
    info: "Chap tomondagi ikki motor bitta kanalga (A), o'ng tomondagi ikkitasi boshqa kanalga (B) ulanadi. Shunday qilib, robot tank kabi boshqariladi: chap va o'ng tomon tezliklari farqi burilishni hosil qiladi (differensial boshqaruv).",
    quiz: { q: "Robot o'ngga burilishi uchun nima qilish kerak?", a: ["O'ng g'ildiraklarni tezroq aylantirish", "Chap g'ildiraklarni tezroq aylantirish", "Hamma g'ildiraklarni to'xtatish"], ok: 1, why: "Chap tomon tezroq yursa, robot o'ng tomonga buriladi. Joyida burilish uchun bir tomon oldinga, ikkinchisi orqaga aylanadi." }
  },
  decks: {
    title: '🧱 Paluba va elektronika', text: "Tirgaklarni o'rnating, o'rta palubani qo'ying, so'ng L298N drayveri, Arduino, servo, ultratovush sensori, buzzer va LED ni joylang.",
    info: "<b>Nima uchun drayver kerak?</b> Arduino pini atigi 20–40 mA tok bera oladi, TT motor esa 150–1000 mA talab qiladi. Motorni to'g'ridan-to'g'ri Arduino'ga ulash pinni kuydiradi. L298N — H-ko'prik: 4 ta tranzistor kaliti orqali motorni ikkala yo'nalishda aylantiradi.",
    quiz: { q: 'HC-SR04 tovushi 2 ms da qaytib keldi. To\'siq qancha uzoqlikda?', a: ['≈ 68.6 sm', '≈ 34.3 sm', '≈ 343 sm'], ok: 1, why: "Masofa = 343 m/s × 0.002 s ÷ 2 = 0.343 m = 34.3 sm. 2 ga bo'lamiz, chunki tovush borib-qaytadi." }
  },
  power: {
    title: '🔋 Quvvat manbai', text: "Batareya qutisini va yoqish tugmasini o'rnating. Quvvat simlari (7.4 V → L298N 12V kirishi, umumiy GND, L298N 5V → Arduino) avtomatik ulanadi.",
    info: "<b>Muhim qoida:</b> barcha qismlarning GND (minus) simlari bir-biriga ulangan bo'lishi kerak (umumiy yer). Aks holda signallar noto'g'ri o'qiladi. 7.4 V ni hech qachon Arduino'ning 5V piniga ulamang — faqat VIN yoki DC jakka!",
    quiz: { q: '2 dona 3.7 V li 2500 mAh akkumulyator ketma-ket ulansa, natija qanday?', a: ['3.7 V, 5000 mAh', '7.4 V, 2500 mAh', '7.4 V, 5000 mAh'], ok: 1, why: "Ketma-ket ulanganda kuchlanishlar qo'shiladi, sig'im o'zgarmaydi. Parallel ulanganda — aksincha." }
  }
};

export class AssemblyMode {
  constructor(ctx) { this.ctx = ctx; this.tw = new Tweens(); this.inited = false; }
  init() {
    const { scene } = workbenchScene({ size: 0.35, color: 0x2f7d5b });
    this.scene = scene;
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.005, 20);
    this.camera.position.set(0.32, 0.42, 0.5);
    this.car = makeCar(); scene.add(this.car);
    this.ray = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    // yorliqlar (har turdagi qismdan bittasiga)
    this.labels = [];
    const seen = new Set();
    for (const p of this.car.userData.parts) {
      const t = p.userData.label;
      const count = this.car.userData.parts.filter(x => x.userData.label === t).length;
      if (seen.has(t)) continue; seen.add(t);
      const s = label(count > 1 ? `${count}× ${t}` : t, { size: 0.011 });
      s.userData.part = p; scene.add(s); this.labels.push(s);
    }
    this.inited = true;
  }

  setStep(key) {
    this.key = key;
    this.assembled = new Set();
    const targets = placeForStep(this.car, key, true);
    // joriy bosqich qismlari gilamchada turadi
    targets.forEach(({ p, current }) => {
      if (current && key !== 'parts') { p.position.set(...p.userData.lay); p.rotation.set(...(p.userData.layRot || [0, 0, 0])); }
      if (!current || key === 'parts') this.assembled.add(p);
    });
    if (key === 'parts') this.assembled.clear();
    // allaqachon yig'ilgan bo'lsa (done) — yig'ilgan holatda ko'rsatish
    if (key !== 'parts' && this.ctx.state.done[key]) {
      targets.forEach(({ p, current }) => { if (current) { p.position.copy(p.userData.final.pos); p.rotation.copy(p.userData.final.rot); this.assembled.add(p); } });
    }
    this.labels.forEach(l => l.visible = key === 'parts');
    this.selected = null;
    this.renderPanel();
  }

  pending() { return this.car.userData.parts.filter(p => p.userData.step === this.key && !this.assembled.has(p)); }

  async assemble(p) {
    if (this.assembled.has(p)) return;
    this.assembled.add(p);
    const from = p.position.clone(), fromQ = p.quaternion.clone();
    const to = p.userData.final.pos, toQ = new THREE.Quaternion().setFromEuler(p.userData.final.rot);
    sfx.whoosh();
    await this.tw.add(0.55, k => {
      const e = easeInOut(k);
      p.position.lerpVectors(from, to, e); p.position.y += Math.sin(k * Math.PI) * 0.08;
      p.quaternion.slerpQuaternions(fromQ, toQ, e);
    });
    if (/motor|tirgak|paluba/i.test(p.userData.label)) sfx.screw(); else sfx.place();
    this.renderPanel();
    if (!this.pending().length) {
      this.ctx.state.markDone(this.key);
      toast(`${STEPS[this.key].title} — bosqich bajarildi!`, 'ok');
      this.renderPanel();
    }
  }
  async assembleAll() {
    if (this.busy) return; this.busy = true;
    for (const p of this.pending()) await this.assemble(p);
    this.busy = false;
  }

  renderPanel() {
    const st = STEPS[this.key];
    const L = this.left; L.innerHTML = '';
    const idx = STEP_ORDER.indexOf(this.key);
    L.append(el('div', { class: 'step-head' }, el('span', { class: 'num' }, `${idx + 1} / 7`), el('h3', { style: 'margin:0' }, st.title)), el('p', {}, st.text));
    if (this.key === 'parts') {
      const uniq = []; const seen = new Set();
      this.car.userData.parts.forEach(p => { if (!seen.has(p.userData.label)) { seen.add(p.userData.label); uniq.push(p); } });
      const list = el('div', { style: 'display:flex;flex-wrap:wrap;gap:5px;margin:8px 0' }, ...uniq.map(p => el('button', { class: 'btn ghost sm' + (this.selected === p ? ' on' : ''), style: this.selected && this.selected.userData.label === p.userData.label ? 'border-color:var(--accent)' : '', onclick: () => { this.selected = p; this.renderPanel(); } }, p.userData.label)));
      L.append(list);
      if (this.selected) L.append(el('div', { class: 'info-box', html: `<b>${this.selected.userData.label}</b><br>${this.selected.userData.info}` }));
      else L.append(el('p', { class: 'muted small' }, '👆 Qism ustiga bosing yoki ro\'yxatdan tanlang.'));
    } else {
      const parts = this.car.userData.parts.filter(p => p.userData.step === this.key);
      const groups = {};
      parts.forEach(p => { const g = groups[p.userData.label] = groups[p.userData.label] || { n: 0, done: 0 }; g.n++; if (this.assembled.has(p)) g.done++; });
      L.append(el('ul', { class: 'task-list' }, ...Object.entries(groups).map(([n, g]) => el('li', { class: g.done === g.n ? 'done' : '' }, `${n} (${g.done}/${g.n})`))));
      const done = !this.pending().length;
      L.append(el('div', { style: 'display:flex;gap:8px' },
        done ? el('button', { class: 'btn', onclick: () => this.ctx.go(STEP_ORDER[idx + 1]) }, 'Keyingi qadam →')
          : el('button', { class: 'btn', onclick: () => this.assembleAll() }, "🔧 Hammasini yig'ish")));
      if (this.selected) L.append(el('div', { class: 'info-box', html: `<b>${this.selected.userData.label}</b><br>${this.selected.userData.info}` }));
    }
    L.append(el('div', { class: 'info-box', html: '💡 ' + st.info }));
    const q = st.quiz;
    const box = el('div', { class: 'info-box', style: 'border-color:#38bdf8;background:rgba(56,189,248,.07)' }, el('b', {}, '❓ Savol: '), q.q);
    const res = el('p', { class: 'small' });
    q.a.forEach((a, i) => box.append(el('button', { class: 'btn ghost sm', style: 'display:block;width:100%;text-align:left;margin-top:6px', onclick: () => {
      if (i === q.ok) { res.innerHTML = "✅ To'g'ri! " + q.why; sfx.success(); } else { res.innerHTML = "❌ Noto'g'ri, yana o'ylang."; sfx.error(); }
    } }, a)));
    box.append(res); L.append(box);
    if (this.key === 'parts') L.append(el('button', { class: 'btn', style: 'margin-top:8px', onclick: () => { this.ctx.state.markDone('parts'); this.ctx.go('motors'); } }, "Yig'ishni boshlash →"));
  }

  pick(e, click) {
    const r = this.ctx.canvas.getBoundingClientRect();
    this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.mouse, this.camera);
    const hit = this.ray.intersectObjects(this.car.userData.parts, true)[0];
    let o = hit && hit.object; while (o && !this.car.userData.parts.includes(o)) o = o.parent;
    const clickable = o && (this.key === 'parts' || (o.userData.step === this.key && !this.assembled.has(o)));
    this.ctx.canvas.style.cursor = o ? 'pointer' : '';
    if (o !== this.hover) { if (o) sfx.hover(); this.hover = o; }
    if (click && o) {
      this.selected = o;
      if (clickable && this.key !== 'parts' && !this.busy) this.assemble(o); else this.renderPanel();
    }
  }

  enter(key) {
    if (!this.inited) this.init();
    this.left = el('div', { class: 'panel left' });
    this.ctx.stage.append(this.left);
    this.ctx.canvas.style.display = '';
    this.controls = orbit(this.camera, this.ctx.canvas, new THREE.Vector3(0, 0.03, 0));
    this.controls.minDistance = 0.15; this.controls.maxDistance = 1.5;
    const c = this.ctx.canvas;
    this._mv = e => this.pick(e, false);
    this._dn = e => { this.down = [e.clientX, e.clientY]; };
    this._up = e => { if (this.down && Math.hypot(e.clientX - this.down[0], e.clientY - this.down[1]) < 5) this.pick(e, true); };
    c.addEventListener('pointermove', this._mv); c.addEventListener('pointerdown', this._dn); c.addEventListener('pointerup', this._up);
    $('#hint').textContent = 'Qismlarni bosing · sichqoncha bilan aylantiring';
    this.setStep(key);
  }
  exit() {
    const c = this.ctx.canvas;
    c.removeEventListener('pointermove', this._mv); c.removeEventListener('pointerdown', this._dn); c.removeEventListener('pointerup', this._up);
    this.controls.dispose(); this.left.remove(); c.style.cursor = '';
    $('#hint').textContent = '';
  }
  update(dt) {
    this.tw.update(dt);
    this.controls.update();
    for (const s of this.labels) { const p = s.userData.part; s.position.set(p.position.x, p.position.y + 0.04, p.position.z); }
  }
}
