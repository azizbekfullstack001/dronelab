// Aqlli uy va shahar: xonalar, qurilmalar, ularning uydagi joylari, avtomatika qoidalari va sinovlar. 3D siz, sof ma'lumot.
import { LANG } from '../common/i18n.js';
let last = null;
export const T = (u, e, r) => { const s = LANG === 'en' ? e : LANG === 'ru' ? r : u; last = [s, [u, e, r]]; return s; }, N = a => T(a[0], a[1], a[2]);
export const tri = s => last && last[0] === s ? last[1] : s;          // hozirgina olingan matnning uch tildagi ko'rinishi: jurnal til almashganda ham to'g'ri chiqadi
export const FH = 3;            // qavat balandligi
// xonalar: [x0, x1, z0, z1], qavat, chiroq joyi, derazalar yorug'ligi (0–1)
export const ROOMS = [
  { id: 'hall', L: 0, r: [-1.5, 1.5, -4.5, 4.5], n: ["1-qavat yo'lagi", 'Hall, floor 1', 'Холл, 1 этаж'], sun: 0.35, i: 'door' },
  { id: 'living', L: 0, r: [-7, -1.5, -0.4, 4.5], n: ['Mehmonxona', 'Living room', 'Гостиная'], sun: 0.9, i: 'home' },
  { id: 'kitchen', L: 0, r: [-7, -1.5, -4.5, -0.4], n: ['Oshxona', 'Kitchen', 'Кухня'], sun: 0.8, i: 'gauge' },
  { id: 'tech', L: 0, r: [1.5, 7, -4.5, -0.4], n: ['Qurilmalar xonasi', 'Equipment room', 'Техническая комната'], sun: 0.4, i: 'rack' },
  { id: 'garage', L: 0, r: [1.5, 7, -0.4, 4.5], n: ['Garaj', 'Garage', 'Гараж'], sun: 0.2, i: 'tools' },
  { id: 'hall2', L: 1, r: [-1.5, 1.5, -4.5, 4.5], n: ["2-qavat yo'lagi", 'Hall, floor 2', 'Холл, 2 этаж'], sun: 0.6, i: 'door' },
  { id: 'bed', L: 1, r: [-7, -1.5, -0.4, 4.5], n: ['Yotoqxona', 'Bedroom', 'Спальня'], sun: 0.9, i: 'home' },
  { id: 'bath', L: 1, r: [-7, -1.5, -4.5, -0.4], n: ['Hammom', 'Bathroom', 'Ванная'], sun: 0.4, i: 'wave' },
  { id: 'kids', L: 1, r: [1.5, 7, -4.5, -0.4], n: ['Bolalar xonasi', "Kids' room", 'Детская'], sun: 0.8, i: 'game' },
  { id: 'study', L: 1, r: [1.5, 7, -0.4, 4.5], n: ['Ish xonasi', 'Study', 'Кабинет'], sun: 0.9, i: 'pc' }
];
export const OUT = [{ id: 'roof', L: 2, n: ['Tom', 'Roof', 'Крыша'], i: 'gauge' }, { id: 'yard', L: 0, n: ['Hovli', 'Yard', 'Двор'], i: 'home' }, { id: 'city', L: 0, n: ["Ko'cha", 'Street', 'Улица'], i: 'building' }];
export const roomOf = id => ROOMS.find(r => r.id === id) || OUT.find(r => r.id === id);
export const roomAt = (x, y, z) => { const L = Math.round((y - 0.2) / FH); for (const q of ROOMS) if (q.L === L && x > q.r[0] && x < q.r[1] && z > q.r[2] && z < q.r[3]) return q.id; if (L >= 2 && x > -7.2 && x < 7.2 && z > -4.7 && z < 4.7) return 'roof'; return z > 10 || x > 11 ? 'city' : 'yard'; };

