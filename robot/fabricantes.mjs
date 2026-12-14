// TEMPORAL (rama robot-pequenos): lee páginas oficiales de los fabricantes y guarda sus tablas de ración y análisis.
import fs from 'node:fs';
import { traer, reglasRobots, permitido, dormir } from './comun.mjs';

const entidades = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&aacute;/g, 'á').replace(/&eacute;/g, 'é').replace(/&iacute;/g, 'í').replace(/&oacute;/g, 'ó').replace(/&uacute;/g, 'ú').replace(/&ntilde;/g, 'ñ');
const limpiar = h => entidades(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const tablas = h => [...h.matchAll(/<table[\s\S]*?<\/table>/g)].map(m => entidades(m[0].replace(/<[^>]+>/g, '|')).replace(/\s*\|[\s|]*/g, '|'));

let urls = JSON.parse(fs.readFileSync('robot/fabricantes-urls.json', 'utf8'));
fs.mkdirSync('robot/crudo', { recursive: true });
const sm = await traer('https://www.royalcanin.com/co/es-co/sitemap/sitemap-products.xml');
const rc = [...sm.texto.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => m[1]).filter(u => /\/dogs\/products\/retail-products\//.test(u) && !/(gravy|loaf|pouch|wet|lata|humed|chunks|mousse|morsel)/i.test(u));
urls = [...new Set([...urls, ...rc])].slice(0, 140);
salida.total = urls.length;
const salida = { fecha: new Date().toISOString(), sitemapRC: sm.status, paginas: [] };
const robots = {};
for (const u of urls) {
  const o = new URL(u).origin;
  if (!robots[o]) { const rb = await traer(o + '/robots.txt'); robots[o] = rb.ok ? reglasRobots(rb.texto).reglas : []; }
  if (!permitido(robots[o], u)) { salida.paginas.push({ url: u, error: 'robots' }); continue; }
  try {
  const r = await traer(u, { timeout: 40000 }); await dormir(1500);
  if (!r.ok) { salida.paginas.push({ url: u, status: r.status, error: r.error }); continue; }
  const tx = limpiar(r.texto);
  const corte = (k, n = 700) => { const i = tx.search(k); return i < 0 ? '' : tx.slice(i, i + n); };
  salida.paginas.push({
    url: u, final: r.url, titulo: (r.texto.match(/<title>([^<]*)/i) || [])[1]?.trim(), h1: limpiar((r.texto.match(/<h1[\s\S]*?<\/h1>/i) || [''])[0]).trim(),
    tablas: tablas(r.texto), analisis: corte(/AN[ÁA]LISIS GARANTIZADO|Análisis garantizado|Niveles de garant/i), calorias: corte(/CONTENIDO CAL[ÓO]RICO|kcal/i, 400),
    pesos: corte(/Peso neto|Presentaci|Tamaño del empaque|Tamaños/i, 300),
  });
  } catch (e) { salida.paginas.push({ url: u, error: 'excepcion ' + (e.message || e) }); }
  fs.writeFileSync('robot/crudo/fabricantes.json', JSON.stringify(salida, null, 1));
}
fs.writeFileSync('robot/crudo/fabricantes.json', JSON.stringify(salida, null, 1));
