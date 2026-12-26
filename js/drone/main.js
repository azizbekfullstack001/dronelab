import * as THREE from 'three';
import { viewPill } from '../common/vpill.js';
import { makeRenderer, fitRenderer } from '../common/scene3d.js';
import { $, $$, muteButton } from '../common/ui.js';
import { BuildMode } from './build.js';
import { DesignMode } from './design.js';
import { FlyMode } from './fly.js';

const canvas = $('#canvas');
const stage = $('#stage');
const renderer = makeRenderer(canvas);
$('#muteSlot').append(muteButton());

const ctx = { renderer, canvas, stage, THREE, go: m => setMode(m) };
const modes = { build: new BuildMode(ctx), design: new DesignMode(ctx), fly: new FlyMode(ctx) };
window.__lab = modes; // o'qituvchi/debug uchun
const titles = { build: "Yig'ish — 5 dyuymli kvadrokopter", design: 'Loyiha lab — o\'z droningizni hisoblang', fly: 'Parvoz — real fizika' };
let current = null, currentKey = null;

function setMode(key) {
  if (key === currentKey) return;
  if (current) current.exit();
  currentKey = key; current = modes[key];
  $$('#stepper .tab').forEach(t => t.classList.toggle('active', t.dataset.mode === key));
  $('#modeTitle').textContent = titles[key];
  location.hash = key;
  current.enter();
}
$$('#stepper .tab').forEach(t => t.onclick = () => setMode(t.dataset.mode));
ctx.markDone = (key, was) => { if (!was) dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'drone', ids: [key] } })); const t = $(`#stepper .tab[data-mode="${key}"]`); t && t.classList.add('done'); };
if (JSON.parse(localStorage.getItem('dronelab.build') || '{}').done) ctx.markDone('build', true);

setMode(['build', 'design', 'fly'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'build');
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (modes[h]) setMode(h); });

let last = performance.now();
const pill = viewPill(stage);
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (current && current.camera) {
    fitRenderer(renderer, current.camera);
    current.update(dt); pill.sync(current, canvas.style.display !== 'none');
    renderer.render(current.scene, current.camera);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
