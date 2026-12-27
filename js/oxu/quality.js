// Tasvir tiniqligi: chizilgan (canvas) teksturalar kompyuterda ikki baravar zichlikda, telefonda (xotirasi kam) oddiy zichlikda tayyorlanadi.
import * as THREE from 'three';
export const COARSE = typeof matchMedia === 'function' && (matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 600);
export const HQ = COARSE ? 1 : 2, ANISO = 16, MAXTEX = COARSE ? 2048 : 4096;
// w × h — chizuvchi kod ishlatadigan o'lcham; haqiqiy canvas K marta zichroq bo'ladi, chizish kodi o'zgarmaydi
export function hqCanvas(w, h, k = HQ, opt) {
  const c = document.createElement('canvas'), K = Math.max(0.5, Math.min(COARSE ? Math.min(k, 1) : k, MAXTEX / Math.max(w, h))); c.width = Math.round(w * K); c.height = Math.round(h * K);
  const g = c.getContext('2d', opt); g.setTransform(c.width / w, 0, 0, c.height / h, 0, 0); g.imageSmoothingQuality = 'high'; return { c, g, K };
}
