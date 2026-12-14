// Busca en los mapas del sitio (sitemaps) de cada tienda las páginas de los concentrados del catálogo.
// Solo usa los sitemaps que la tienda publica para buscadores y respeta su robots.txt.
// Resultado: robot/descubrimiento.json (para revisar a mano y armar precios/enlaces.json).
import fs from 'node:fs';
import { traer, reglasRobots, permitido, leerPrecio, dormir } from './comun.mjs';

const TIENDAS = {
  laika: ['https://laika.com.co'],
  puppis: ['https://www.puppis.com.co'],
  petizoos: ['https://www.homecenter.com.co'],
  ceba: ['https://www.ceba.com.co', 'https://ceba.com.co', 'https://www.tiendaceba.com'],
  animals: ['https://www.animalsveterinaria.com'],
};
// Concentrados secos para perro de raza pequeña o toy (no gato, no húmedos, no snacks).
const PEQUENOS = /(mini|small|peque|toy|x[-_ ]?small|yorkshire|yorki|chihuahua|poodle|shih|minis|medium|mediano|large|grande|maxi|giant|gigante|bulldog|labrador|golden|pastor|schnauzer|beagle|boxer|dachshund|salchicha|pug|french|razas?)/i;
const NO = /(gato|cat[-_]|felin|kitten|lata|sobre|pouch|humed|wet|snack|galleta|premio|treat|arena|juguete|cama|collar|pate|pat[eé]|mousse|stew|loaf)/i;
const MARCAS = { test: u => PEQUENOS.test(u) && !NO.test(u) && /(perro|dog|canin|adult|puppy|cachorro|alimento|concentrado|royal|pro[-_ ]?plan|hill|monge|taste|equilibrio|chunky|agility|diamond|eukanuba|brit|farmina|n[-_]?d|nulo|acana|orijen|nutra|vet|br[-_]for|max|dog[-_]?chow|pedigree|oh[-_]?maigad|natural)/i.test(u) };
const salida = { fecha: new Date().toISOString(), tiendas: {} };

async function sitemapUrls(base, sitemaps, reglas, log) {
  const cola = [...new Set(sitemaps.length ? sitemaps : [base + '/sitemap.xml'])];
  const vistos = new Set(), productos = new Set();
  while (cola.length && vistos.size < 150) {
    const sm = cola.shift(); if (vistos.has(sm)) continue; vistos.add(sm);
    const r = await traer(sm, { timeout: 40000 }); await dormir(800);
    if (!r.ok) { log.push(`sitemap ${sm}: ${r.status} ${r.error || ''}`); continue; }
    const locs = [...r.texto.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => m[1].replace(/&amp;/g, '&'));
    if (/<sitemapindex/i.test(r.texto)) {
      // Prioriza sitemaps de productos
      const hijos = locs.sort((a, b) => (/product|producto|catalog/i.test(b) ? 1 : 0) - (/product|producto|catalog/i.test(a) ? 1 : 0));
      cola.push(...hijos);
    } else {
      for (const u of locs) if (MARCAS.test(decodeURIComponent(u)) && permitido(reglas, u)) productos.add(u);
    }
  }
  log.push(`sitemaps leídos: ${vistos.size}`);
  return [...productos];
}

for (const [id, bases] of Object.entries(TIENDAS)) {
  const t = salida.tiendas[id] = { base: null, log: [], productos: [], muestras: [] };
  for (const b of bases) {
    const r = await traer(b); await dormir(500);
    t.log.push(`${b}: ${r.status} ${r.error || ''} → ${r.url}`);
    if (r.ok) { t.base = new URL(r.url).origin; t.titulo = (r.texto.match(/<title>([^<]*)/i) || [])[1]?.trim(); break; }
  }
  if (!t.base) continue;
  const rb = await traer(t.base + '/robots.txt');
  const { reglas, sitemaps } = rb.ok ? reglasRobots(rb.texto) : { reglas: [], sitemaps: [] };
  t.log.push(`robots.txt ${rb.status}; sitemaps: ${sitemaps.join(', ') || 'ninguno'}`);
  try { t.productos = await sitemapUrls(t.base, sitemaps, reglas, t.log); } catch (e) { t.log.push('error ' + e.message); }
  // Prueba de lectura de precio en las primeras páginas de Monge y Royal Canin
  const prueba = [];
  for (const u of prueba) {
    const r = await traer(u); await dormir(1500);
    t.muestras.push({ url: u, status: r.status, ...(r.ok ? leerPrecio(r.texto) : {}) });
  }
  console.log(id, t.base, t.productos.length, 'productos');
}


fs.writeFileSync('robot/descubrimiento.json', JSON.stringify(salida, null, 1));
// 2026-12-14T17:08:43
