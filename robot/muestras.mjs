// Diagnóstico puntual: estructura de precios de DIDO.
import fs from 'node:fs';
import { traer, leerVariantes } from './comun.mjs';
const r = await traer('https://www.didopet.com/agility-gold-grandes-adultos-/p');
const t = r.texto, out = { status: r.status, variantes: leerVariantes('vtex', t), frag: {} };
for (const k of ['skuJson', 'bestPrice', '"skus"', 'commertialOffer', 'items.0', '15 kg', '15kg', 'Kg']) { const i = t.indexOf(k); out.frag[k] = i < 0 ? null : t.slice(Math.max(0, i - 200), i + 600); }
fs.writeFileSync('robot/muestras.json', JSON.stringify(out, null, 1));
