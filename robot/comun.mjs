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
