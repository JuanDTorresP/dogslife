// Diagnóstico puntual: ¿DIDO publica los tamaños por la API pública de catálogo de VTEX y lo permite su robots.txt?
import fs from 'node:fs';
import { traer, reglasRobots, permitido } from './comun.mjs';
const rb = await traer('https://www.didopet.com/robots.txt');
const { reglas } = reglasRobots(rb.texto);
const api = 'https://www.didopet.com/api/catalog_system/pub/products/search/agility-gold-grandes-adultos-/p';
const r = await traer(api);
let resumen = null;
try { const d = JSON.parse(r.texto); resumen = d.map(p => ({ nombre: p.productName, items: p.items.map(i => ({ n: i.name, precio: i.sellers?.[0]?.commertialOffer?.Price, lista: i.sellers?.[0]?.commertialOffer?.ListPrice, cant: i.sellers?.[0]?.commertialOffer?.AvailableQuantity })) })); } catch (e) { resumen = String(e); }
fs.writeFileSync('robot/muestras.json', JSON.stringify({ robots: rb.texto.slice(0, 1500), permitidoApi: permitido(reglas, api), status: r.status, resumen, inicio: r.texto.slice(0, 300) }, null, 1));
