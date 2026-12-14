// Busca en los mapas del sitio (sitemaps) de cada tienda las páginas de los concentrados del catálogo.
// Solo usa los sitemaps que la tienda publica para buscadores y respeta su robots.txt.
// Resultado: robot/descubrimiento.json (para revisar a mano y armar precios/enlaces.json).
import fs from 'node:fs';
import { traer, reglasRobots, permitido, leerPrecio, dormir } from './comun.mjs';

const TIENDAS = {
  laika: ['https://laika.com.co'],
  puppis: ['https://www.puppis.com.co'],
  agrocampo: ['https://www.agrocampo.com.co'],
  petizoos: ['https://www.homecenter.com.co'],
  ceba: ['https://www.ceba.com.co', 'https://ceba.com.co', 'https://www.tiendaceba.com'],
  movet: ['https://www.movet.co', 'https://movet.com.co', 'https://www.movet.com.co'],
  dido: ['https://www.dido.com.co', 'https://dido.com.co', 'https://www.didomascotas.com'],
  animals: ['https://www.animals.com.co', 'https://animals.com.co', 'https://www.animalscolombia.com'],
};
const MARCAS = /(monge|royal[-_ ]?canin|hill'?s|science[-_ ]?diet|eukanuba|diamond|taste[-_ ]?of[-_ ]?the[-_ ]?wild|nutra[-_ ]?nuggets|agility|pro[-_ ]?plan)/i;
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
  const prueba = [...t.productos.filter(u => /monge/i.test(u)).slice(0, 3), ...t.productos.filter(u => /royal/i.test(u)).slice(0, 2)];
  for (const u of prueba) {
    const r = await traer(u); await dormir(1500);
    t.muestras.push({ url: u, status: r.status, ...(r.ok ? leerPrecio(r.texto) : {}) });
  }
  console.log(id, t.base, t.productos.length, 'productos');
}

// Mercado Libre: API oficial pública (si responde sin credenciales).
const ml = await traer('https://api.mercadolibre.com/sites/MCO/search?q=' + encodeURIComponent('monge maxi puppy 15 kg') + '&limit=5');
salida.mercadolibre = { status: ml.status, muestra: ml.texto.slice(0, 1500) };

fs.writeFileSync('robot/descubrimiento.json', JSON.stringify(salida, null, 1));
