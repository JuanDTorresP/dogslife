// Utilidades del robot de precios. Se ejecuta en GitHub Actions (Node 20+), no en el navegador.
import zlib from 'node:zlib';

export const UA = 'DogsLifePreciosBot/1.0 (+https://github.com/JuanDTorresP/dogslife; consulta 1 vez al dia)';
export const dormir = ms => new Promise(r => setTimeout(r, ms));

export async function traer(url, { timeout = 25000 } = {}) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeout);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'es-CO,es;q=0.9' }, signal: ctl.signal, redirect: 'follow' });
    let buf = Buffer.from(await r.arrayBuffer());
    if (url.endsWith('.gz') || buf[0] === 0x1f && buf[1] === 0x8b) { try { buf = zlib.gunzipSync(buf); } catch {} }
    return { ok: r.ok, status: r.status, url: r.url, texto: buf.toString('utf8') };
  } catch (e) {
    return { ok: false, status: 0, url, texto: '', error: String(e.message || e) };
  } finally { clearTimeout(t); }
}

// Reglas de robots.txt para "User-agent: *" (Disallow/Allow con * y $).
export function reglasRobots(texto) {
  const grupos = []; let actual = null, enAgentes = false;
  for (const l0 of texto.split('\n')) {
    const l = l0.replace(/#.*/, '').trim(); if (!l) continue;
    const [k, ...v] = l.split(':'); const clave = k.trim().toLowerCase(), valor = v.join(':').trim();
    if (clave === 'user-agent') { if (!enAgentes) { actual = { agentes: [], reglas: [] }; grupos.push(actual); } actual.agentes.push(valor.toLowerCase()); enAgentes = true; }
    else { enAgentes = false; if (actual && (clave === 'disallow' || clave === 'allow')) actual.reglas.push({ allow: clave === 'allow', ruta: valor }); }
  }
  const reglas = grupos.filter(g => g.agentes.includes('*')).flatMap(g => g.reglas);
  const sitemaps = [...texto.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map(m => m[1]);
  return { reglas, sitemaps };
}
export function permitido(reglas, url) {
  const u = new URL(url); const ruta = u.pathname + u.search;
  let mejor = null;
  for (const r of reglas) {
    if (!r.ruta) continue;
    const re = new RegExp('^' + r.ruta.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$'));
    if (re.test(ruta) && (!mejor || r.ruta.length > mejor.ruta.length || (r.ruta.length === mejor.ruta.length && r.allow))) mejor = r;
  }
  return !mejor || mejor.allow;
}

const num = v => { if (v == null || v === '') return null; const n = typeof v === 'number' ? v : Number(String(v).replace(/[^\d.,]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : null; };

// Lee precio actual, precio normal y disponibilidad de una página de producto.
export function leerPrecio(html) {
  const res = { precio: null, precioNormal: null, disponible: null, nombre: null, metodo: null };
  // 1) JSON-LD schema.org Product
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let d; try { d = JSON.parse(m[1].trim()); } catch { continue; }
    const pila = [d];
    while (pila.length) {
      const x = pila.pop(); if (!x || typeof x !== 'object') continue;
      if (Array.isArray(x)) { pila.push(...x); continue; }
      if (x['@graph']) pila.push(x['@graph']);
      const tipo = [].concat(x['@type'] || []).join(',');
      if (/Product/i.test(tipo) && x.offers) {
        const ofs = [].concat(x.offers).flatMap(o => o?.offers ? [].concat(o.offers) : [o]);
        const precios = ofs.map(o => num(o?.price ?? o?.lowPrice)).filter(Boolean);
        if (precios.length && !res.precio) {
          res.precio = Math.min(...precios); res.nombre = x.name || null; res.metodo = 'json-ld';
          const disp = ofs.map(o => String(o?.availability || '')).join(' ');
          res.disponible = disp ? /InStock|LimitedAvailability|PreOrder/i.test(disp) : null;
          const altos = ofs.map(o => num(o?.highPrice)).filter(Boolean);
          const spec = ofs.flatMap(o => [].concat(o?.priceSpecification || [])).filter(s => /ListPrice|StrikethroughPrice/i.test(String(s?.priceType || ''))).map(s => num(s.price)).filter(Boolean);
          const normal = Math.max(0, ...spec, ...altos);
          if (normal > res.precio) res.precioNormal = normal;
        }
      }
    }
  }
  // 2) Precio normal en datos de la tienda (VTEX, Shopify, Falabella y otros)
  if (res.precio && !res.precioNormal) {
    const pats = [/"ListPrice"\s*:\s*([\d.]+)/, /"listPrice"\s*:\s*"?([\d.]+)/, /"compare_at_price"\s*:\s*"?([\d.]+)/, /"normalPrice"\s*:\s*"?([\d.,]+)/, /"originalPrice"\s*:\s*"?([\d.]+)/, /"regularPrice"\s*:\s*"?([\d.]+)/];
    for (const p of pats) {
      const m = html.match(p); if (!m) continue;
      let n = num(m[1]); if (!n) continue;
      if (/compare_at_price/.test(p.source) && n > res.precio * 50) n = n / 100; // Shopify en centavos
      if (n > res.precio && n < res.precio * 3) { res.precioNormal = n; break; }
    }
  }
  // 3) Metaetiquetas
  if (!res.precio) {
    const m = html.match(/<meta[^>]+(?:property|itemprop|name)=["'](?:product:price:amount|og:price:amount|price)["'][^>]+content=["']([^"']+)/i)
      || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|itemprop|name)=["'](?:product:price:amount|og:price:amount|price)["']/i);
    if (m && num(m[1])) { res.precio = num(m[1]); res.metodo = 'meta'; }
  }
  if (!res.nombre) { const t = html.match(/<title>([^<]*)<\/title>/i); res.nombre = t ? t[1].trim() : null; }
  return res;
}

// ---------- Lectura por tienda: devuelve las presentaciones (variantes) con su tamaño en kg ----------
export function kgDe(texto) {
  const t = String(texto || '').toLowerCase().replace(',', '.');
  let m = t.match(/(\d+(?:\.\d+)?)\s*(kg|kgs|kilo|kilos|k\b)/); if (m) return Number(m[1]);
  m = t.match(/(\d+(?:\.\d+)?)\s*(lb|lbs|libra|libras)/); if (m) return Math.round(Number(m[1]) * 0.45359 * 100) / 100;
  m = t.match(/(\d+(?:\.\d+)?)\s*(g|gr|gramos)\b/); if (m) return Number(m[1]) / 1000;
  return null;
}
// Recorta el arreglo JSON que empieza en la posición i (corchetes balanceados).
function arregloEn(t, i) {
  let n = 0;
  for (let j = i; j < t.length; j++) { if (t[j] === '[' || t[j] === '{') n++; else if (t[j] === ']' || t[j] === '}') { n--; if (n === 0) return t.slice(i, j + 1); } }
  return null;
}
const LECTORES = {
  // Laika (Next.js): "references":[{name:"4 KG", weight:4, stock, price:{sale, final, ...}}]
  laika(html) {
    const t = html.replace(/\\"/g, '"');
    const i = t.indexOf('"references":['); if (i < 0) return null;
    let refs; try { refs = JSON.parse(arregloEn(t, i + 13)); } catch { return null; }
    return refs.map(r => {
      const p = r.price || {};
      const vals = ['sale', 'final'].map(k => Number(p[k])).filter(n => n > 0);
      const precio = Math.min(...vals);
      const normal = Math.max(...vals, ...['regular', 'base', 'original', 'list', 'normal', 'beforeDiscount', 'withoutDiscount'].map(k => Number(p[k]) || 0));
      return { etiqueta: r.name, kg: Number(r.weight) || kgDe(r.name), precio, precioNormal: normal > precio ? normal : null, disponible: (r.stock ?? 1) > 0, crudo: p };
    });
  },
  // Puppis (VTEX): estado de Apollo con items.N (name) y items.N.sellers.0.commertialOffer (Price, ListPrice)
  vtex(html) {
    const out = [];
    for (let n = 0; n < 12; n++) {
      const mi = html.match(new RegExp(`\\.items\\.${n}":\\{"itemId":"(\\d+)","name":"([^"]*)"`)); if (!mi) break;
      const io = html.indexOf(`.items.${n}.sellers.0.commertialOffer":{`);
      const of = io >= 0 ? html.slice(io, io + 3000) : '';
      const v = k => { const m = of.match(new RegExp(`"${k}":([\\d.]+)`)); return m ? Number(m[1]) : null; };
      const precio = v('Price'), lista = v('ListPrice') || v('PriceWithoutDiscount');
      out.push({ etiqueta: mi[2], kg: kgDe(mi[2]), precio, precioNormal: lista > precio ? lista : null, disponible: v('AvailableQuantity') == null ? null : v('AvailableQuantity') > 0 });
    }
    // VTEX clásico (DIDO): var skuJson_0 = {skus:[{skuname, bestPrice, listPrice, available}]} con precios en centavos
    if (!out.length) {
      const m = html.match(/skuJson_0\s*=\s*(\{[\s\S]*?\});\s*(?:CATALOG_SDK|<\/script>|var )/);
      if (m) { try {
        const d = JSON.parse(m[1]);
        for (const k of d.skus || []) {
          const precio = k.bestPrice / 100, lista = k.listPrice / 100;
          const nombre = [k.skuname, ...Object.values(k.dimensions || {})].join(' ');
          out.push({ etiqueta: k.skuname, kg: kgDe(nombre), precio, precioNormal: lista > precio ? lista : null, disponible: !!k.available });
        }
      } catch {} }
    }
    // Una sola presentación sin tamaño en su nombre: se toma del nombre del producto.
    if (out.length === 1 && !out[0].kg) out[0].kg = kgDe(leerPrecio(html).nombre);
    return out.length ? out : null;
  },
  // Homecenter: "price":[{type:"INTERNET", priceWithoutFormatting}, {type:"NORMAL", ...}]; un tamaño por página
  homecenter(html) {
    const i = html.indexOf('"price":[{"label"'); if (i < 0) return null;
    let precios; try { precios = JSON.parse(arregloEn(html, i + 8)); } catch { return null; }
    const de = tipo => precios.find(p => p.type === tipo)?.priceWithoutFormatting || null;
    const precio = de('INTERNET') || de('NORMAL'), normal = de('NORMAL');
    const ld = leerPrecio(html);
    return [{ etiqueta: ld.nombre, kg: null, precio, precioNormal: normal > precio ? normal : null, disponible: /"hasStock":true/.test(html) }];
  },
};
// Shopify (Ceba): /products/x.js con variantes [ciudad / tamaño], precios en centavos.
export function leerShopify(json) {
  const d = JSON.parse(json);
  return d.variants.map(v => {
    const ops = v.options || [];
    const ciudad = ops.find(o => /bogot|medell|barranq|pereira|cali|bucaram|cartag/i.test(o)) || null;
    const tam = ops.find(o => kgDe(o)) || d.title;
    const precio = v.price / 100, normal = (v.compare_at_price || 0) / 100;
    return { etiqueta: `${tam}${ciudad ? ' · ' + ciudad : ''}`, kg: kgDe(tam), ciudad, precio, precioNormal: normal > precio ? normal : null, disponible: !!v.available };
  });
}
export function leerVariantes(tipo, html) {
  const r = LECTORES[tipo]?.(html);
  if (r?.length) return r;
  const p = leerPrecio(html);
  return p.precio ? [{ etiqueta: p.nombre, kg: kgDe(p.nombre), precio: p.precio, precioNormal: p.precioNormal, disponible: p.disponible }] : [];
}
