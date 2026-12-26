// js/common/tasks.js dagi katalogni supabase/tanga_reyting_admin.sql ichiga yozadi: node tools/make-tasks-sql.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { LABS, finishOf } from '../js/common/tasks.js';
const f = new URL('../supabase/tanga_reyting_admin.sql', import.meta.url), rows = [];
for (const [lab, L] of Object.entries(LABS)) L.tasks.forEach((t, i) => rows.push(`('${lab}','${t.id}','${t.kind}',${t.coins},${i + 1},${finishOf(lab).includes(t.id)})`));
const lines = []; for (let i = 0; i < rows.length; i += 6) lines.push('  ' + rows.slice(i, i + 6).join(', '));
const sql = `-- TASKS-BEGIN\ndelete from public.tasks;\ninsert into public.tasks(lab, task, kind, coins, ord, fin) values\n${lines.join(',\n')};\n-- TASKS-END`;
const src = readFileSync(f, 'utf8'); writeFileSync(f, src.replace(/-- TASKS-BEGIN[\s\S]*?-- TASKS-END/, () => sql)); console.log(rows.length, 'ta vazifa yozildi');
