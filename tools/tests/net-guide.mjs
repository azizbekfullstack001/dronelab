// Qo'llanmadagi har bir buyruq haqiqiy qurilmada bajariladi: node tools/tests/net-guide.mjs
import { S, T, D, dev, pc, wire, conf, run, mod, cli, term, done, SKU, http } from './helper.mjs';
import { SKUS } from './lists.mjs';
import { guideOf, guideKey } from '../../js/net/guide.js';
const BAD = /^% (?!NOTE|Generating|The key|Access VLAN|Key pair)|% ?(Invalid|Incomplete|Ambig|Unrecog|Bad|Error)|rejected|not enabled|overlaps|undefined|ERROR/im;
const play = (n, code) => { const c = cli(n); D(n)._o = ''; c.mode = 'user'; for (const l of code.split('\n')) { if (l.trim() || c.asking) c.exec(l); } const o = D(n)._o.replace(/#(send|recv) errors \d+/g, ''); c.asking = null; c.mode = 'priv'; return o; };
for (const k of SKUS.all) T('Qo\'llanma: ' + k, ck => {
  const d = dev('X', k); if (/PT-Empty$/.test(k)) { mod('X', 'PT-ROUTER-NM-1CFE'); mod('X', 'PT-ROUTER-NM-1CFE'); } if (k === 'PT-Empty-S') for (let i = 0; i < 6; i++) mod('X', 'PT-SWITCH-NM-1CFE');
  for (const L of ['uz', 'en', 'ru']) { const g = guideOf(d, L); ck(L + ' matn bor', !!g && !!g.what && g.cable.concat(g.steps).every(Boolean)); if (L !== 'uz') continue; let R = null;
    for (const c of g.cmds) {
      if (c.on === 'self') { const o = play('X', 'enable\n' + c.code.replace(/^enable\n/, '')); ck(`${c.t}: ${(o.match(BAD) || [''])[0]} ${(o.match(/.*\n.*% ?(Invalid|Incomplete).*\n?.*/) || [''])[0]}`, !BAD.test(o)); }
      else if (c.on === 'js') { d.prog.lang = 'js'; d.prog.code = c.code; d.progRun(); run(1); ck(c.t + ': ' + d.prog.out, d.thingRunning()); d.progStop(); }
      else if (['router', 'switch', 'serial'].includes(c.on)) { R = R || dev('R', c.on === 'switch' ? '2960' : '2911'); if (c.on === 'serial') mod('R', 'HWIC-2T'); const o = play('R', 'enable\n' + c.code); ck(`${c.t} (${c.on})`, !/% ?(Invalid|Incomplete|Ambig)/.test(o)); }
    } }
});
T('Server + kompyuter: qo\'llanmadagi FTP va tarmoq buyruqlari', ck => { dev('SW', '2960'); pc('S', '192.168.1.100', '192.168.1.1', undefined, 'Server'); pc('P', '192.168.1.10', '192.168.1.1'); dev('R', '2911'); wire('S', undefined, 'SW', 'f0/1'); wire('P', undefined, 'SW', 'f0/2'); wire('R', 'g0/0', 'SW', 'g0/1'); conf('R', 'int g0/0; ip address 192.168.1.1 255.255.255.0; no shut'); run(); const g = guideOf(D('S')), c = g.cmds.find(x => x.on === 'pc').code.split('\n'); const t = term('P', c[0].split(' ')[1], 'ftp'); t.type(...c.slice(1)); ck('FTP misoli', D('S').services.ftp.files.some(f => f.name === 'sampleFile.txt') && t.closed); play('R', 'enable\n' + g.cmds[0].code); run(4); ck('TFTP misoli', D('S').services.tftp.files.some(f => f.name === 'R1-zaxira')); });
done();
