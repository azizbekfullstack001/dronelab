# Yuklab olinadigan modellar va harakatlar ro'yxati

Yuklab olganlaringizni shu papkalarga qo'ying (papkalar yo'q bo'lsa — yarating):

```
dronelab/models/anim/      ← Mixamo harakatlari (.fbx)
dronelab/models/devices/   ← tarmoq qurilmalari (.glb)
dronelab/models/tools/     ← asboblar (.glb)
```

Har bir yuklangan fayl uchun `dronelab/models/SOURCES.txt` ga bitta qator yozing:
`fayl nomi | sahifa havolasi | muallif | litsenziya`. CC BY litsenziyasida muallifni saytda ko'rsatish majburiy.

---

## 1. Inson harakatlari — Mixamo (bepul)

1. https://www.mixamo.com ga Adobe akkaunti bilan kiring (bepul ro'yxatdan o'tish mumkin).
2. Chap tomondan **Characters** → **Y Bot** ni tanlang (bizning Human3D modeli ham aynan shu skeletda, harakatlar unga mos tushadi).
3. **Animations** bo'limida quyidagilarni qidiring. Har birini oching va **Download** bosib, shu sozlamalar bilan yuklang:
   - Format: **FBX Binary (.fbx)**
   - Skin: **Without Skin**
   - Frames per second: **30**
   - Keyframe Reduction: **none**
4. Yurish turidagi harakatlarda o'ng paneldagi **In Place** belgisini albatta yoqing (aks holda odam o'zi oldinga ketib qoladi).

| № | Mixamo'da qidiring | In Place | Fayl nomi |
|---|---|---|---|
| 1 | Breathing Idle | — | `idle.fbx` |
| 2 | Walking | ha | `walk.fbx` |
| 3 | Running | ha | `run.fbx` |
| 4 | Walking Backwards | ha | `walk-back.fbx` |
| 5 | Left Strafe Walking | ha | `strafe-left.fbx` |
| 6 | Right Strafe Walking | ha | `strafe-right.fbx` |
| 7 | Left Turn | — | `turn-left.fbx` |
| 8 | Right Turn | — | `turn-right.fbx` |
| 9 | Jump | — | `jump.fbx` |
| 10 | Picking Up Object (stoldan olish) | — | `pick-up.fbx` |
| 11 | Box Idle (quti ushlab turish) | — | `box-idle.fbx` |
| 12 | qidiruv: **box walk** — qutini ko'tarib yurish | ha | `box-walk.fbx` |
| 13 | qidiruv: **put down** — qutini qo'yish | — | `box-put.fbx` |
| 14 | Typing (klaviaturada yozish) | — | `typing.fbx` |
| 15 | Stand To Sit | — | `sit-down.fbx` |
| 16 | Sitting Idle | — | `sit-idle.fbx` |
| 17 | Sit To Stand | — | `stand-up.fbx` |
| 18 | qidiruv: **button pushing** — devordagi tugma/port | — | `press.fbx` |
| 19 | qidiruv: **kneel** — cho'kkalab pastki qurilma bilan ishlash (3 ta: tushish, turish, ko'tarilish) | — | `kneel-down.fbx`, `kneel-idle.fbx`, `kneel-up.fbx` |
| 20 | qidiruv: **fixing** yoki **working** — tik turib qo'l bilan ishlash (vint burash o'rnida) | — | `work.fbx` |

Nomi biroz farq qilsa — eng o'xshashini tanlang, fayl nomini jadvaldagidek qo'ying.

---

## 2. Tarmoq qurilmalari — Sketchfab

1. https://sketchfab.com ga kiring (bepul akkaunt).
2. Qidiruvda filtrlarni yoqing: **Downloadable**, litsenziya **CC BY** yoki **CC0**.
3. Modelni oching → **Download 3D Model** → **glTF Binary (.glb)** ni tanlang.
4. Iloji bo'lsa: old panelidagi portlari ko'rinadigan, hajmi 30 MB dan kichik model.

| № | Qidiruv so'zi | Fayl nomi |
|---|---|---|
| 1 | Cisco Catalyst 2960 (yoki boshqa 24 portli switch) | `switch-24.glb` |
| 2 | Cisco 1941 / Cisco 2811 router | `router.glb` |
| 3 | Dell PowerEdge R610 / 1U rack server | `server-1u.glb` |
| 4 | 2U rack server | `server-2u.glb` |
| 5 | server rack 42U (eshikli shkaf) | `rack-42u.glb` |
| 6 | patch panel 24 port | `patch-panel.glb` |
| 7 | network hub / 8 port switch (stol ustidagi) | `hub-8.glb` |
| 8 | Cisco ASA 5506 / firewall | `firewall.glb` |
| 9 | wifi access point (shiftga o'rnatiladigan) | `access-point.glb` |
| 10 | RJ45 connector / ethernet cable | `rj45.glb` |
| 11 | UPS rack | `ups.glb` |
| 12 | desktop PC / monitor (ixtiyoriy) | `pc.glb` |

---

## 3. Asboblar — Sketchfab yoki Poly Haven

Poly Haven (https://polyhaven.com/models) — hammasi CC0, akkauntsiz yuklanadi (format: glTF).

| № | Qidiruv so'zi | Fayl nomi |
|---|---|---|
| 1 | screwdriver (krestli) | `screwdriver.glb` |
| 2 | cordless drill | `drill.glb` |
| 3 | pliers | `pliers.glb` |
| 4 | F clamp / C clamp | `clamp.glb` |
| 5 | RJ45 crimping tool | `crimper.glb` |
| 6 | toolbox | `toolbox.glb` |

---

## Keyin nima bo'ladi

Fayllar papkaga tushgach men:
- Mixamo harakatlarini Human3D modeliga ulayman: yurish, burilish, sakrash, quti ko'tarish, o'tirish — hammasi yozib olingan haqiqiy harakat bilan; mening kodim faqat qo'lni aniq nuqtaga (port, vint) yetkazadi;
- qurilma modellarini haqiqiy o'lchamda (19 dyuym, 1U = 4.45 sm) shkafga joylab, portlarini kabel ulash paneliga bog'layman;
- asboblarni qo'l suyagiga biriktiraman;
- mualliflarni saytda ko'rsataman.
