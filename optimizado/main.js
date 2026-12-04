import { init } from './engine/toon.js';
init(document.getElementById('c'));
for (const f of ['800 50px "Baloo 2"', '400 60px "Titan One"', '400 40px VT323']) await document.fonts.load(f);
const qs = new URLSearchParams(location.search);
const film = await import(qs.get('sheet') ? './sheet.js' : './film.js');
window.DUR = film.DUR; window.EV = film.EV; window.TEXTS = film.TEXTS;
window.render = film.render;
window.READY = true;
