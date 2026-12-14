// Robot diario: lee el precio de cada enlace de precios/enlaces.json y publica precios/precios.json.
// Si una página falla, conserva el último precio bueno con su fecha (la app lo marca como viejo).
import fs from 'node:fs';
import { traer, reglasRobots, permitido, leerPrecio, dormir } from './comun.mjs';

const leer = (f, def) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return def; } };
const enlaces = leer('precios/enlaces.json', []);
const anterior = leer('precios/precios.json', { items: [] });
const historial = leer('precios/historial.json', {});
const hoy = new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10); // fecha de Bogotá
const clave = e => `${e.concentradoId}|${e.tiendaId}|${e.kg}`;
const previo = Object.fromEntries((anterior.items || []).map(i => [clave(i), i]));
const robots = {};
const items = [];

for (const e of enlaces) {
  const base = new URL(e.url).origin;
  if (!(base in robots)) { const r = await traer(base + '/robots.txt'); robots[base] = r.ok ? reglasRobots(r.texto).reglas : []; }
  let item = { ...e };
  if (!permitido(robots[base], e.url)) item.error = 'robots.txt no permite esta página';
  else {
    const r = await traer(e.url);
    if (!r.ok) item.error = `La tienda respondió ${r.status || r.error}`;
    else {
      const p = leerPrecio(r.texto);
      if (!p.precio) item.error = 'No se encontró el precio en la página';
      else if (e.precioMin && p.precio < e.precioMin) item.error = `Precio sospechoso (${p.precio}); se descarta`;
      else Object.assign(item, { precio: p.precio, precioNormal: p.precioNormal, disponible: p.disponible, nombreTienda: p.nombre, fecha: hoy });
    }
    await dormir(2000 + Math.random() * 2000);
  }
  if (item.error && previo[clave(e)]?.precio) {
    const v = previo[clave(e)];
    Object.assign(item, { precio: v.precio, precioNormal: v.precioNormal, disponible: v.disponible, fecha: v.fecha });
  }
  if (item.precio) {
    item.porKg = Math.round(item.precio / e.kg);
    item.promo = !!(item.precioNormal && item.precioNormal > item.precio);
    if (item.promo) item.descuento = Math.round((1 - item.precio / item.precioNormal) * 100);
    if (item.fecha === hoy && !item.error) {
      const h = historial[clave(e)] ||= [];
      if (h.at(-1)?.[0] !== hoy) h.push([hoy, item.precio]);
      if (h.length > 400) h.splice(0, h.length - 400);
    }
  }
  items.push(item);
  console.log(clave(e), item.precio || '-', item.error || 'ok');
}

fs.writeFileSync('precios/precios.json', JSON.stringify({ actualizado: new Date().toISOString(), fecha: hoy, items }, null, 1));
fs.writeFileSync('precios/historial.json', JSON.stringify(historial));
