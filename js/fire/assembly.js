// Yong'in laboratoriyasi: 1–3 bosqichlar — robotni 0 dan yig'ish
import * as THREE from 'three';
import { workbenchScene, orbit, Tweens, easeInOut } from '../common/scene3d.js';
import { el, toast, $ } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { makeRobot, placeRobot, setNozzle, STEP_ORDER } from './model.js';

const STEPS = {
  shassi: {
    title: '🛞 Shassi va harakat', text: "Avval robot yuradigan qismni yig'amiz: rama → motorlar → g'ildiraklar → L298N drayver → batareya → ustki qavat. Gilamchadagi qismni bosing — u o'z joyiga o'rnashadi.",
    info: "<b>Differensial boshqaruv:</b> rulsiz robot chap va o'ng g'ildiraklarni har xil tezlikda aylantirib buriladi. Chap tomon orqaga, o'ng tomon oldinga aylansa — robot joyida chapga buriladi.<br><br>Burchak tezligi: <b>ω = (v<sub>o'ng</sub> − v<sub>chap</sub>) / L</b>, bu yerda L = 17 sm (g'ildiraklar orasi).",
    quiz: { q: "Robot joyida o'ngga burilishi uchun motorlar qanday aylanishi kerak?", a: ["Ikkala tomon oldinga", "Chap tomon oldinga, o'ng tomon orqaga", "Chap tomon to'xtagan, o'ng tomon orqaga"], ok: 1, why: "Chap g'ildiraklar oldinga, o'ng g'ildiraklar orqaga aylansa, robot markaz atrofida soat mili bo'yicha (o'ngga) buriladi." }
  },
  suv: {
    title: "🚿 O't o'chirish tizimi", text: "Endi suv tizimini o'rnatamiz: suv idishi → nasos → rele → soplo servosi → soplo → shlang.",
    info: "<b>Suv oqimi:</b> idish → nasos → shlang → soplo. Nasos 25 ml/s beradi, idish 500 ml — demak, robotda atigi <b>20 soniyalik</b> suv bor! Suvni tejash uchun nasosni faqat olovga yaqin kelganda yoqish va soploni olov tomon qaratish kerak.<br><br><b>Xavfsizlik:</b> suv va elektronika — xavfli qo'shni. Idish orqada, Arduino o'rtada, shlang esa platalar ustidan o'tmaydi.",
    quiz: { q: "Nima uchun nasosni Arduino piniga to'g'ridan-to'g'ri ulab bo'lmaydi?", a: ["Nasos 12 V da ishlaydi", "Nasos 300–500 mA tok tortadi, Arduino pini esa 40 mA dan ko'p bera olmaydi", "Arduino suvdan qo'rqadi"], ok: 1, why: "Pin faqat boshqaruv signali beradi. Katta tokni rele yoki MOSFET batareyadan nasosga o'tkazadi." }
  },
  sensor: {
    title: '📡 Sensorlar va boshqaruv', text: "Arduino, 3 ta olov sensori, ultratovush sensori, buzzer/LED va quvvat kalitini o'rnating.",
    info: "<b>Olovni qanday «ko'radi»?</b> Olov ko'p <b>infraqizil</b> nur (760–1100 nm) chiqaradi. Sensordagi qora fotodiod faqat shu nurni sezadi. Olov qancha yaqin va kuchli bo'lsa, analog chiqish (AO) shuncha <b>kichik</b>: ≈ 1000 (olov yo'q) → 50 (juda yaqin).<br><br>Uchta sensor taqqoslanadi: chap kichikroq bo'lsa — olov chapda.",
    quiz: { q: "Sensorlar: chap = 420, markaz = 610, o'ng = 980. Robot nima qilishi kerak?", a: ["Oldinga yurish", "Chapga burilish", "O'ngga burilish"], ok: 1, why: "Eng kichik qiymat — chap sensorda, demak olov chap tomonda. Markaziy sensor eng kichik bo'lguncha chapga buriladi, keyin oldinga yuradi." }
  }
};

