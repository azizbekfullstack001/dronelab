// Saralash laboratoriyasi: 1–3 bosqichlar — stansiyani 0 dan yig'ish
import * as THREE from 'three';
import { workbenchScene, orbit, Tweens, easeInOut } from '../common/scene3d.js';
import { el, toast, $ } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { makeStation, placeStation, setArm, STEP_ORDER, HOME } from './model.js';

const STEPS = {
  konveyer: {
    title: '🛤 Konveyer', text: "Avval buyumlarni tashiydigan konveyerni yig'amiz: rama → roliklar → lenta → motor → motor drayveri → chiqindi qutisi. Gilamchadagi qismni bosing — u o'z joyiga o'rnashadi.",
    info: "<b>Konveyer qanday ishlaydi?</b> Motor yetaklovchi rolikni aylantiradi, rolik ishqalanish orqali lentani tortadi. Lenta tezligi v = ω·r. 24 mm rolik 68 ayl/min da aylansa: v = 2π·0.012·(68/60) ≈ 0.085 m/s.",
    quiz: { q: "Nima uchun motorni Arduino piniga to'g'ridan-to'g'ri ulab bo'lmaydi?", a: ["Motor juda tez aylanadi", "Pin 40 mA dan ortiq tok bera olmaydi, motor esa 0.3–1 A tortadi", "Arduino 12 V chiqaradi"], ok: 1, why: "Arduino pini kichik tokli signal beradi. Katta tokni MOSFET (yoki L298N) ulaydi — Arduino faqat «buyruq» beradi." }
  },
  qol: {
    title: "🦾 Robot qo'l", text: "Endi 4 servoli robot qo'lni yig'amiz. Tartib muhim: asos → aylanma disk → yelka → tirsak → qisqich. Har bir qism avvalgisiga mahkamlanadi.",
    info: "<b>Erkinlik darajalari:</b> asos (aylanish), yelka va tirsak (ko'tarish/uzatish) qisqichni fazoning istalgan nuqtasiga olib boradi — bu 3 erkinlik darajasi. 4-servo faqat qisqichni ochib-yopadi.<br><br><b>Servo</b> — ichida motor, reduktor, potensiometr va boshqaruv platasi bor. Unga burchak buyrug'i beriladi (0°–180°), u o'zi shu burchakka borib turadi.",
    quiz: { q: "Servo qaysi burchakda turganini qanday biladi?", a: ["Ichidagi potensiometr orqali (teskari aloqa)", "Arduino vaqtni hisoblaydi", "Bilmaydi"], ok: 0, why: "Potensiometr o'q bilan birga aylanadi va servo platasi uning kuchlanishini buyruq bilan solishtiradi — bu yopiq kontur (teskari aloqa) boshqaruvi." }
  },
  elektronika: {
    title: '🔌 Sensorlar va elektronika', text: "IR sensor, rang sensori, Arduino, LCD ekran, buzzer, quvvat bloki va 4 ta rangli qutini o'rnating.",
    info: "<b>Ish tartibi:</b> IR sensor buyum kelganini sezadi → konveyer to'xtaydi → TCS3200 rangni o'qiydi → Arduino rangni aniqlaydi → robot qo'l buyumni tegishli qutiga qo'yadi → LCD da statistika yangilanadi.",
    quiz: { q: "TCS3200 qizil filtr orqali qisqa impuls (17 mks), yashil va ko'k orqali uzun impuls (90 mks) berdi. Buyum qanday rangda?", a: ['Qizil', "Ko'k", 'Oq'], ok: 0, why: "Impuls qanchalik qisqa bo'lsa, o'sha filtr orqali yorug'lik shunchalik ko'p tushgan. Faqat qizil yorug'lik ko'p qaytgan → qizil buyum. Oq buyumda uchala impuls ham qisqa bo'ladi." }
  }
};

