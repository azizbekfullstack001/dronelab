import { makeRenderer, fitRenderer } from '../common/scene3d.js';
import { viewPill } from '../common/vpill.js';
import { $, $$, muteButton } from '../common/ui.js';
import { AssemblyMode } from './assembly.js';
import { WiringMode } from './wiring.js';
import { CalibMode } from './calib.js';
import { CodeMode } from './code.js';
import { RunMode } from './run.js';

const canvas = $('#canvas');
const renderer = makeRenderer(canvas);
$('#muteSlot').append(muteButton());

const json = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export const state = {
  get wiring() { return json('sortlab.wiring'); }, set wiring(v) { localStorage.setItem('sortlab.wiring', JSON.stringify(v)); },
  get calib() { return json('sortlab.calib'); }, set calib(v) { localStorage.setItem('sortlab.calib', JSON.stringify(v)); },
  get code() { return localStorage.getItem('sortlab.code'); }, set code(v) { localStorage.setItem('sortlab.code', v); },
  get done() { return json('sortlab.done') || {}; },
  markDone(k) { const d = state.done; d[k] = true; localStorage.setItem('sortlab.done', JSON.stringify(d)); refreshTabs(); dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'sort', ids: [k] } })); }
};

const ctx = { renderer, canvas, stage: $('#stage'), state, go: m => setMode(m) };
const assembly = new AssemblyMode(ctx);
const modes = { konveyer: assembly, qol: assembly, elektronika: assembly, ulash: new WiringMode(ctx), kalibr: new CalibMode(ctx), kod: new CodeMode(ctx), ishga: new RunMode(ctx) };
window.__sort = modes; // o'qituvchi/debug uchun
const titles = {
  konveyer: "Konveyerni yig'ish", qol: "Robot qo'lni yig'ish", elektronika: 'Sensorlar va elektronika', ulash: 'Simlarni ulash',
  kalibr: "Qo'lni kalibrlash", kod: 'Kodni 0 dan yozish', ishga: 'Ishga tushirish va statistika'
};
let current = null, currentKey = null;

function refreshTabs() {
  const d = state.done;
  $$('#stepper .tab').forEach(t => { t.classList.toggle('active', t.dataset.mode === currentKey); t.classList.toggle('done', !!d[t.dataset.mode]); });
}
function setMode(key) {
  if (key === currentKey) return;
  const prev = current;
  if (prev && prev !== modes[key]) prev.exit();
  currentKey = key; current = modes[key];
  $('#modeTitle').textContent = titles[key];
  history.replaceState(null, '', '#' + key);
  refreshTabs();
  if (prev === current && current.setStep) current.setStep(key); else current.enter(key);
}
$$('#stepper .tab').forEach(t => t.onclick = () => setMode(t.dataset.mode));
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (modes[h]) setMode(h); });
setMode(modes[location.hash.slice(1)] ? location.hash.slice(1) : 'konveyer');

let last = performance.now();
const pill = viewPill(ctx.stage);
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (current) {
    current.update && current.update(dt); pill.sync(current, canvas.style.display !== 'none');
    if (current.camera && current.scene && canvas.style.display !== 'none') { fitRenderer(renderer, current.camera); renderer.render(current.scene, current.camera); }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
