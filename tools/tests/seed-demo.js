// Demo bazaga (faqat ?demo=1) sinov foydalanuvchilari va tangalar: const m = await import('/tools/tests/seed-demo.js'); m.seed()
import { sandbox } from '/js/common/supa.js'; import { LABS, LAB_KEYS } from '/js/common/tasks.js';
export function seed(n = 28) {
  if (!sandbox) return 'faqat ?demo=1'; const K = 'demo.sandbox', d = JSON.parse(localStorage.getItem(K)); d.awards = d.awards || {}; const names = ['Dilnoza Karimova', 'Jasur Aliyev', 'Malika Yusupova', 'Sardor Rahimov', 'Nodira Saidova', 'Bekzod Tursunov', 'Kamola Ergasheva', 'Otabek Nazarov', 'Shahzoda Qodirova', 'Ulug\'bek Hamidov']; let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, now = Date.now();
  for (let i = 0; i < n; i++) { const k = names[i % names.length].split(' ')[0].toLowerCase().replace(/\W/g, '') + (i + 1); d.users[k] = { pass: 'x', role: i === 2 ? 'teacher' : 'user', deny: i % 9 === 4 ? ['rooms'] : [], mult: i === 5 ? 2 : 1, badge: i === 1 ? 'Oy talabasi' : null, name: i % 3 ? names[i % names.length] : null, grp: ['KT-21', 'KT-22', 'AX-11'][i % 3], created: now - rnd() * 60 * 864e5, seen: now - rnd() ** 3 * 9 * 864e5, blocked: i === 7, reason: i === 7 ? 'Boshqalarga xalaqit berdi' : null };
    const a = d.awards[k] = []; for (const l of LAB_KEYS) { const m = Math.floor(rnd() * rnd() * 1.6 * LABS[l].tasks.length); LABS[l].tasks.slice(0, m).forEach(t => a.push({ l, t: t.id, c: t.coins, at: now - rnd() ** 2 * 40 * 864e5 })); } a.sort((x, y) => x.at - y.at); }
  localStorage.setItem(K, JSON.stringify(d)); return Object.keys(d.users).length;
}
