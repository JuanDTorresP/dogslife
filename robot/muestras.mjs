// Diagnóstico: guarda cómo publica cada tienda el precio (JSON-LD y datos de variantes) en robot/muestras.json.
import fs from 'node:fs';
import { traer, leerPrecio, dormir } from './comun.mjs';
const URLS = [
  'https://laika.com.co/royal-canin-maxi-puppy',
  'https://laika.com.co/hills-science-diet-large-breed-adult-1-5-dog',
  'https://www.puppis.com.co/alimento-para-perro-royal-canin-shn-giant-puppy/p',
  'https://ceba.com.co/products/royal-canin-giantn-puppy-15kg',
  'https://ceba.com.co/products/royal-canin-giantn-puppy-15kg.js',
  'https://ceba.com.co/products/diamond-adulto-lamb-rice.js',
  'https://www.homecenter.com.co/homecenter-co/product/118227/comida-seca-para-perro-nutra-nuggets-con-sabor-a-cordero-y-arroz-15kg/118227/',
];
const LISTAS = ['https://laika.com.co/marcas/monge', 'https://www.puppis.com.co/monge', 'https://ceba.com.co/collections/monge', 'https://movet.co/sitemap.xml', 'https://movet.co/'];
const out = { muestras: [], listas: [] };
for (const u of URLS) {
  const r = await traer(u); await dormir(1500);
  const ld = [...r.texto.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1].trim().slice(0, 6000));
  const pistas = [...new Set([...r.texto.matchAll(/"(ListPrice|listPrice|compare_at_price|normalPrice|originalPrice|regularPrice|Price|price|sellingPrice|bestPrice|PriceWithoutDiscount|availableQuantity)"\s*:\s*"?[\d.,]+/g)].map(m => m[0]))].slice(0, 40);
  out.muestras.push({ url: u, status: r.status, leido: r.ok ? leerPrecio(r.texto) : null, ld, pistas, inicio: u.endsWith('.js') ? r.texto.slice(0, 5000) : '' });
}
for (const u of LISTAS) {
  const r = await traer(u); await dormir(1500);
  const enlaces = [...new Set([...r.texto.matchAll(/href="([^"]+)"/g)].map(m => m[1]).filter(h => /monge|product|producto|\/p$|alimento|concentrado/i.test(h)))].slice(0, 150);
  out.listas.push({ url: u, status: r.status, enlaces, locs: [...r.texto.matchAll(/<loc>([^<]+)/g)].map(m => m[1]).slice(0, 50) });
}
fs.writeFileSync('robot/muestras.json', JSON.stringify(out, null, 1));