// qurilmalar. g — bo'lim, p — narx (taxminiy, so'm), w — quvvat sarfi (W), s — boshlang'ich holat, c — boshqaruv turi
export const GROUPS = [['hub', ['Markaz', 'Hub', 'Центр'], 'wifi'], ['light', ['Yoritish', 'Lighting', 'Освещение'], 'bulb'], ['climate', ['Iqlim', 'Climate', 'Климат'], 'thermo'], ['safe', ['Xavfsizlik', 'Security', 'Безопасность'], 'shield'], ['home', ['Maishiy', 'Appliances', 'Быт'], 'home'], ['energy', ['Energiya', 'Energy', 'Энергия'], 'bolt'], ['city', ['Shahar', 'City', 'Город'], 'building']];
const K = (g, n, p, w, s, d, o = {}) => ({ g, n, p, w, s, d, ...o });
export const KINDS = {
  router: K('hub', ['Wi-Fi 6 router', 'Wi-Fi 6 router', 'Роутер Wi-Fi 6'], 620000, 9, {}, ['Uydagi hamma qurilmani tarmoqqa ulaydi. Usiz telefon hech narsani ko\'rmaydi.', 'Connects every device in the house. Without it the phone sees nothing.', 'Подключает все устройства дома. Без него телефон ничего не видит.'], { bat: 1 }),
  hub: K('hub', ['Aqlli uy markazi', 'Smart home hub', 'Центр умного дома'], 1150000, 4, {}, ['Zigbee va Matter qurilmalarini boshqaradi, qoidalarni internetsiz ham bajaradi.', 'Runs Zigbee and Matter devices and keeps rules working offline.', 'Управляет устройствами Zigbee и Matter, правила работают и без интернета.'], { bat: 1 }),
  ups: K('hub', ['Zaxira quvvat (UPS)', 'Backup power (UPS)', 'ИБП'], 890000, 3, {}, ["Elektr o'chsa, router va markazni ikki soat ushlab turadi.", 'Keeps the router and the hub alive for two hours in an outage.', 'При отключении света держит роутер и центр два часа.'], { bat: 1 }),
  light: K('light', ['Aqlli shift chirog\'i', 'Smart ceiling light', 'Умный потолочный светильник'], 240000, 24, { on: false, lvl: 100, warm: 1 }, ["Yorug'ligi va rang harorati telefondan sozlanadi.", 'Brightness and colour temperature are set from the phone.', 'Яркость и цветовая температура настраиваются с телефона.'], { c: 'light' }),
  lamp: K('light', ['Aqlli stol chirog\'i', 'Smart lamp', 'Умная лампа'], 180000, 9, { on: false }, ['Tungi mayin yorug\'lik.', 'A soft night light.', 'Мягкий ночной свет.'], { c: 'sw' }),
  led: K('light', ['Rangli LED tasma', 'Colour LED strip', 'Цветная LED-лента'], 210000, 18, { on: false, col: 0 }, ["Televizor ortiga yopishtiriladi, olti rangda yonadi.", 'Sticks behind the TV and glows in six colours.', 'Клеится за телевизором, светится шестью цветами.'], { c: 'led' }),
  curtain: K('light', ['Parda motori', 'Curtain motor', 'Мотор для штор'], 740000, 30, { v: 0 }, ['Pardani telefondan yoki quyosh botganda o\'zi yopadi.', 'Closes the curtain from the phone or at sunset.', 'Закрывает штору с телефона или на закате.'], { c: 'pos' }),
  temp: K('climate', ['Harorat datchigi', 'Temperature sensor', 'Датчик температуры'], 145000, 0, {}, ['Harorat va namlikni o\'lchaydi, batareyada ishlaydi.', 'Measures temperature and humidity, runs on a battery.', 'Измеряет температуру и влажность, работает от батарейки.'], { c: 'temp', bat: 1 }),
  ac: K('climate', ['Konditsioner', 'Air conditioner', 'Кондиционер'], 4900000, 1100, { on: false, t: 23 }, ['Xonani berilgan haroratgacha sovitadi.', 'Cools the room to the set temperature.', 'Охлаждает комнату до заданной температуры.'], { c: 'ac' }),
  boiler: K('climate', ['Isitish qozoni', 'Heating boiler', 'Отопительный котёл'], 6400000, 140, { on: false, t: 22 }, ['Gazda ishlaydi, butun uyni isitadi.', 'Runs on gas and heats the whole house.', 'Работает на газе, греет весь дом.'], { c: 'ac' }),
  humidifier: K('climate', ['Havo namlagich', 'Humidifier', 'Увлажнитель'], 460000, 28, { on: false }, ['Qishda quruq havoni namlaydi.', 'Adds moisture to dry winter air.', 'Увлажняет сухой зимний воздух.'], { c: 'sw' }),
  fan: K('climate', ['Shift ventilyatori', 'Ceiling fan', 'Потолочный вентилятор'], 980000, 55, { speed: 0 }, ['Ikki tezlikda aylanadi, konditsionerdan tejamli.', 'Two speeds, cheaper to run than an air conditioner.', 'Две скорости, экономнее кондиционера.'], { c: 'speed' }),
  window: K('climate', ['Deraza ochgich', 'Window opener', 'Привод окна'], 690000, 20, { open: false }, ['Xonani shamollatadi, yomg\'irda yopiladi.', 'Airs the room and shuts in the rain.', 'Проветривает комнату, закрывается в дождь.'], { c: 'open' }),
  lock: K('safe', ['Aqlli qulf', 'Smart lock', 'Умный замок'], 1650000, 1, { locked: false }, ['Eshik telefon bilan ochiladi va qulflanadi.', 'Opens and locks the door with a phone.', 'Открывает и запирает дверь с телефона.'], { c: 'lock', bat: 1 }),
  bell: K('safe', ['Videoqo\'ng\'iroq', 'Video doorbell', 'Видеозвонок'], 870000, 4, { on: true }, ['Eshik oldidagi odam telefonda ko\'rinadi.', 'Shows who is at the door on the phone.', 'Показывает на телефоне, кто у двери.'], { c: 'cam' }),
  motion: K('safe', ['Harakat datchigi', 'Motion sensor', 'Датчик движения'], 165000, 0, {}, ['Odam o\'tganini sezadi: chiroq yoqish yoki sirena uchun.', 'Notices people: for lights or the siren.', 'Замечает людей: для света или сирены.'], { c: 'sens', bat: 1 }),
  cam: K('safe', ['Hovli kamerasi', 'Yard camera', 'Уличная камера'], 720000, 7, { on: true }, ['Tasvir telefonga jonli keladi.', 'Streams live to the phone.', 'Передаёт видео на телефон.'], { c: 'cam' }),
  smoke: K('safe', ['Tutun datchigi', 'Smoke detector', 'Датчик дыма'], 190000, 0, {}, ["Yong'inni birinchi daqiqada sezadi.", 'Notices a fire within the first minute.', 'Замечает пожар в первую минуту.'], { c: 'sens', bat: 1 }),
  gas: K('safe', ['Gaz jo\'mragi', 'Gas valve', 'Газовый клапан'], 540000, 6, { open: true }, ['Xavf bo\'lsa gazni o\'zi yopadi.', 'Shuts the gas off by itself in danger.', 'При опасности сам перекрывает газ.'], { c: 'open' }),
  leak: K('safe', ['Suv oqishi datchigi', 'Leak sensor', 'Датчик протечки'], 130000, 0, {}, ['Polga suv tekkanda xabar beradi.', 'Warns when water reaches the floor.', 'Сообщает, когда вода попала на пол.'], { c: 'sens', bat: 1 }),
  valve: K('safe', ['Suv jo\'mragi', 'Water valve', 'Водяной клапан'], 520000, 6, { open: true }, ['Suv quvurini masofadan yopadi.', 'Closes the water pipe remotely.', 'Перекрывает воду удалённо.'], { c: 'open' }),
  siren: K('safe', ['Sirena', 'Siren', 'Сирена'], 260000, 12, { on: false }, ['Xavfda butun uyni uyg\'otadi.', 'Wakes the whole house in danger.', 'При опасности разбудит весь дом.'], { c: 'sw', bat: 1 }),
  spr: K('safe', ["O't o'chirish purkagichi", 'Fire sprinkler', 'Спринклер'], 340000, 5, { on: false }, ['Oshxonada olov chiqsa suv sepadi.', 'Sprays water on a kitchen fire.', 'Тушит огонь на кухне водой.'], { c: 'sw', bat: 1 }),
  speaker: K('home', ['Aqlli kolonka', 'Smart speaker', 'Умная колонка'], 640000, 8, { on: false, vol: 5 }, ['Musiqa va ovozli xabarlar.', 'Music and spoken alerts.', 'Музыка и голосовые сообщения.'], { c: 'vol' }),
  tv: K('home', ['Smart televizor', 'Smart TV', 'Смарт-телевизор'], 5200000, 120, { on: false }, ['Kamera tasviri va filmlar.', 'Camera view and films.', 'Изображение с камер и фильмы.'], { c: 'sw' }),
  coffee: K('home', ['Qahva mashinasi', 'Coffee maker', 'Кофемашина'], 1900000, 950, { on: false }, ["Uyg'onishingizga qahva tayyor bo'ladi.", 'Coffee is ready when you wake up.', 'Кофе готов к вашему пробуждению.'], { c: 'sw' }),
  vacuum: K('home', ['Robot changyutgich', 'Robot vacuum', 'Робот-пылесос'], 2800000, 45, { on: false }, ["Siz yo'g'ingizda polni tozalaydi.", 'Cleans the floor while you are away.', 'Убирает пол, пока вас нет.'], { c: 'sw' }),
  washer: K('home', ['Kir yuvish mashinasi', 'Washing machine', 'Стиральная машина'], 4300000, 520, { on: false }, ['Quyosh quvvati ko\'p paytda ishga tushirsa tejaydi.', 'Saves money when run on solar power.', 'Экономит, если запускать от солнца.'], { c: 'sw' }),
  plug: K('home', ['Aqlli rozetka', 'Smart plug', 'Умная розетка'], 95000, 60, { on: false }, ['Oddiy jihozni ham telefondan boshqariladigan qiladi.', 'Makes any appliance controllable from the phone.', 'Делает управляемым любой прибор.'], { c: 'sw' }),
  garage: K('home', ['Garaj darvozasi motori', 'Garage door motor', 'Привод ворот гаража'], 2700000, 250, { open: false }, ['Darvoza mashinadan turib ochiladi.', 'Opens the garage from the car.', 'Открывает гараж прямо из машины.'], { c: 'open' }),
  sprinkler: K('home', ["Maysa sug'orgich", 'Lawn sprinkler', 'Полив газона'], 390000, 15, { on: false }, ["Ertalab o'zi sug'oradi.", 'Waters the lawn in the morning.', 'Сам поливает газон утром.'], { c: 'sw' }),
  yard: K('light', ['Hovli chirog\'i', 'Yard light', 'Дворовый светильник'], 280000, 20, { on: false }, ['Yo\'lakni kechqurun yoritadi.', 'Lights the path in the evening.', 'Освещает дорожку вечером.'], { c: 'sw' }),
  meter: K('energy', ['Aqlli hisoblagich', 'Smart meter', 'Умный счётчик'], 850000, 2, {}, ['Har bir jihoz qancha tok yeganini ko\'rsatadi.', 'Shows how much each appliance uses.', 'Показывает расход каждого прибора.'], { c: 'val' }),
  solar: K('energy', ['Quyosh panellari, 5 kW', 'Solar panels, 5 kW', 'Солнечные панели, 5 кВт'], 31000000, 0, {}, ['Kunduzi uyni bepul tok bilan ta\'minlaydi.', 'Powers the house for free by day.', 'Днём питает дом бесплатно.'], { c: 'val', bat: 1 }),
  wind: K('energy', ['Shamol generatori', 'Wind turbine', 'Ветрогенератор'], 12500000, 0, {}, ['Kechasi ham tok beradi.', 'Makes power at night too.', 'Даёт ток и ночью.'], { c: 'val', bat: 1 }),
  battery: K('energy', ['Uy akkumulyatori, 10 kWh', 'Home battery, 10 kWh', 'Домашний аккумулятор, 10 кВт·ч'], 38000000, 0, {}, ["Kunduzgi ortiqcha tokni kechaga saqlaydi, tok o'chsa uyni ushlab turadi.", 'Stores spare daytime power for the night and outages.', 'Хранит дневную энергию на ночь и на случай отключения.'], { c: 'val', bat: 1 }),
  ev: K('energy', ['Elektromobil quvvatlagichi', 'EV charger', 'Зарядка электромобиля'], 7800000, 3600, { on: false }, ['Mashinani quyosh chiqqanda quvvatlaydi.', 'Charges the car when the sun is up.', 'Заряжает машину, когда светит солнце.'], { c: 'sw' }),
  street: K('city', ["Aqlli ko'cha chirog'i", 'Smart street lamp', 'Умный уличный фонарь'], 3900000, 60, { on: false, auto: true }, ["Qorong'i tushganda o'zi yonadi.", 'Turns on by itself after dark.', 'Сам включается в темноте.'], { c: 'sw' }),
  traffic: K('city', ['Aqlli svetofor', 'Smart traffic light', 'Умный светофор'], 14000000, 80, { on: true, col: 0 }, ["Piyoda kelganda yashilni tezroq yoqadi.", 'Gives pedestrians green sooner.', 'Быстрее даёт зелёный пешеходам.'], { c: 'tl' }),
  parking: K('city', ['Avtoturargoh datchigi', 'Parking sensor', 'Датчик парковки'], 420000, 1, {}, ['Bo\'sh joyni telefonda ko\'rsatadi.', 'Shows free spaces on the phone.', 'Показывает свободные места на телефоне.'], { c: 'sens', bat: 1 }),
  airq: K('city', ['Havo sifati datchigi', 'Air quality sensor', 'Датчик качества воздуха'], 1350000, 3, {}, ['Changni (PM2.5) o\'lchaydi.', 'Measures dust (PM2.5).', 'Измеряет пыль (PM2.5).'], { c: 'val' }),
  citycam: K('city', ["Ko'cha kamerasi", 'Street camera', 'Уличная видеокамера'], 2400000, 12, { on: true }, ["Yo'l harakatini kuzatadi.", 'Watches the traffic.', 'Следит за движением.'], { c: 'cam' }),
  bin: K('city', ['Aqlli chiqindi idishi', 'Smart bin', 'Умная урна'], 980000, 1, {}, ["To'lganini kommunal xizmatga xabar qiladi.", 'Tells the city when it is full.', 'Сообщает службам, что заполнена.'], { c: 'val', bat: 1 })
};
// joylar: [id, qurilma, xona, x, y, z, burilish, qurilma oldida turish joyi (x, z) — bo'lmasa o'zi topiladi]
const PI = Math.PI, U = FH;
export const SLOTS = [
  ['router', 'router', 'tech', 6.72, 1.42, -3.3, -PI / 2], ['hub', 'hub', 'tech', 6.72, 1.42, -2.75, -PI / 2], ['ups', 'ups', 'tech', 6.7, 0.52, -3.05, -PI / 2],
  ['l-hall', 'light', 'hall', -0.55, 2.86, 0.4, 0], ['l-living', 'light', 'living', -4.2, 2.86, 2, 0], ['l-kitchen', 'light', 'kitchen', -4.2, 2.86, -2.4, 0], ['l-tech', 'light', 'tech', 4.2, 2.86, -2.4, 0], ['l-garage', 'light', 'garage', 4.2, 2.86, 2, 0],
  ['l-hall2', 'light', 'hall2', -0.55, U + 2.86, 0.4, 0], ['l-bed', 'light', 'bed', -4.2, U + 2.86, 2, 0], ['l-bath', 'light', 'bath', -4.2, U + 2.86, -2.4, 0], ['l-kids', 'light', 'kids', 4.2, U + 2.86, -2.4, 0], ['l-study', 'light', 'study', 4.2, U + 2.86, 2, 0],
  ['led', 'led', 'living', -4.2, 1.52, -0.3, 0], ['lamp', 'lamp', 'bed', -6.65, U + 0.52, 0.15, 0], ['c-living', 'curtain', 'living', -4.2, 2.42, 4.38, PI], ['c-bed', 'curtain', 'bed', -4.2, U + 2.42, 4.38, PI], ['yard', 'yard', 'yard', -2.2, 0, 7.4, 0],
  ['temp', 'temp', 'living', -1.6, 1.5, 1.4, -PI / 2], ['ac-living', 'ac', 'living', -6.9, 2.45, 3.4, PI / 2], ['ac-bed', 'ac', 'bed', -6.9, U + 2.45, 3.4, PI / 2], ['boiler', 'boiler', 'tech', 2.1, 0, -4.05, 0], ['humidifier', 'humidifier', 'kids', 6.55, U + 0.76, -1.0, -PI / 2], ['fan', 'fan', 'study', 5.6, U + 2.9, 0.75, 0], ['window', 'window', 'kids', 4.2, U + 2.3, -4.38, 0],
  ['lock', 'lock', 'hall', -0.24, 1.05, 4.44, PI, -0.65, 3.6], ['bell', 'bell', 'yard', 0.2, 1.45, 4.62, 0, 0.1, 5.5], ['motion', 'motion', 'hall', -1.4, 2.35, 3.9, PI * 0.7], ['cam', 'cam', 'yard', 1.6, 2.75, 4.62, 0, 1.5, 5.6], ['smoke', 'smoke', 'kitchen', -3.1, 2.9, -1.6, 0], ['gas', 'gas', 'kitchen', -5.55, 1.18, -4.36, 0], ['leak', 'leak', 'bath', -5.3, U + 0.01, -3.35, 0], ['valve', 'valve', 'bath', -3.75, U + 0.62, -4.34, 0], ['siren', 'siren', 'hall', -1.42, 2.45, -0.9, PI / 2], ['spr', 'spr', 'kitchen', -5.2, 2.9, -3.2, 0],
  ['speaker', 'speaker', 'living', -5.75, 0.5, -0.12, 0], ['tv', 'tv', 'living', -4.2, 1.45, -0.27, 0], ['coffee', 'coffee', 'kitchen', -6.6, 0.92, -1.2, PI / 2], ['vacuum', 'vacuum', 'living', -2.0, 0, 0.0, 0], ['washer', 'washer', 'bath', -2.1, U, -4.1, 0], ['plug', 'plug', 'study', 6.9, U + 0.4, 3.4, -PI / 2], ['garage', 'garage', 'garage', 4.25, 2.62, 3.9, PI], ['sprinkler', 'sprinkler', 'yard', -6.5, 0, 7.6, 0],
  ['meter', 'meter', 'tech', 1.62, 1.55, -1.5, PI / 2], ['solar', 'solar', 'roof', 4.2, 2 * U, 0.2, 0, 4.2, 2.6], ['wind', 'wind', 'roof', -5.6, 2 * U, -3.2, 0], ['battery', 'battery', 'tech', 3.5, 0, -4.2, 0], ['ev', 'ev', 'garage', 6.88, 1.1, 0.9, -PI / 2],
  ['st1', 'street', 'city', -11, 0, 11.4, 0], ['st2', 'street', 'city', -1, 0, 11.4, 0], ['st3', 'street', 'city', 9, 0, 11.4, 0], ['traffic', 'traffic', 'city', -5.2, 0, 11.6, 0], ['p1', 'parking', 'city', 13.2, 0, 6.6, PI], ['p2', 'parking', 'city', 16.2, 0, 6.6, PI], ['airq', 'airq', 'city', 3, 1.6, 11.42, 0], ['citycam', 'citycam', 'city', 9.05, 3.4, 11.6, 0], ['bin', 'bin', 'city', 6, 0, 11.3, 0]
].map(([id, k, room, x, y, z, ry, sx, sz]) => ({ id, k, room, x, y, z, ry, sx, sz }));
export const slotOf = id => SLOTS.find(s => s.id === id);
// o'quv yo'li: qaysi bosqichda nimalar o'rnatiladi
export const STAGES = [
  { id: 's1', n: ['Uyning markazi', 'The heart of the house', 'Сердце дома'], d: ['Avval router va markaz: qolgan hamma narsa shularga ulanadi.', 'Router and hub first: everything else connects to them.', 'Сначала роутер и центр: всё остальное подключается к ним.'], s: ['router', 'hub', 'ups'] },
  { id: 's2', n: ['Aqlli yoritish', 'Smart lighting', 'Умный свет'], d: ["O'nta xona chirog'i, LED tasma va pardalar.", 'Ten room lights, an LED strip and curtains.', 'Свет в десяти комнатах, LED-лента и шторы.'], s: ['l-hall', 'l-living', 'l-kitchen', 'l-tech', 'l-garage', 'l-hall2', 'l-bed', 'l-bath', 'l-kids', 'l-study', 'led', 'lamp', 'c-living', 'c-bed', 'yard'] },
  { id: 's3', n: ['Iqlim', 'Climate', 'Климат'], d: ['Harorat datchigi uyga his beradi, qolganlari unga qarab ishlaydi.', 'A sensor gives the house a sense of heat; the rest follows it.', 'Датчик даёт дому чувство тепла, остальное работает по нему.'], s: ['temp', 'ac-living', 'ac-bed', 'boiler', 'humidifier', 'fan', 'window'] },
  { id: 's4', n: ['Xavfsizlik', 'Security', 'Безопасность'], d: ["Qulf, kamera, tutun va suv datchiklari, jo'mraklar.", 'Lock, cameras, smoke and leak sensors, valves.', 'Замок, камеры, датчики дыма и воды, клапаны.'], s: ['lock', 'bell', 'motion', 'cam', 'smoke', 'gas', 'leak', 'valve', 'siren', 'spr'] },
  { id: 's5', n: ['Maishiy jihozlar', 'Appliances', 'Бытовая техника'], d: ['Kundalik ishlarni uy o\'zi bajaradi.', 'The house does the daily chores.', 'Повседневные дела дом делает сам.'], s: ['tv', 'speaker', 'coffee', 'vacuum', 'washer', 'plug', 'garage', 'sprinkler'] },
  { id: 's6', n: ['Energiya', 'Energy', 'Энергия'], d: ['Quyosh, shamol va akkumulyator: uy o\'z tokini o\'zi oladi.', 'Sun, wind and a battery: the house makes its own power.', 'Солнце, ветер и аккумулятор: дом сам добывает ток.'], s: ['meter', 'solar', 'wind', 'battery', 'ev'] },
  { id: 's7', n: ['Aqlli shahar', 'Smart city', 'Умный город'], d: ["Uy tashqarisi: ko'cha chiroqlari, svetofor, avtoturargoh.", 'Outside the house: street lamps, a traffic light, parking.', 'За пределами дома: фонари, светофор, парковка.'], s: ['st1', 'st2', 'st3', 'traffic', 'p1', 'p2', 'airq', 'citycam', 'bin'] }
];
// avtomatika: need — kerakli joylar (bittasi ham yetishmasa qoida yoqilmaydi)
export const RULES = [
  { id: 'r1', i: 'walk', need: ['motion', 'l-hall'], a: ["Yo'lakda odam yursa", 'Someone walks in the hall', 'В холле кто-то идёт'], b: ["yo'lak chirog'i 1 daqiqa yonadi", 'the hall light turns on for a minute', 'свет в холле горит минуту'] },
  { id: 'r2', i: 'moon', need: ['yard', 'c-living', 'st1'], a: ["Qorong'i tushsa", 'It gets dark', 'Стемнело'], b: ["hovli va ko'cha chiroqlari yonadi, pardalar yopiladi", 'yard and street lights go on, curtains close', 'включаются дворовый и уличный свет, закрываются шторы'] },
  { id: 'r3', i: 'thermo', need: ['temp', 'ac-living'], a: ["Xona 26 °C dan issiq bo'lsa", 'The room is hotter than 26 °C', 'В комнате жарче 26 °C'], b: ['konditsioner yoqiladi, 23 °C da o\'chadi', 'the air conditioner cools it to 23 °C', 'кондиционер охладит до 23 °C'] },
  { id: 'r4', i: 'thermo', need: ['temp', 'boiler'], a: ["Xona 20 °C dan sovuq bo'lsa", 'The room is colder than 20 °C', 'В комнате холоднее 20 °C'], b: ['isitish qozoni yoqiladi', 'the boiler turns on', 'включается котёл'] },
  { id: 'r5', i: 'warn', need: ['smoke', 'gas', 'siren', 'lock'], a: ['Tutun sezilsa', 'Smoke is detected', 'Обнаружен дым'], b: ['gaz yopiladi, sirena chalinadi, eshik ochiladi', 'the gas shuts, the siren sounds, the door unlocks', 'газ перекрывается, звучит сирена, дверь открывается'] },
  { id: 'r6', i: 'wave', need: ['leak', 'valve'], a: ['Polga suv oqsa', 'Water is on the floor', 'На полу вода'], b: ["suv jo'mragi yopiladi", 'the water valve closes', 'закрывается водяной клапан'] },
  { id: 'r7', i: 'door', need: ['lock', 'motion'], a: ['Uydan chiqib ketsam', 'I leave the house', 'Я ухожу из дома'], b: ["hamma chiroq va jihoz o'chadi, eshik qulflanadi", 'lights and appliances turn off, the door locks', 'всё выключается, дверь запирается'] },
  { id: 'r8', i: 'bolt', need: ['solar', 'ev'], a: ["Quyosh quvvati ortib qolsa", 'There is spare solar power', 'Есть лишняя солнечная энергия'], b: ['elektromobil quvvatlanadi', 'the car charges', 'заряжается электромобиль'] },
  { id: 'r9', i: 'shield', need: ['cam', 'siren', 'yard'], a: ["Hovliga begona kirsa", 'A stranger enters the yard', 'Во двор вошёл чужой'], b: ['hovli yorishadi, sirena chalinadi, telefonga tasvir keladi', 'the yard lights up, the siren sounds, video comes to the phone', 'двор освещается, звучит сирена, на телефон приходит видео'] }
];
// sinovlar: uy o'zini qanday tutadi
export const TESTS = [
  { id: 'fire', i: 'warn', need: ['smoke'], rule: 'r5', n: ["Oshxonada tutun", 'Smoke in the kitchen', 'Дым на кухне'] }, { id: 'leak', i: 'wave', need: ['leak'], rule: 'r6', n: ['Hammomda suv oqishi', 'A leak in the bathroom', 'Протечка в ванной'] },
  { id: 'thief', i: 'shield', need: ['cam'], rule: 'r9', n: ['Hovliga begona kirishi', 'A stranger in the yard', 'Чужой во дворе'] }, { id: 'outage', i: 'bolt', need: ['battery', 'ups'], n: ["Elektr o'chishi", 'A power cut', 'Отключение света'] }
];
export const SCENES = [
  { id: 'leave', i: 'door', n: ['Ketdim', 'Leaving', 'Ухожу'] }, { id: 'back', i: 'home', n: ['Uydaman', "I'm home", 'Я дома'] }, { id: 'movie', i: 'video', n: ['Kino', 'Movie', 'Кино'] }, { id: 'night', i: 'moon', n: ['Tun', 'Night', 'Ночь'] }, { id: 'morning', i: 'sun', n: ["Uyg'onish", 'Wake up', 'Подъём'] }, { id: 'party', i: 'music', n: ['Bayram', 'Party', 'Праздник'] }
];
export const LED = [['#ff4d4d', ['Qizil', 'Red', 'Красный']], ['#ff9f2e', ["To'q sariq", 'Orange', 'Оранжевый']], ['#3ddc84', ['Yashil', 'Green', 'Зелёный']], ['#38b6ff', ['Havorang', 'Sky blue', 'Голубой']], ['#7a5cff', ['Binafsha', 'Violet', 'Фиолетовый']], ['#ff5cc8', ['Pushti', 'Pink', 'Розовый']]];
export const som = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ') + T(" so'm", ' UZS', ' сум');
// maxsus qoida quruvchi: shart va amal variantlari
export const TRIG = [['dark', ["Qorong'i tushsa", 'It gets dark', 'Стемнело']], ['light', ["Tong otsa", 'The sun rises', 'Рассвело']], ['hot', ["26 °C dan issiq bo'lsa", 'Hotter than 26 °C', 'Жарче 26 °C'], 'temp'], ['cold', ["20 °C dan sovuq bo'lsa", 'Colder than 20 °C', 'Холоднее 20 °C'], 'temp'], ['move', ["Yo'lakda harakat bo'lsa", 'Motion in the hall', 'Движение в холле'], 'motion'], ['smoke', ['Tutun sezilsa', 'Smoke is detected', 'Обнаружен дым'], 'smoke'], ['h7', ['Soat 07:00 da', 'At 07:00', 'В 07:00']], ['h22', ['Soat 22:00 da', 'At 22:00', 'В 22:00']]];