export class AssemblyMode {
  constructor(ctx) { this.ctx = ctx; this.tw = new Tweens(); this.inited = false; }
  init() {
    const { scene } = workbenchScene({ size: 0.5, color: 0x2f6d7d });
    this.scene = scene;
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.01, 20);
    this.camera.position.set(-0.02, 0.7, 0.92);
    this.st = makeStation(); scene.add(this.st);
    setArm(this.st, HOME.b, HOME.s, HOME.e, HOME.g);
    this.ray = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.inited = true;
  }
  parts() { return this.st.userData.parts; }

  setStep(key) {
    this.key = key;
    this.tw.list.length = 0; this.busy = false; this.anim = false;
    placeStation(this.st, key, this.ctx.state.done);
    setArm(this.st, HOME.b, HOME.s, HOME.e, HOME.g);
    this.selected = null;
    this.renderPanel();
  }
  pending() { return this.parts().filter(p => p.userData.step === this.key && !p.userData.assembled); }

  async assemble(p) {
    if (p.userData.assembled || this.anim) return;
    const par = p.userData.parentObj;
    if (par && !par.userData.assembled) { toast(`Avval «${par.userData.label}» ni o'rnating — «${p.userData.label}» unga mahkamlanadi.`, 'warn'); this.selected = par; this.renderPanel(); return; }
    this.anim = true;
    const host = par || this.st;
    host.updateMatrixWorld(true);
    // maqsad: ota obyektdagi yakuniy holat → stansiya koordinatalari
    const m = new THREE.Matrix4().compose(p.userData.final.pos, p.userData.final.quat, new THREE.Vector3(1, 1, 1));
    const world = host.matrixWorld.clone().multiply(m);
    const toP = new THREE.Vector3(), toQ = new THREE.Quaternion(); world.decompose(toP, toQ, new THREE.Vector3());
    const from = p.position.clone(), fromQ = p.quaternion.clone();
    sfx.whoosh();
    await this.tw.add(0.6, k => {
      const e = easeInOut(k);
      p.position.lerpVectors(from, toP, e); p.position.y += Math.sin(k * Math.PI) * 0.1;
      p.quaternion.slerpQuaternions(fromQ, toQ, e);
    });
    host.add(p); p.position.copy(p.userData.final.pos); p.quaternion.copy(p.userData.final.quat);
    p.userData.assembled = true; this.anim = false;
    if (/servo|rama|rolik|motor|asos|disk/i.test(p.userData.label)) sfx.screw(); else sfx.place();
    if (!this.pending().length) {
      this.ctx.state.markDone(this.key);
      if (this.key === 'elektronika') this.st.userData.wires.visible = true;
      toast(`${STEPS[this.key].title} — bosqich bajarildi!`, 'ok');
    }
    this.renderPanel();
  }
  async assembleAll() {
    if (this.busy) return; this.busy = true;
    while (this.pending().length && this.key) {
      const next = this.pending().find(p => !p.userData.parentObj || p.userData.parentObj.userData.assembled);
      if (!next) break;
      await this.assemble(next);
    }
    this.busy = false;
  }

  renderPanel() {
    const st = STEPS[this.key];
    const L = this.left; L.innerHTML = '';
    const idx = STEP_ORDER.indexOf(this.key);
    L.append(el('div', { class: 'step-head' }, el('span', { class: 'num' }, `${idx + 1} / 7`), el('h3', { style: 'margin:0' }, st.title)), el('p', {}, st.text));
    const list = this.parts().filter(p => p.userData.step === this.key);
    const nextP = list.find(p => !p.userData.assembled);
    L.append(el('ul', { class: 'task-list' }, ...list.map(p => el('li', { class: p.userData.assembled ? 'done' : p === nextP ? 'now' : '', style: 'cursor:pointer', onclick: () => { this.selected = p; if (!p.userData.assembled && !this.busy) this.assemble(p); else this.renderPanel(); } }, p.userData.label))));
    const done = !this.pending().length;
    L.append(el('div', { style: 'display:flex;gap:8px' },
      done ? el('button', { class: 'btn', onclick: () => this.ctx.go(STEP_ORDER[idx + 1]) }, 'Keyingi qadam →')
        : el('button', { class: 'btn', onclick: () => this.assembleAll() }, "🔧 Hammasini yig'ish")));
    const sel = this.selected || nextP;
    if (sel) L.append(el('div', { class: 'info-box', html: `<b>${sel.userData.label}</b><br>${sel.userData.info}` }));
    L.append(el('div', { class: 'info-box', html: '💡 ' + st.info }));
    const q = st.quiz;
    const box = el('div', { class: 'info-box', style: 'border-color:#38bdf8;background:rgba(56,189,248,.07)' }, el('b', {}, '❓ Savol: '), q.q);
    const res = el('p', { class: 'small' });
    q.a.forEach((a, i) => box.append(el('button', { class: 'btn ghost sm', style: 'display:block;width:100%;text-align:left;margin-top:6px', onclick: () => {
      if (i === q.ok) { res.innerHTML = "✅ To'g'ri! " + q.why; sfx.success(); } else { res.innerHTML = "❌ Noto'g'ri, yana o'ylang."; sfx.error(); }
    } }, a)));
    box.append(res); L.append(box);
  }

  pick(e, click) {
    const r = this.ctx.canvas.getBoundingClientRect();
    this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.mouse, this.camera);
    const vis = this.parts().filter(p => p.visible);
    const hit = this.ray.intersectObjects(vis, true)[0];
    let o = hit && hit.object; while (o && !vis.includes(o)) o = o.parent;
    this.ctx.canvas.style.cursor = o ? 'pointer' : '';
    if (o !== this.hover) { if (o) sfx.hover(); this.hover = o; }
    if (click && o) {
      this.selected = o;
      if (o.userData.step === this.key && !o.userData.assembled && !this.busy) this.assemble(o); else this.renderPanel();
    }
  }

  enter(key) {
    if (!this.inited) this.init();
    this.left = el('div', { class: 'panel left' });
    this.ctx.stage.append(this.left);
    this.ctx.canvas.style.display = '';
    this.controls = orbit(this.camera, this.ctx.canvas, new THREE.Vector3(-0.1, 0.04, -0.02));
    this.controls.minDistance = 0.2; this.controls.maxDistance = 2;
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
    this.busy = false; this.anim = false; this.tw.list.length = 0;
    $('#hint').textContent = '';
  }
  update(dt) { this.tw.update(dt); this.controls.update(); }
}
