// TEMPORAL (rama robot-pequenos): descarga páginas oficiales de los fabricantes para leer sus tablas de ración.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { traer, reglasRobots, permitido, dormir } from './comun.mjs';

const urls = JSON.parse(fs.readFileSync('robot/fabricantes-urls.json', 'utf8'));
const log = [];
const robotsCache = {};
for (const u of urls) {
  const o = new URL(u).origin;
  if (!robotsCache[o]) { const rb = await traer(o + '/robots.txt'); robotsCache[o] = rb.ok ? reglasRobots(rb.texto).reglas : []; }
  if (!permitido(robotsCache[o], u)) { log.push(`robots no permite ${u}`); continue; }
  const r = await traer(u, { timeout: 40000 }); await dormir(2000);
  log.push(`${r.status} ${u} → ${r.url} (${r.texto.length})`);
  if (!r.ok) continue;
  const nombre = u.replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/gi, '_').slice(0, 150);
  fs.writeFileSync(`robot/crudo/${nombre}.html.gz`, zlib.gzipSync(r.texto));
}
fs.writeFileSync('robot/crudo/log.txt', log.join('\n'));
