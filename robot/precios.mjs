// Robot diario: lee los precios de cada enlace de precios/enlaces.json y publica precios/precios.json.
// Respeta robots.txt, hace una consulta por página con pausas, y si una página falla
// conserva el último precio bueno con su fecha (la app lo marca como viejo).
import fs from 'node:fs';
import { traer, reglasRobots, permitido, leerVariantes, leerShopify, dormir } from './comun.mjs';

const leer = (f, def) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return def; } };
const { tiendas, enlaces } = leer('precios/enlaces.json', { tiendas: {}, enlaces: [] });
const anterior = leer('precios/precios.json', { items: [] });
const historial = leer('precios/historial.json', {});
const hoy = new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10); // fecha en Bogotá
const clave = i => [i.concentradoId, i.tiendaId, i.kg, i.ciudad || ''].join('|');
const previo = Object.fromEntries((anterior.items || []).map(i => [clave(i), i]));
const robots = {}, items = [], problemas = [];

for (const e of enlaces) {
  const t = tiendas[e.tiendaId]; if (!t) continue;
  const base = new URL(e.url).origin;
  if (!(base in robots)) { const r = await traer(base + '/robots.txt'); robots[base] = r.ok ? reglasRobots(r.texto).reglas : []; }
  let variantes = [], error = null;
  const url = t.tipo === 'shopify' ? e.url.replace(/\/?$/, '.js') : e.url;
  if (!permitido(robots[base], e.url)) error = 'robots.txt no permite esta página';
  else {
    const r = await traer(url);
    if (!r.ok) error = `La tienda respondió ${r.status || r.error}`;
    else { try { variantes = t.tipo === 'shopify' ? leerShopify(r.texto) : leerVariantes(t.tipo, r.texto); } catch (x) { error = 'No se pudo leer: ' + x.message; } }
    await dormir(2500 + Math.random() * 2500);
  }
  if (e.kg && variantes.length === 1) variantes[0].kg = e.kg; // tamaño fijado a mano (Homecenter)
  const leidas = variantes;
  variantes = variantes.filter(v => v.kg > 0 && v.precio > 0 && (!t.ciudades || !v.ciudad || t.ciudades.includes(v.ciudad)));
  // Control de calidad: un bulto más grande no puede costar menos que uno más pequeño de la misma página.
  variantes.sort((a, b) => a.kg - b.kg);
  const sospechosas = variantes.filter((v, i) => variantes.slice(0, i).some(w => w.kg < v.kg && w.precio > v.precio && (!w.ciudad || w.ciudad === v.ciudad)));
  if (sospechosas.length) problemas.push({ ...e, error: 'Precios sospechosos descartados: ' + sospechosas.map(v => `${v.etiqueta} ${v.precio}`).join(', ') });
  variantes = variantes.filter(v => !sospechosas.includes(v));
  if (!variantes.length && !error) error = 'No se encontraron precios con tamaño en kg' + (leidas.length ? ` (leídas: ${leidas.map(v => `${v.etiqueta}=${v.precio}`).join(', ')})` : '');
  if (error) problemas.push({ ...e, error });
  for (const v of variantes) {
    const it = { concentradoId: e.concentradoId, tiendaId: e.tiendaId, url: e.url, kg: v.kg, ciudad: v.ciudad || null, etiqueta: v.etiqueta,
      precio: v.precio, precioNormal: v.precioNormal || null, disponible: v.disponible, fecha: hoy };
    it.porKg = Math.round(it.precio / it.kg);
    if (it.precioNormal) { it.promo = true; it.descuento = Math.round((1 - it.precio / it.precioNormal) * 100); }
    const h = historial[clave(it)] ||= [];
    if (h.at(-1)?.[0] !== hoy) h.push([hoy, it.precio]); else h.at(-1)[1] = it.precio;
    if (h.length > 400) h.splice(0, h.length - 400);
    items.push(it);
  }
  // Si falló, se conservan los precios anteriores de ese enlace (con su fecha vieja).
  if (error) for (const p of Object.values(previo)) if (p.url === e.url && !items.some(i => clave(i) === clave(p))) items.push(p);
  console.log(e.tiendaId, e.concentradoId, variantes.map(v => `${v.kg}kg ${v.precio}${v.precioNormal ? ' (antes ' + v.precioNormal + ')' : ''}${v.ciudad ? ' ' + v.ciudad : ''}`).join(' | ') || error);
}

fs.writeFileSync('precios/precios.json', JSON.stringify({ actualizado: new Date().toISOString(), fecha: hoy, items, problemas }, null, 1));
fs.writeFileSync('precios/historial.json', JSON.stringify(historial));