export class AssemblyMode {
  constructor(ctx) { this.ctx = ctx; this.tw = new Tweens(); this.inited = false; }
  init() {
    const { scene } = workbenchScene({ size: 0.5, color: 0x7a2e1f, bg: 0xf1ece8 });
    this.scene = scene;
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.01, 20);
    this.camera.position.set(0.25, 0.72, 0.98);
    this.robot = makeRobot(); scene.add(this.robot);
    setNozzle(this.robot, 90);
    this.ray = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.inited = true;
  }
  parts() { return this.robot.userData.parts; }
  setStep(key) {
    this.key = key; this.tw.list.length = 0; this.busy = false; this.anim = false;
    placeRobot(this.robot, key, this.ctx.state.done);
    this.selected = null; this.renderPanel();
  }
  pending() { return this.parts().filter(p => p.userData.step === this.key && !p.userData.assembled); }

  async assemble(p) {
    if (p.userData.assembled || this.anim) return;
    const par = p.userData.parentObj;
    if (par && !par.userData.assembled) { toast(`Avval «${par.userData.label}» ni o'rnating — «${p.userData.label}» unga mahkamlanadi.`, 'warn'); this.selected = par; this.renderPanel(); return; }
    this.anim = true;
    const host = par || this.robot; host.updateMatrixWorld(true);
    const m = new THREE.Matrix4().compose(p.userData.final.pos, p.userData.final.quat, new THREE.Vector3(1, 1, 1));
    const world = host.matrixWorld.clone().multiply(m);
    const toP = new THREE.Vector3(), toQ = new THREE.Quaternion(); world.decompose(toP, toQ, new THREE.Vector3());
    const from = p.position.clone(), fromQ = p.quaternion.clone();
    sfx.whoosh();
    await this.tw.add(0.6, k => { const e = easeInOut(k); p.position.lerpVectors(from, toP, e); p.position.y += Math.sin(k * Math.PI) * 0.1; p.quaternion.slerpQuaternions(fromQ, toQ, e); });
    host.add(p); p.position.copy(p.userData.final.pos); p.quaternion.copy(p.userData.final.quat);
    p.userData.assembled = true; this.anim = false;
    if (/rama|motor|qavat|servo|drayver|Arduino/i.test(p.userData.label)) sfx.screw(); else sfx.place();
    if (!this.pending().length) {
      this.ctx.state.markDone(this.key);
      if (this.key === 'sensor') this.robot.userData.wires.visible = true;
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
    const st = STEPS[this.key], L = this.left; L.innerHTML = '';
    const idx = STEP_ORDER.indexOf(this.key);
    L.append(el('div', { class: 'step-head' }, el('span', { class: 'num' }, `${idx + 1} / 6`), el('h3', { style: 'margin:0' }, st.title)), el('p', {}, st.text));
    const list = this.parts().filter(p => p.userData.step === this.key), nextP = list.find(p => !p.userData.assembled);
    L.append(el('ul', { class: 'task-list' }, ...list.map(p => el('li', { class: p.userData.assembled ? 'done' : p === nextP ? 'now' : '', style: 'cursor:pointer', onclick: () => { this.selected = p; if (!p.userData.assembled && !this.busy) this.assemble(p); else this.renderPanel(); } }, p.userData.label))));
    const done = !this.pending().length;
    L.append(el('div', { style: 'display:flex;gap:8px' }, done ? el('button', { class: 'btn', onclick: () => this.ctx.go(STEP_ORDER[idx + 1]) }, 'Keyingi qadam →') : el('button', { class: 'btn', onclick: () => this.assembleAll() }, "🔧 Hammasini yig'ish")));
    const sel = this.selected || nextP;
    if (sel) L.append(el('div', { class: 'info-box', html: `<b>${sel.userData.label}</b><br>${sel.userData.info}` }));
    L.append(el('div', { class: 'info-box', html: '💡 ' + st.info }));
    const q = st.quiz, res = el('p', { class: 'small' });
    const box = el('div', { class: 'info-box', style: 'border-color:#fb923c;background:rgba(251,146,60,.07)' }, el('b', {}, '❓ Savol: '), q.q);
    q.a.forEach((a, i) => box.append(el('button', { class: 'btn ghost sm', style: 'display:block;width:100%;text-align:left;margin-top:6px', onclick: () => { if (i === q.ok) { res.innerHTML = "✅ To'g'ri! " + q.why; sfx.success(); } else { res.innerHTML = "❌ Noto'g'ri, yana o'ylang."; sfx.error(); } } }, a)));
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
    if (click && o) { this.selected = o; if (o.userData.step === this.key && !o.userData.assembled && !this.busy) this.assemble(o); else this.renderPanel(); }
  }
  enter(key) {
    if (!this.inited) this.init();
    this.left = el('div', { class: 'panel left' }); this.ctx.stage.append(this.left);
    this.ctx.canvas.style.display = '';
    this.controls = orbit(this.camera, this.ctx.canvas, new THREE.Vector3(0, 0.06, 0.08));
    this.controls.minDistance = 0.2; this.controls.maxDistance = 2;
    const c = this.ctx.canvas;
    this._mv = e => this.pick(e, false); this._dn = e => { this.down = [e.clientX, e.clientY]; };
    this._up = e => { if (this.down && Math.hypot(e.clientX - this.down[0], e.clientY - this.down[1]) < 5) this.pick(e, true); };
    c.addEventListener('pointermove', this._mv); c.addEventListener('pointerdown', this._dn); c.addEventListener('pointerup', this._up);
    $('#hint').textContent = 'Qismlarni bosing · sichqoncha bilan aylantiring';
    this.setStep(key);
  }
  exit() {
    const c = this.ctx.canvas;
    c.removeEventListener('pointermove', this._mv); c.removeEventListener('pointerdown', this._dn); c.removeEventListener('pointerup', this._up);
    this.controls.dispose(); this.left.remove(); c.style.cursor = ''; this.busy = false; this.anim = false; this.tw.list.length = 0; $('#hint').textContent = '';
  }
  update(dt) { this.tw.update(dt); this.controls.update(); }
}
