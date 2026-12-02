import { registerRoot, continueRender, delayRender } from 'remotion';
import '@fontsource/lilita-one/latin.css';
import '@fontsource/lilita-one/latin-ext.css';
import { RemotionRoot } from './Root';

const h = delayRender('fuente Lilita One');
document.fonts.load("100px 'Lilita One'", 'ÁÉÍÓÚÑ¿?').then(() => continueRender(h)).catch(() => continueRender(h));
registerRoot(RemotionRoot);
