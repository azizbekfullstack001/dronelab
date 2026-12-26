import { makeRenderer, fitRenderer } from '../common/scene3d.js';
import { viewPill } from '../common/vpill.js';
import { $, $$, muteButton } from '../common/ui.js';
import { AssemblyMode } from './assembly.js';
import { WiringMode } from './wiring.js';
import { CodeMode } from './code.js';
import { RunMode } from './run.js';

const canvas = $('#canvas');
const renderer = makeRenderer(canvas);
$('#muteSlot').append(muteButton());

const json = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export const state = {
  get wiring() { return json('firelab.wiring'); }, set wiring(v) { localStorage.setItem('firelab.wiring', JSON.stringify(v)); },
  get code() { return localStorage.getItem('firelab.code'); }, set code(v) { localStorage.setItem('firelab.code', v); },
  get done() { return json('firelab.done') || {}; },
  markDone(k) { const d = state.done; d[k] = true; localStorage.setItem('firelab.done', JSON.stringify(d)); refreshTabs(); dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'fire', ids: [k] } })); }
};

const ctx = { renderer, canvas, stage: $('#stage'), state, go: m => setMode(m) };
const assembly = new AssemblyMode(ctx);
const modes = { shassi: assembly, suv: assembly, sensor: assembly, ulash: new WiringMode(ctx), kod: new CodeMode(ctx), ishga: new RunMode(ctx) };
window.__fire = modes; // o'qituvchi/debug uchun
const titles = {
  shassi: "Shassini yig'ish", suv: "O't o'chirish tizimi", sensor: 'Sensorlar va boshqaruv', ulash: 'Simlarni ulash',
  kod: 'Kodni 0 dan yozish', ishga: 'Xonada sinov va statistika'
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
setMode(modes[location.hash.slice(1)] ? location.hash.slice(1) : 'shassi');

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
