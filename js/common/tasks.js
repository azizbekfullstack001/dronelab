// Tanga beriladigan barcha vazifalar katalogi — yagona manba. Bazadagi public.tasks jadvali shu fayldan yasaladi:
//   node tools/make-tasks-sql.mjs   (vazifa qo'shilsa yoki tanga o'zgarsa qayta ishga tushiring va SQL ni Supabase da RUN qiling)
// Tanga miqdorini server jadvaldan oladi: brauzer faqat «shu vazifa bajarildi» deydi, qancha berishni hal qilmaydi.
// kind: step — bitta qadam, stage — bosqich, lesson — tugallangan amaliy ish, game — o'yin darajasi
const s = (id, kind, coins, title) => ({ id, kind, coins, title });
const steps = (id, n, coins = 5) => Array.from({ length: n }, (_, i) => s(`${id}.${i + 1}`, 'step', coins, null));
const work = (id, n, coins, title) => [...steps(id, n), s(id, 'lesson', coins, title)];

export const LABS = {
  oxu: { name: ['VR tarmoq laboratoriyasi', 'VR network lab', 'VR-лаборатория сетей'], page: 'classroom.html', tasks: [
    ...work('L1', 6, 40, ["Ikki kompyuterni to'g'ridan-to'g'ri ulash", 'Connect two computers directly', 'Прямое соединение двух компьютеров']),
    ...work('L2', 6, 40, ['Switch orqali lokal tarmoq (LAN)', 'Local network through a switch (LAN)', 'Локальная сеть через коммутатор (LAN)']),
    ...work('LSW', 10, 60, ['Switchni boshqarish asoslari (Cisco IOS)', 'Switch management basics (Cisco IOS)', 'Основы управления коммутатором (Cisco IOS)']),
    ...work('L3', 3, 40, ['LAN da xabar va fayl almashish', 'Messages and files over the LAN', 'Сообщения и файлы в локальной сети']),
    ...work('L4', 5, 50, ['Server xonasiga kabel tortish', 'Run a cable to the server room', 'Прокладка кабеля в серверную']),
    ...work('L5', 7, 60, ['Switchni konsol orqali sozlash va VLAN', 'Console setup and VLANs', 'Настройка через консоль и VLAN']),
    ...work('L6', 6, 60, ['Ikki xona orasida VLAN: trunk', 'VLANs between two rooms: trunk', 'VLAN между двумя комнатами: trunk']),
    ...work('L7', 7, 80, ['Server xonasini noldan qurish', 'Build a server room from scratch', 'Серверная с нуля']),
    ...work('L9', 6, 80, ["Qavatlararo tarmoq: 1-qavatni server xonasiga ulash", 'Between floors: link floor 1 to the server room', 'Между этажами: 1-й этаж и серверная']),
    ...work('L8', 7, 80, ["Serverni 0 dan yig'ish", 'Build a server from scratch', 'Сборка сервера с нуля']),
    ...work('L11', 8, 80, ['Rozetka montaji va internet', 'Wall outlet and internet', 'Монтаж розетки и интернет']),
    ...work('L10', 7, 90, ["Videokuzatuv: kamera o'rnatish va yozib olish", 'Video surveillance: install a camera and record it', 'Видеонаблюдение: установка камеры и запись']),
    // amaliy bonuslar: erkin ishning natijasi tarmoq holatidan tekshiriladi (js/oxu/bonus.js)
    ...[['b-mount', 15, "Birinchi jihozni shkafga mahkamlash", 'Fasten the first device in the rack', 'Закрепить первое устройство в шкафу'], ['b-core', 40, "Router, kommutator va serverni o'rnatish", 'Mount a router, a switch and a server', 'Установить роутер, коммутатор и сервер'],
      ['b-power', 25, "Shkafni quvvat bilan ta'minlash: UPS va PDU", 'Power the rack: UPS and PDU', 'Питание шкафа: ИБП и PDU'], ['b-tidy', 20, 'Patch panel va kabel organayzeri', 'Patch panel and cable organiser', 'Патч-панель и кабельный органайзер'],
      ['b-room', 100, 'Server xonasini 0 dan ishga tushirish', 'Get your own server room running', 'Запустить свою серверную с нуля'], ['b-cable1', 10, "Birinchi kabelni to'g'ri ulash", 'First correct cable', 'Первый верно подключённый кабель'],
      ['b-cable5', 30, "Beshta to'g'ri kabel", 'Five correct cables', 'Пять верных кабелей'], ['b-cable12', 60, "O'n ikkita to'g'ri kabel", 'Twelve correct cables', 'Двенадцать верных кабелей'], ['b-floors', 40, "Ikki qavatni kabel bilan bog'lash", 'Link two floors by cable', 'Соединить кабелем два этажа'],
      ['b-ping', 25, "Ikki kompyuter orasida aloqa o'rnatish", 'Get two computers talking', 'Наладить связь двух компьютеров'], ['b-ping4', 50, "To'rt kompyuterli tarmoq", 'A network of four computers', 'Сеть из четырёх компьютеров'],
      ['b-pingfl', 50, 'Boshqa qavatdagi kompyuter bilan aloqa', 'Reach a computer on another floor', 'Связь с компьютером на другом этаже'], ['b-route', 60, 'Router orqali boshqa tarmoqqa chiqish', 'Reach another network through a router', 'Выход в другую сеть через роутер'],
      ['b-wifi', 50, 'Wi-Fi orqali aloqa', 'Communication over Wi-Fi', 'Связь по Wi-Fi'], ['b-name', 20, 'Qurilmaga nom berib, sozlamani saqlash', 'Name a device and save the settings', 'Назвать устройство и сохранить настройки'],
      ['b-dhcp', 40, 'Kompyuterlarga DHCP orqali manzil berish', 'Hand out addresses with DHCP', 'Раздать адреса по DHCP'], ['b-vlan', 50, 'Kompyuterlarni VLAN larga ajratish', 'Split computers into VLANs', 'Разделить компьютеры по VLAN'], ['b-wlc', 80, 'Kontroller boshqaradigan Wi-Fi', 'Controller-managed Wi-Fi', 'Wi-Fi под управлением контроллера']
    ].map(([id, c, ...t]) => s(id, 'stage', c, t)),
    s('crimp-straight', 'step', 15, ["O'z qo'lingiz bilan to'g'ri kabel siqish", 'Crimp a straight-through cable yourself', 'Обжать прямой кабель своими руками']),
    s('crimp-cross', 'step', 15, ["O'z qo'lingiz bilan kesishgan kabel siqish", 'Crimp a crossover cable yourself', 'Обжать перекрёстный кабель своими руками']),
  ] },
  net: { name: ['Tarmoq laboratoriyasi', 'Network lab', 'Лаборатория сетей'], page: 'network.html', tasks: [
    ...work('cable', 4, 40, ['Kabel tayyorlash va fizik ulash', 'Prepare cables and connect devices', 'Подготовка кабеля и подключение']),
    ...work('lan', 5, 40, ['LAN: 2 ta kompyuter va kommutator', 'LAN: two computers and a switch', 'LAN: два компьютера и коммутатор']),
    ...work('console', 5, 40, ['Konsol orqali routerni sozlash', 'Set up a router over the console', 'Настройка роутера через консоль']),
    ...work('router', 7, 50, ["Router: ikki tarmoqni bog'lash", 'Router: connect two networks', 'Роутер: связать две сети']),
    ...work('web', 4, 50, ['DNS va Web-server', 'DNS and web server', 'DNS и веб-сервер']),
    ...work('dhcp', 5, 60, ['DHCP: manzillarni avtomatik tarqatish', 'DHCP: automatic addresses', 'DHCP: автоматическая раздача адресов']),
    ...work('vlan', 6, 60, ["VLAN: tarmoqni bo'laklarga ajratish", 'VLAN: split the network', 'VLAN: разделить сеть']),
    ...work('portsec', 5, 60, ["Port-security: har portga o'z kompyuteri", 'Port security: one computer per port', 'Port-security: свой компьютер на каждый порт']),
    ...work('static', 5, 70, ['Statik marshrutlash: ikki router', 'Static routing: two routers', 'Статическая маршрутизация: два роутера']),
    ...work('roas', 5, 80, ['VLANlararo marshrutlash (router-on-a-stick)', 'Inter-VLAN routing (router on a stick)', 'Маршрутизация между VLAN (router-on-a-stick)']),
  ] },
  vr: { name: ['VR sxema laboratoriyasi', 'VR circuit lab', 'VR-лаборатория схем'], page: 'vrlab.html', tasks: [
    s('place', 'stage', 20, ["Barcha qismlarni o'rnatish", 'Place every part', 'Установить все детали']),
    s('wire', 'stage', 30, ['Barcha simlarni ulash', 'Connect every wire', 'Подключить все провода']),
    s('usb', 'stage', 10, ['Arduinoni USB orqali ulash', 'Plug in the Arduino over USB', 'Подключить Arduino по USB']),
    s('run', 'stage', 40, ['Kodni yozib, sxemani ishga tushirish', 'Write the code and run the circuit', 'Написать код и запустить схему']),
    s('solder', 'lesson', 60, ['Platani kavsharlash', 'Solder the board', 'Пайка платы']),
    ...[1, 3, 5, 10, 20].map((n, i) => s('proj-' + n, 'lesson', 30 + i * 20, [`${n} ta loyihani yig'ish`, n === 1 ? 'Build 1 project' : `Build ${n} projects`, `Собрать проектов: ${n}`])),
  ] },
  circuit: { name: ['Sxema laboratoriyasi', 'Circuit lab', 'Лаборатория схем'], page: 'circuit.html', tasks: [
    ...[1, 3, 5, 10, 15, 20, 30].map((n, i) => s('sim-' + n, 'lesson', 15 + i * 10, [`${n} xil tayyor sxemani ishga tushirish`, n === 1 ? 'Run 1 ready-made circuit' : `Run ${n} different ready-made circuits`, `Запустить разных готовых схем: ${n}`])),
    s('own-1', 'lesson', 40, ["O'z sxemangizni qurib ishga tushirish", 'Build and run your own circuit', 'Собрать и запустить свою схему']),
    s('own-2', 'lesson', 80, ["8 va undan ko'p qismli o'z sxemangiz", 'Your own circuit with 8 or more parts', 'Своя схема из 8 и более деталей']),
  ] },
  drone: { name: ['Dron laboratoriyasi', 'Drone lab', 'Лаборатория дронов'], page: 'drone.html', tasks: [
    s('parts', 'stage', 20, ['Qismlarni tanlash', 'Choose the parts', 'Выбор деталей']), s('frame', 'stage', 20, ["Ramani yig'ish", 'Assemble the frame', 'Сборка рамы']),
    s('motors', 'stage', 20, ["Motorlarni o'rnatish", 'Mount the motors', 'Установка моторов']), s('stack', 'stage', 25, ['Elektronika', 'Electronics', 'Электроника']),
    s('solder', 'stage', 40, ['Kavsharlash', 'Soldering', 'Пайка']), s('close', 'stage', 20, ['Korpusni yopish', 'Close the body', 'Закрыть корпус']),
    s('test', 'stage', 30, ['Tutun sinovi va motorlar', 'Smoke test and motors', 'Дымовой тест и моторы']), s('props', 'stage', 20, ['Propellerlar', 'Propellers', 'Пропеллеры']),
    s('build', 'lesson', 60, ["Dronni to'liq yig'ish", 'Finish the whole drone', 'Полностью собрать дрон']), s('mission', 'lesson', 80, ["Darvozalardan o'tib qo'nish", 'Fly through the gates and land', 'Пролететь ворота и приземлиться']),
  ] },
  car: { name: ['Avto laboratoriyasi', 'Robot car lab', 'Лаборатория авто'], page: 'car.html', tasks: [
    s('parts', 'stage', 10, ['Qismlar bilan tanishish', 'Meet the parts', 'Знакомство с деталями']), s('motors', 'stage', 20, ["Motorlar va g'ildiraklar", 'Motors and wheels', 'Моторы и колёса']),
    s('decks', 'stage', 25, ['Paluba va elektronika', 'Deck and electronics', 'Палуба и электроника']), s('power', 'stage', 20, ['Quvvat manbai', 'Power supply', 'Питание']),
    s('wiring', 'stage', 40, ['Simlarni ulash', 'Wiring', 'Подключение проводов']), s('code', 'stage', 30, ['Arduino dasturi', 'Arduino program', 'Программа Arduino']), s('drive', 'lesson', 70, ["Sinov maydonidan o'tish", 'Complete the test track', 'Пройти испытательную площадку']),
  ] },
  sort: { name: ['Saralash laboratoriyasi', 'Sorting lab', 'Лаборатория сортировки'], page: 'sort.html', tasks: [
    s('konveyer', 'stage', 20, ["Konveyerni yig'ish", 'Build the conveyor', 'Сборка конвейера']), s('qol', 'stage', 25, ["Robot qo'lni yig'ish", 'Build the robot arm', 'Сборка робота-манипулятора']),
    s('elektronika', 'stage', 20, ['Sensorlar va elektronika', 'Sensors and electronics', 'Датчики и электроника']), s('ulash', 'stage', 40, ['Simlarni ulash', 'Wiring', 'Подключение проводов']),
    s('kalibr', 'stage', 30, ["Qo'lni kalibrlash", 'Calibrate the arm', 'Калибровка манипулятора']), s('kod', 'stage', 40, ['Kodni 0 dan yozish', 'Write the code from scratch', 'Код с нуля']), s('ishga', 'lesson', 70, ['Ishga tushirish va statistika', 'Run it and read the statistics', 'Запуск и статистика']),
  ] },
  fire: { name: ["Yong'in laboratoriyasi", 'Fire lab', 'Лаборатория пожаротушения'], page: 'fire.html', tasks: [
    s('shassi', 'stage', 20, ["Shassini yig'ish", 'Build the chassis', 'Сборка шасси']), s('suv', 'stage', 25, ["O't o'chirish tizimi", 'Extinguishing system', 'Система тушения']),
    s('sensor', 'stage', 20, ['Sensorlar va boshqaruv', 'Sensors and control', 'Датчики и управление']), s('ulash', 'stage', 40, ['Simlarni ulash', 'Wiring', 'Подключение проводов']),
    s('kod', 'stage', 40, ['Kodni 0 dan yozish', 'Write the code from scratch', 'Код с нуля']), s('ishga', 'lesson', 70, ['Xonada sinov va statistika', 'Room test and statistics', 'Испытание в комнате и статистика']),
  ] },
  game: { name: ["O'yinlar", 'Games', 'Игры'], page: 'oyinlar.html', tasks: [
    ...[['kabel', ['Kabel ustasi', 'Cable master', 'Мастер кабеля'], 20], ['paket', ["Paket yo'li", 'Packet route', 'Путь пакета'], 25], ['subnet', ['Subnet poygasi', 'Subnet race', 'Гонка подсетей'], 25], ['port', ['Port va protokol', 'Ports and protocols', 'Порты и протоколы'], 20], ['rezistor', ['Rezistor kodi', 'Resistor code', 'Код резистора'], 20]]
      .flatMap(([g, n, c]) => [1, 2, 3].map(l => s(`${g}-${l}`, 'game', c + (l - 1) * 15, [`${n[0]}: ${l}-daraja`, `${n[1]}: level ${l}`, `${n[2]}: уровень ${l}`]))),
  ] },
};
export const LAB_KEYS = Object.keys(LABS);
const IDX = new Map(LAB_KEYS.flatMap(l => LABS[l].tasks.map((t, i) => [l + '/' + t.id, { ...t, ord: i + 1, lab: l }])));
export const taskOf = (lab, id) => IDX.get(lab + '/' + id);
const li = l => l === 'en' ? 1 : l === 'ru' ? 2 : 0;
export const labTitle = (lab, l) => LABS[lab] ? LABS[lab].name[li(l)] : lab;
// qadam (step) nomi: «Amaliy ish nomi, 3-qadam»
export function taskTitle(lab, id, l = 'uz') {
  const t = taskOf(lab, id); if (t && t.title) return t.title[li(l)];
  const m = /^(.+)\.(\d+)$/.exec(id), p = m && taskOf(lab, m[1]); if (p) return p.title[li(l)] + [`, ${m[2]}-qadam`, `, step ${m[2]}`, `, шаг ${m[2]}`][li(l)];
  if (lab === 'bonus') return id.startsWith('kun-') ? ["Kunlik o'yin bonusi", 'Daily game bonus', 'Ежедневный игровой бонус'][li(l)] : ['Administrator bergan tanga', 'Coins from the administrator', 'Монеты от администратора'][li(l)];
  if (/^ov-\d$/.test(id)) return ['3D tanga ovi', '3D coin hunt', '3D-охота за монетами'][li(l)] + [`, ${id[3]}-daraja`, `, level ${id[3]}`, `, уровень ${id[3]}`][li(l)];      // eski o'yin: tangasi hisobda qoladi
  return id;
}
export const mainTasks = lab => LABS[lab].tasks.filter(t => t.kind !== 'step');       // reyting va profil uchun: bosqichlar va amaliy ishlar
// yo'nalish tugagan hisoblanadigan ishlar: hammasi bajarilsa, shu laboratoriyaning nishoni beriladi (SQL: tasks.fin, _medals)
const FIN = { oxu: ['L1', 'L2', 'LSW', 'L3', 'L4', 'L5', 'L6', 'L7', 'L9', 'L8', 'L10'], vr: ['place', 'wire', 'usb', 'run', 'solder', 'proj-5'], circuit: ['sim-10', 'own-1', 'own-2'] };
export const finishOf = lab => FIN[lab] || mainTasks(lab).map(t => t.id);
// daraja: har keyingisi oldingisidan 60 tanga qimmatroq (60, 120, 180, …); SQL dagi _level() bilan bir xil
export const levelAt = l => 30 * l * (l - 1);
export const levelOf = c => Math.floor((1 + Math.sqrt(1 + 2 * Math.max(0, c) / 15)) / 2);
const RANKS = [[1, ['Yangi talaba', 'Newcomer', 'Новичок']], [3, ['Shogird', 'Apprentice', 'Ученик']], [5, ['Montajchi', 'Fitter', 'Монтажник']], [7, ['Texnik', 'Technician', 'Техник']], [9, ['Muhandis', 'Engineer', 'Инженер']], [11, ['Bosh muhandis', 'Lead engineer', 'Ведущий инженер']], [13, ["Tarmoq me'mori", 'Network architect', 'Архитектор сетей']]];
export const rankName = (level, l) => RANKS.filter(r => r[0] <= level).pop()[1][li(l)];
export const TOTAL = LAB_KEYS.reduce((a, l) => a + LABS[l].tasks.reduce((b, t) => b + t.coins, 0), 0);
