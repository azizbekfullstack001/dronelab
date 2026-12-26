// Barcha sahifalarda: hisob tugmasi (kirish / nickname) va ijtimoiy uslublar.
import { mountAuth } from './auth.js';
if (!document.querySelector('link[data-social]')) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/social.css', import.meta.url).href; l.dataset.social = '1'; document.head.append(l);
}
mountAuth();
import './coins.js';
import { mountPrefs } from './prefs.js';
mountPrefs();
