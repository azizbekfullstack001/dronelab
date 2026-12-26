// Hisob oynasi, tanga, blok va ruxsat xabarlari tarjimasi: uz|en|ru
export const DATA = `
Profilim|My profile|Мой профиль
Profil|Profile|Профиль
Reyting|Leaderboard|Рейтинг
O'yinlar|Games|Игры
Admin panel|Admin panel|Панель администратора
Bonuslar|Bonuses|Бонусы
Amaliy ishlar uchun tangalar|Coins for practical work|Монеты за практическую работу
Hisobingiz bloklangan|Your account is blocked|Ваш аккаунт заблокирован
Administrator bu hisobga kirishni to'xtatgan.|The administrator has suspended this account.|Администратор приостановил доступ к этому аккаунту.
Sabab:|Reason:|Причина:
Blok tugash vaqti:|The block ends on:|Блокировка закончится:
Hisobdan chiqish|Sign out|Выйти из аккаунта
Bu laboratoriya siz uchun yopiq|This lab is closed for you|Эта лаборатория для вас закрыта
Administrator bu laboratoriyaga kirishni cheklagan. Savol bo'lsa, o'qituvchingizga murojaat qiling.|The administrator has restricted this lab. If you have questions, ask your teacher.|Администратор ограничил доступ к этой лаборатории. По вопросам обратитесь к преподавателю.
Hisobingiz administrator tomonidan bloklangan|Your account is blocked by the administrator|Ваш аккаунт заблокирован администратором
Juda ko'p noto'g'ri urinish. 15 daqiqadan keyin qayta urinib ko'ring|Too many wrong attempts. Try again in 15 minutes|Слишком много неверных попыток. Повторите через 15 минут
Bu amal uchun huquqingiz yetarli emas|You do not have permission for this|Недостаточно прав для этого действия
Administrator bu imkoniyatni siz uchun yopgan|The administrator has closed this feature for you|Администратор закрыл для вас эту возможность
Joriy parol noto'g'ri|The current password is wrong|Текущий пароль неверен
O'z hisobingizda bu amalni bajarib bo'lmaydi|You cannot do this to your own account|Это действие недоступно для собственного аккаунта
O'qituvchi bir martada 100 tangagacha beradi va o'ziga bera olmaydi|A teacher can give up to 100 coins at a time, and not to themselves|Преподаватель может начислить до 100 монет за раз и не может начислить себе
Noto'g'ri qiymat yuborildi|A wrong value was sent|Отправлено неверное значение
Serverda bu bo'lim hali yoqilmagan: tanga_reyting_admin.sql ishga tushirilishi kerak|This section is not enabled on the server yet: tanga_reyting_admin.sql has to be run|Этот раздел ещё не включён на сервере: нужно запустить tanga_reyting_admin.sql
`;
export const RXS = [[/^Laboratoriya ishi · (★+)$/, { en: 'Lab work · $1', ru: 'Лабораторная работа · $1' }], [/^(\d+)-daraja, keyingisiga (\d+) tanga qoldi$/, { en: 'Level $1, $2 coins to the next one', ru: 'Уровень $1, до следующего $2 монет' }]];
