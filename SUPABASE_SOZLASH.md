# Supabase ni ulash (5 daqiqa)

Hozir sayt **demo rejimda**: hisoblar va xonalar faqat shu brauzerda saqlanadi. Hamma qurilmalarda ishlashi uchun Supabase ni ulang.

1. https://supabase.com da bepul loyiha yarating (Project name: `muhandislik-lab`, parol va region tanlang).
2. Chap menyudan **SQL Editor → New query** oching, `supabase/schema.sql` faylining **to'liq** matnini joylab, **RUN** bosing. «Success» chiqishi kerak.
3. **Project Settings → API** sahifasidan ikkita narsani nusxalang:
   - **Project URL** (masalan `https://abcd1234.supabase.co`)
   - **anon public** kalit (uzun matn). `service_role` kalitini hech qayerga qo'ymang!
4. `js/common/config.js` faylini oching va yozing:
   ```js
   export const SUPABASE_URL = 'https://abcd1234.supabase.co';
   export const SUPABASE_ANON_KEY = 'eyJ...';
   ```
5. **Project Settings → Realtime** (yoki Realtime → Settings) da «Allow public access» yoqilganini tekshiring (odatda yoqilgan).
6. `powershell -ExecutionPolicy Bypass -File tools\make-deploy.ps1` bilan `deploy/` ni qayta yig'ing va Netlify'ga yuklang.

## Qanday ishlaydi
- Ro'yxatdan o'tish: nickname (3–20 ta kichik lotin harf, raqam, `_`) + parol. Nickname takrorlanmaydi. Parol serverda bcrypt bilan shifrlanadi.
- «Meni eslab qol» belgilansa, brauzer kirish tokenini saqlaydi (parolning o'zini emas) va keyingi safar avtomatik kiradi.
- Xona: laboratoriyada **Xona** tugmasi → «Yangi xona» → havolani do'stga yuboring yoki nickname bo'yicha taklif qiling. Do'st havolani ochsa, kirish so'raladi va xonaga ulanadi.
- Sxema, tarmoq, OXU 3D va VR sxema laboratoriyalarida o'zgarishlar real vaqtda uzatiladi; 3D laboratoriyalarda ikkala avatar ham ko'rinadi.
