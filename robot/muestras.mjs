// Diagnóstico 2: cómo indica cada tienda el tamaño (kg) de cada variante y el precio normal.
import fs from 'node:fs';
import { traer, dormir } from './comun.mjs';
const casos = [
  ['https://laika.com.co/royal-canin-maxi-puppy', ['545', 'selectedReferenceId', ' kg', 'Kg', 'referencia', 'reference']],
  ['https://laika.com.co/royal-canin-maxi-puppy?selectedReferenceId=545', ['<title', 'kg', 'Kg']],
  ['https://laika.com.co/nutra-nuggets-cordero-y-arroz', ['price', ' kg', 'Kg', 'reference']],
  ['https://www.puppis.com.co/alimento-para-perro-hills-adult-large-breed/p', ['"name"', 'Peso', 'Tamaño', 'kg', 'Kg', 'ListPrice', 'skuSpecifications', 'itemId']],
  ['https://www.homecenter.com.co/homecenter-co/product/118227/comida-seca-para-perro-nutra-nuggets-con-sabor-a-cordero-y-arroz-15kg/118227/', ['329.900', '301.900', 'normalPrice', 'NORMAL', 'internetPrice', 'prices']],
];
const out = [];
for (const [u, claves] of casos) {
  const r = await traer(u); await dormir(1500);
  const t = r.texto, frag = {};
  for (const k of claves) {
    const idx = []; let i = -1;
    while ((i = t.indexOf(k, i + 1)) !== -1 && idx.length < 6) idx.push(i);
    frag[k] = idx.map(i => t.slice(Math.max(0, i - 250), i + 250).replace(/\s+/g, ' '));
  }
  out.push({ url: u, status: r.status, largo: t.length, frag });
}
fs.writeFileSync('robot/muestras.json', JSON.stringify(out, null, 1));
