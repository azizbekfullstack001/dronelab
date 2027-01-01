// Barcha sahifalarda: hisob tugmasi (kirish / nickname) va ijtimoiy uslublar.
import { mountAuth } from './auth.js';
if (!document.querySelector('link[data-social]')) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/social.css', import.meta.url).href; l.dataset.social = '1'; document.head.append(l);
}
mountAuth();
import './coins.js';
import { mountPrefs } from './prefs.js';
mountPrefs();
import { mountWinter } from './winter.js';
mountWinter();
import { mountBurger } from './burger.js';
import { mountLandscape } from './landscape.js';
mountBurger();
if (document.body.classList.contains('has-3d') || document.querySelector('.app, .capp, .vapp, .pt-menu')) mountLandscape();        // faqat laboratoriyalarda
