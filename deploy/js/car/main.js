import * as THREE from 'three';
import { viewPill } from '../common/vpill.js';
import { makeRenderer, fitRenderer } from '../common/scene3d.js';
import { $, $$, muteButton } from '../common/ui.js';
import { AssemblyMode } from './assembly.js';
import { WiringMode } from './wiring.js';
import { CodeMode } from './code.js';
import { DriveMode } from './drive.js';

const canvas = $('#canvas');
const renderer = makeRenderer(canvas);
$('#muteSlot').append(muteButton());

export const state = {
  get wiring() { try { return JSON.parse(localStorage.getItem('carlab.wiring')); } catch { return null; } },
  set wiring(v) { localStorage.setItem('carlab.wiring', JSON.stringify(v)); },
  get code() { return localStorage.getItem('carlab.code'); },
  set code(v) { localStorage.setItem('carlab.code', v); },
  get done() { try { return JSON.parse(localStorage.getItem('carlab.done') || '{}'); } catch { return {}; } },
  markDone(k) { const d = state.done; d[k] = true; localStorage.setItem('carlab.done', JSON.stringify(d)); refreshTabs(); dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'car', ids: [k] } })); }
};

const ctx = { renderer, canvas, stage: $('#stage'), state, go: m => setMode(m) };
const assembly = new AssemblyMode(ctx);
const modes = { parts: assembly, motors: assembly, decks: assembly, power: assembly, wiring: new WiringMode(ctx), code: new CodeMode(ctx), drive: new DriveMode(ctx) };
const titles = {
  parts: 'Qismlar — robot nimalardan iborat?', motors: 'Motorlar va g\'ildiraklar', decks: 'Paluba va elektronika', power: 'Quvvat manbai',
  wiring: 'Simlarni ulash', code: 'Arduino dasturi', drive: 'Sinov maydoni'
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
setMode(modes[location.hash.slice(1)] ? location.hash.slice(1) : 'parts');

let last = performance.now();
const pill = viewPill(ctx.stage);
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (current) {
    current.update && current.update(dt); pill.sync(current, canvas.style.display !== 'none');
    if (current.camera && current.scene) { fitRenderer(renderer, current.camera); renderer.render(current.scene, current.camera); }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
