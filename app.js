import { crearStore, PERROS_ANTERIORES, administradores } from './store.js?v=22';
import { CATALOGO_INICIAL, TIENDAS_INICIALES } from './datos-iniciales.js?v=22';
import { DATOS_FABRICANTES, tablaParaGuardar } from './datos-fabricantes.js?v=22';
import { CATALOGO_RAZAS } from './datos-catalogo-razas.js?v=22';
import { RAZAS_EXTRA, CRIOLLOS, ALIAS_CRIOLLO, CRIOLLO_POR_TAMANO } from './razas.js?v=22';
import { RAZAS_GATO, CRIOLLOS_GATO, criolloGatoDe, VACUNAS_GATO } from './gatos.js?v=22';
import { CATALOGO_GATOS } from './datos-catalogo-gatos.js?v=22';
import { gramosTabla, gramosEnergia, gramosExcel, leerTablaTexto, tablaATexto, filaPesoAdulto } from './racion.js?v=22';

/* =========================================================
   Definiciones
   ========================================================= */
// Las mascotas ya no están fijas: salen del hogar en Firestore.
let IDS = [];
const ESPECIES = [['perro', 'Perro'], ['gato', 'Gato']];
const TAMANOS = [['pequeno', 'Pequeño'], ['mediano', 'Mediano'], ['grande', 'Grande'], ['gigante', 'Gigante']];
const TAMANO_RAZA = { Gigante: 'gigante', Grande: 'grande', Mediano: 'mediano', 'Pequeño': 'pequeno', Toy: 'pequeno' };
const PAGINAS = ['catalogo', 'tiendas', 'hogar', 'precios'];
const etiqueta = (lista, v) => (lista.find(([k]) => k === v) || [, ''])[1];
const SECCIONES = ['dashboard', 'perfil', 'raza', 'crecimiento', 'salud', 'veterinario'];

const CAMPOS_PERFIL = [
  { k: 'nombre', l: 'Nombre', t: 'text' },
  { k: 'especie', l: 'Especie', t: 'select', ops: 'ESPECIES' },
  { k: 'raza', l: 'Raza (como quieras escribirla)', t: 'text' },
  { k: 'razaId', l: 'Estándar de raza para comparar', t: 'select', ops: 'RAZAS' },
  { k: 'tamano', l: 'Tamaño (si no se elige, se toma de la raza)', t: 'select', ops: 'TAMANOS' },
  { k: 'sexo', l: 'Sexo', t: 'select', ops: ['', 'Macho', 'Hembra'] },
  { k: 'nacimiento', l: 'Fecha de nacimiento', t: 'date' },
  { k: 'llegada', l: 'Llegada a casa', t: 'date' },
  { k: 'color', l: 'Color y señas', t: 'text' },
  { k: 'microchip', l: 'Microchip', t: 'text' },
  { k: 'esterilizado', l: 'Esterilizado', t: 'select', ops: ['', 'Sí', 'No'] },
  { k: 'pesoAdultoEsperado', l: 'Peso adulto esperado (kg; vacío = el de su raza)', t: 'number', ayuda: 'Ej.: 70' },
  { k: 'concentradoId', l: 'Concentrado actual (del catálogo)', t: 'select', ops: 'CATALOGO' },
  { k: 'alimento', l: 'Alimento (nota libre)', t: 'text' },
  { k: 'consumo', l: 'Consumo diario (g)', t: 'number', entero: true },
  { k: 'costoAlimento', l: 'Costo mensual del alimento (COP)', t: 'number', entero: true },
  { k: 'veterinario', l: 'Veterinario de cabecera', t: 'text' },
  { k: 'telefonoVet', l: 'Teléfono del veterinario', t: 'tel' },
  { k: 'notas', l: 'Notas (alergias, carácter, cuidados)', t: 'textarea' },
];

const TIPOS = {
  vacuna: { titulo: 'Vacuna', icono: 'jeringa', campos: [
    { k: 'nombre', l: 'Vacuna', t: 'text', req: true },
    { k: 'fecha', l: 'Fecha aplicada', t: 'date', req: true },
    { k: 'proxima', l: 'Próxima dosis', t: 'date' },
    { k: 'notas', l: 'Notas', t: 'textarea' },
  ] },
  desparasitacion: { titulo: 'Desparasitación', icono: 'gota', campos: [
    { k: 'nombre', l: 'Producto', t: 'text', req: true },
    { k: 'fecha', l: 'Fecha', t: 'date', req: true },
    { k: 'proxima', l: 'Próxima', t: 'date' },
    { k: 'notas', l: 'Notas', t: 'textarea' },
  ] },
  peso: { titulo: 'Medición', icono: 'pesa', campos: [
    { k: 'fecha', l: 'Fecha', t: 'date', req: true },
    { k: 'kg', l: 'Peso (kg)', t: 'number', ayuda: 'Ej.: 18,5' },
    { k: 'altura', l: 'Altura a la cruz (cm)', t: 'number', ayuda: 'Ej.: 62,5' },
    { k: 'notas', l: 'Notas', t: 'textarea' },
  ] },
  cita: { titulo: 'Visita al veterinario', icono: 'estetoscopio', campos: [
    { k: 'fecha', l: 'Fecha', t: 'date', req: true },
    { k: 'motivo', l: 'Motivo', t: 'text', req: true },
    { k: 'veterinario', l: 'Veterinario o clínica', t: 'text' },
    { k: 'costo', l: 'Costo (COP)', t: 'number', entero: true },
    { k: 'proxima', l: 'Próximo control', t: 'date' },
    { k: 'notas', l: 'Diagnóstico y notas', t: 'textarea' },
  ] },
};

/* Íconos de línea (trazo con currentColor) */
const P = {
  casa: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5h4v5"/>',
  huella: '<ellipse cx="12" cy="16" rx="4.2" ry="3.4"/><circle cx="6.2" cy="10.2" r="1.9"/><circle cx="9.8" cy="6.6" r="1.9"/><circle cx="14.2" cy="6.6" r="1.9"/><circle cx="17.8" cy="10.2" r="1.9"/>',
  tendencia: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  corazon: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z"/>',
  estetoscopio: '<path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M10 13v2a5 5 0 0 0 10 0v-1"/><circle cx="20" cy="12" r="2"/>',
  dos: '<circle cx="8.5" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 19c.8-3 3-4.5 5.5-4.5S13.2 16 14 19"/><path d="M13 15.2c.9-.5 1.9-.7 3-.7 2.5 0 4.7 1.5 5.5 4.5"/>',
  campana: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M12 14h2M16 14h0M8 17h2M12 17h2"/>',
  regla: '<rect x="2.5" y="8" width="19" height="8" rx="1.5" transform="rotate(-35 12 12)"/><path d="M8.2 9.4l1.4 2M10.6 7.7l.9 1.3M13 6l1.4 2M15.4 4.3l.9 1.3"/>',
  pesa: '<path d="M6.5 8h11l2 12h-15Z"/><path d="M9.5 8a2.5 2.5 0 1 1 5 0"/>',
  pastel: '<path d="M4 20h16v-7H4Z"/><path d="M4 16c2 1.2 4 1.2 5.3 0 1.3 1.2 4 1.2 5.4 0 1.3 1.2 3.3 1.2 5.3 0"/><path d="M8 13v-3M12 13v-3M16 13v-3"/><path d="M8 7.5c-.6-.6-.6-1.4 0-2.5.6 1.1.6 1.9 0 2.5ZM12 7.5c-.6-.6-.6-1.4 0-2.5.6 1.1.6 1.9 0 2.5ZM16 7.5c-.6-.6-.6-1.4 0-2.5.6 1.1.6 1.9 0 2.5Z"/>',
  perro: '<path d="M5 19v-5.5L7 10h7.5l2.5-3.5h2.6l1.4 2-1.2 1.6H18V19"/><path d="M9 19v-4.5M15 19v-4.5"/><path d="M5 13.5 3 11.5"/><circle cx="18.6" cy="8.2" r=".4" fill="currentColor"/>',
  plato: '<path d="M3 12h18a9 9 0 0 1-18 0Z"/><path d="M7 12c.4-2 2.2-3 5-3s4.6 1 5 3"/>',
  jeringa: '<path d="M18 2l4 4M20 4l-3 3M17 7l-9.5 9.5-3-3L14 4Z"/><path d="M10.5 10.5l1.5 1.5M8.5 12.5l1.5 1.5M4.5 16.5 2 22l5.5-2.5"/>',
  gota: '<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  camara: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>',
  cubiertos: '<path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 21V3c-2 1.5-3 4-3 7h3"/>',
  lapiz: '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="M13.5 6.5l4 4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  mas: '<path d="M12 5v14M5 12h14"/>',
  salir: '<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
  descarga: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M4 20h16"/>',
  tienda: '<path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12v8h13v-8"/><path d="M10 20v-4.5h4V20"/>',
  libro: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5Z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5Z"/>',
};
const ico = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

const PERRO_LINEA = `<svg viewBox="0 0 120 104" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M40 30c-6-10-18-12-24-6-5 6-2 20 6 30 3 4 8 4 10 0"/>
  <path d="M40 30c6-8 18-12 30-10 14 2 22 12 26 22 3 8 10 10 14 14 3 3 2 8-3 10-6 2-14 1-20-2"/>
  <path d="M93 64c-4 6-12 8-20 6"/>
  <circle cx="70" cy="42" r="2.5" fill="currentColor"/>
  <path d="M106 58c2 0 4 1 4 3"/>
  <path d="M38 52c0 14 4 26 12 36M60 74c-2 8 0 16 4 22M50 88c-6 4-14 6-24 6"/>
</svg>`;

/* =========================================================
   Estado
   ========================================================= */
const estado = {
  perro: null, seccion: 'dashboard', resumen: false, pagina: null,
  editando: false, editarAlLlegar: false, cargando: true, usuario: null,
  grafica: 'kg',
  hogar: null, hogarDatos: {}, miembros: [], sinHogar: false, errorHogar: null, invitacion: null, invitaciones: [], cupoUsado: 0, creandoHogar: false,
  perfiles: {}, registros: {}, mascotasListas: false,
  catalogo: [], tiendas: [], conteos: null, migrando: null, precios: null, preciosTodos: false, catalogoDe: null,
  subs: [], subsRegs: {},
};
let store = null;
let dlgCtx = null;

/* =========================================================
   Utilidades
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nombreDe = id => estado.perfiles[id]?.nombre || 'Mascota';
const nombresTodos = () => IDS.length === 2 ? `${nombreDe(IDS[0])} y ${nombreDe(IDS[1])}` : 'Todas las mascotas';
const esAdmin = () => !!estado.usuario?.adminApp;
const inicial = id => esc([...nombreDe(id)][0] || '?');
const tiene = v => v !== '' && v != null && !Number.isNaN(Number(v));

function hoy() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function hoyISO() { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
function aFecha(s) { if (!s) return null; const d = new Date(s + 'T00:00:00'); return isNaN(d) ? null : d; }
function fechaCorta(s) {
  const d = aFecha(s);
  return d ? d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '') : esc(s || '');
}
function fechaNum(s) {
  const d = aFecha(s);
  return d ? `${String(d.getDate()).padStart(2, '0')} / ${String(d.getMonth() + 1).padStart(2, '0')} / ${d.getFullYear()}` : '';
}
function diasHasta(s) { const d = aFecha(s); return d ? Math.round((d - hoy()) / 86400000) : NaN; }
function cuandoRelativo(s) {
  const d = diasHasta(s);
  if (isNaN(d)) return '';
  if (d === 0) return 'Hoy';
  if (d === -1) return 'Ayer';
  if (d < 0 && d > -7) return `Hace ${-d} días`;
  return fechaCorta(s);
}
function mesesDesde(s) {
  const n = aFecha(s); if (!n) return null;
  const h = new Date();
  let m = (h.getFullYear() - n.getFullYear()) * 12 + h.getMonth() - n.getMonth();
  if (h.getDate() < n.getDate()) m--;
  return m < 0 ? null : m;
}
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const num = (v, dec = 1) => Number(v).toLocaleString('es-CO', { maximumFractionDigits: dec });
const kg = v => `${num(v)} kg`;
const cm = v => `${num(v)} cm`;
const cop = v => Number(v).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

function edad(s) {
  const m = mesesDesde(s); if (m == null) return '';
  const a = Math.floor(m / 12), r = m % 12;
  if (a === 0) return plural(r, 'mes', 'meses');
  return r ? `${plural(a, 'año', 'años')} y ${plural(r, 'mes', 'meses')}` : plural(a, 'año', 'años');
}
function edadKPI(s) {
  const n = aFecha(s); if (!n) return null;
  const dias = Math.floor((hoy() - n) / 86400000);
  if (dias < 0) return null;
  const m = mesesDesde(s);
  if (m < 24) return { valor: `${num(dias / 30.4375)} <small>meses</small>`, nota: `≈ ${num(dias, 0)} días` };
  const a = Math.floor(m / 12), r = m % 12;
  return { valor: `${a} <small>${a === 1 ? 'año' : 'años'}</small>`, nota: r ? `y ${plural(r, 'mes', 'meses')}` : '' };
}

function chipPlazo(s) {
  const d = diasHasta(s);
  if (isNaN(d)) return '';
  if (d < 0) return `<span class="chip mal">Vencida hace ${plural(-d, 'día', 'días')}</span>`;
  if (d === 0) return `<span class="chip aviso">Es hoy</span>`;
  if (d <= 14) return `<span class="chip aviso">En ${plural(d, 'día', 'días')}</span>`;
  return `<span class="chip bien">En ${d} días</span>`;
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('visible');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('visible'), 2600);
}
function banner(html) {
  const b = $('#banner');
  if (!html) { b.hidden = true; b.innerHTML = ''; return; }
  b.innerHTML = html; b.hidden = false;
}

/* =========================================================
   Estándares de raza (valores de referencia aproximados)
   Fuentes: estándares FCI y AKC y tablas de crecimiento de uso común.
   La curva de cachorro es orientativa: cada perro crece distinto.
   ========================================================= */
const RAZAS_BASE = {
  granDanes: {
    nombre: 'Gran Danés',
    alias: ['gran danes', 'grandanes', 'great dane', 'dogo aleman', 'deutsche dogge'],
    grupo: 'FCI grupo 2: molosos (dogos)',
    tamano: 'Gigante',
    peso: { macho: [64, 79], hembra: [50, 64] },
    altura: { macho: [76, 86], hembra: [71, 81] },
    notaAltura: 'La FCI pide un mínimo de 80 cm en machos y 72 cm en hembras.',
    vida: '7 a 10 años',
    adultoMeses: 18, maduroMeses: 24, seniorAnios: 6,
    crecimiento: {
      macho:  { 2: [7, 10], 3: [11, 16], 4: [16, 24], 5: [23, 32], 6: [30, 41], 7: [36, 47], 8: [41, 52], 9: [45, 57], 10: [48, 61], 12: [52, 68], 15: [58, 74], 18: [62, 79], 24: [64, 79] },
      hembra: { 2: [6, 9], 3: [9, 14], 4: [14, 21], 5: [19, 28], 6: [25, 35], 7: [29, 40], 8: [33, 44], 9: [36, 48], 10: [39, 51], 12: [43, 56], 15: [47, 61], 18: [50, 64], 24: [50, 64] },
    },
    crecimientoAltura: {
      macho:  { 2: [33, 43], 3: [43, 53], 4: [51, 64], 5: [58, 71], 6: [64, 76], 7: [66, 79], 8: [69, 81], 9: [71, 82], 10: [72, 83], 12: [74, 84], 15: [75, 86], 18: [76, 86], 24: [76, 86] },
      hembra: { 2: [30, 40], 3: [40, 50], 4: [48, 60], 5: [54, 66], 6: [59, 71], 7: [62, 74], 8: [64, 76], 9: [66, 77], 10: [67, 78], 12: [69, 79], 15: [70, 81], 18: [71, 81], 24: [71, 81] },
    },
    caracter: 'Noble, tranquilo y muy apegado a su familia. Necesita socialización temprana por su tamaño.',
    ejercicio: 'Moderado. Paseos diarios; en cachorro, evita saltos, escaleras y carreras largas.',
    pelaje: 'Corto. Cepillado semanal; revisar uñas y orejas.',
    riesgos: [
      ['Dilatación y torsión gástrica', 'Es una emergencia. Señales: abdomen hinchado, arcadas sin vomitar, inquietud. Reparte la comida en 2 o 3 tomas y evita ejercicio intenso una hora antes y después de comer. Pregunta al veterinario por la gastropexia preventiva.'],
      ['Miocardiopatía dilatada', 'Enfermedad del corazón frecuente en la raza. Pide al veterinario controles cardíacos periódicos desde adulto.'],
      ['Displasia de cadera y codo', 'Un crecimiento lento y un peso adecuado ayudan. Evita el ejercicio de impacto mientras crece.'],
      ['Osteosarcoma', 'Una cojera que no mejora en pocos días merece consulta.'],
      ['Síndrome de Wobbler', 'Inestabilidad o paso tambaleante de las patas traseras.'],
      ['Hipotiroidismo', 'Cansancio, aumento de peso o problemas de piel sin otra causa.'],
    ],
    etapas: {
      cachorro: ['Alimento para cachorro de raza gigante, sin suplementos de calcio salvo indicación veterinaria.', 'Crecer despacio es mejor que crecer rápido: vigila que no se pase del rango.', 'Varias comidas pequeñas al día.', 'Ejercicio suave y en superficies blandas.'],
      adulto: ['Mantén la condición corporal entre 4 y 5 de 9.', 'Controles cardíacos según indique el veterinario.', 'Dos o tres comidas al día por el riesgo de torsión gástrica.'],
      senior: ['En razas gigantes la etapa senior llega pronto: chequeos cada 6 meses.', 'Atención a la movilidad y al corazón.'],
    },
  },
  yorkshire: {
    nombre: 'Yorkshire Terrier',
    alias: ['yorkshire', 'yorkshire terrier', 'yorkie', 'york'],
    grupo: 'FCI grupo 3: terriers (terriers de compañía)',
    tamano: 'Toy',
    peso: { macho: [2, 3.2], hembra: [2, 3.2] },
    notaPeso: 'El estándar fija un máximo de 3,2 kg. “Miniatura” no es una variedad oficial; un adulto por debajo de 1,8 kg necesita control veterinario más cercano.',
    altura: { macho: [18, 23], hembra: [18, 23] },
    notaAltura: 'El estándar no fija altura; es un valor habitual de referencia.',
    vida: '13 a 16 años',
    adultoMeses: 12, maduroMeses: 12, seniorAnios: 9,
    crecimiento: {
      macho:  { 2: [0.5, 1.0], 3: [0.7, 1.4], 4: [0.9, 1.8], 5: [1.1, 2.2], 6: [1.3, 2.5], 7: [1.4, 2.7], 8: [1.5, 2.9], 10: [1.7, 3.1], 12: [1.8, 3.2] },
      hembra: { 2: [0.5, 1.0], 3: [0.7, 1.4], 4: [0.9, 1.8], 5: [1.1, 2.2], 6: [1.3, 2.5], 7: [1.4, 2.7], 8: [1.5, 2.9], 10: [1.7, 3.1], 12: [1.8, 3.2] },
    },
    crecimientoAltura: {
      macho:  { 2: [10, 14], 3: [12, 16], 4: [13, 18], 5: [15, 19], 6: [16, 21], 7: [16, 21], 8: [17, 22], 10: [18, 23], 12: [18, 23] },
      hembra: { 2: [10, 14], 3: [12, 16], 4: [13, 18], 5: [15, 19], 6: [16, 21], 7: [16, 21], 8: [17, 22], 10: [18, 23], 12: [18, 23] },
    },
    caracter: 'Vivaz, valiente y muy apegado. Puede ser ladrador y desconfiado con extraños.',
    ejercicio: 'Bajo a moderado. Paseos cortos y juego en casa.',
    pelaje: 'Largo y fino, sin subpelo. Cepillado diario o corte corto; es sensible al frío.',
    riesgos: [
      ['Hipoglucemia en cachorros', 'Debilidad, temblores o somnolencia. Comidas frecuentes (3 o 4 al día) y consulta urgente si aparecen señales.'],
      ['Enfermedad dental', 'Muy frecuente. Cepillado varias veces por semana y limpiezas según el veterinario. Revisar dientes de leche retenidos hacia los 6 meses.'],
      ['Colapso traqueal', 'Tos como “graznido de ganso”. Usa arnés en vez de collar.'],
      ['Luxación de rótula', 'Saltitos o cojera intermitente en una pata trasera.'],
      ['Shunt portosistémico', 'Crecimiento lento o comportamiento extraño después de comer.'],
      ['Legg-Calvé-Perthes', 'Cojera trasera progresiva, sobre todo entre los 4 y 12 meses.'],
    ],
    etapas: {
      cachorro: ['3 o 4 comidas pequeñas al día para prevenir la hipoglucemia.', 'Cuidado con caídas desde sofás o brazos.', 'Acostumbrarlo desde ya al cepillado de dientes y pelo.'],
      adulto: ['Cepillado dental frecuente.', 'Arnés en lugar de collar.', 'Vigila que no supere 3,2 kg.'],
      senior: ['Chequeos cada 6 meses, con atención a dientes, corazón y tráquea.'],
    },
  },
};
const RAZAS = { ...RAZAS_BASE, ...RAZAS_EXTRA, ...CRIOLLOS, ...RAZAS_GATO, ...CRIOLLOS_GATO };
const especieRaza = r => r?.especie || 'perro';
const ordenar = obj => Object.entries(obj).map(([k, r]) => [k, r.nombre]).sort((a, b) => a[1].localeCompare(b[1], 'es'));
// Lista de razas para elegir, según la especie (perro o gato).
const OPCIONES_RAZA_ESP = {
  perro: [['', 'Sin definir'], ...ordenar({ ...RAZAS_BASE, ...RAZAS_EXTRA }), ...Object.entries(CRIOLLOS).map(([k, r]) => [k, r.nombre])],
  gato: [['', 'Sin definir'], ...ordenar(RAZAS_GATO), ...Object.entries(CRIOLLOS_GATO).map(([k, r]) => [k, r.nombre])],
};
const opcionesRaza = esp => OPCIONES_RAZA_ESP[esp === 'gato' ? 'gato' : 'perro'];
const esGato = id => estado.perfiles[id]?.especie === 'gato';
// Palabras que cambian según la especie.
const crias = id => esGato(id) ? 'gatito' : 'cachorro';

const normalizar = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
function razaDe(id) {
  const p = estado.perfiles[id] || {};
  const esp = p.especie === 'gato' ? 'gato' : 'perro';
  if (p.razaId && RAZAS[p.razaId] && especieRaza(RAZAS[p.razaId]) === esp) return { id: p.razaId, ...RAZAS[p.razaId] };
  const t = normalizar(p.raza);
  if (!t) return null;
  // Si la raza se escribió a mano, gana el alias más largo que aparezca (así "poodle toy" no cae en "poodle").
  // Solo se buscan razas de la misma especie.
  let k = null, largo = 0;
  for (const [id, r] of Object.entries(RAZAS)) if (especieRaza(r) === esp) for (const a of r.alias) {
    const n = normalizar(a);
    if (n.length > largo && t.includes(n)) { k = id; largo = n.length; }
  }
  if (!k && ALIAS_CRIOLLO.some(a => t.includes(a))) k = esp === 'gato' ? criolloGatoDe(t) : CRIOLLO_POR_TAMANO[p.tamano] || null;
  return k ? { id: k, ...RAZAS[k] } : null;
}
// Tamaño: el elegido en la ficha o, si no hay, el de la raza.
const tamanoDe = id => esGato(id) ? '' : estado.perfiles[id]?.tamano || TAMANO_RAZA[razaDe(id)?.tamano] || '';
const concentradoDe = id => estado.catalogo.find(c => c.id === estado.perfiles[id]?.concentradoId) || null;
const nombreConc = c => c ? `${c.marca || ''} ${c.referencia || c.nombre || ''}`.trim() : '';
const textoAlimento = id => nombreConc(concentradoDe(id)) || estado.perfiles[id]?.alimento || '';
// Concentrados que sirven para la mascota: misma especie; los de una raza específica solo para esa raza
// y los generales según su tamaño. Primero los de su raza, luego los de su etapa de vida.
function concentradosPara(id) {
  const p = estado.perfiles[id] || {}, esp = p.especie || 'perro', tam = tamanoDe(id), raza = razaDe(id)?.id;
  const etapa = etapaDe(id)?.clave;
  const orden = c => (c.razas?.length ? 0 : 2) + (etapa && c.etapaVida && c.etapaVida !== etapa ? 1 : 0);
  return estado.catalogo
    .filter(c => !c.descontinuado && (c.especie || 'perro') === esp
      && (c.razas?.length ? c.razas.includes(raza) : (!tam || (c.tamanos || []).includes(tam))))
    .sort((a, b) => orden(a) - orden(b) || nombreConc(a).localeCompare(nombreConc(b), 'es'));
}
function opcionesCatalogo(id, actual) {
  const lista = concentradosPara(id);
  if (actual && !lista.some(c => c.id === actual)) {
    const c = estado.catalogo.find(x => x.id === actual);
    if (c) lista.unshift(c);
  }
  return [['', lista.length ? 'Sin elegir' : 'No hay concentrados para su raza y tamaño'],
    ...lista.map(c => [c.id, `${c.razas?.length ? '★ ' : ''}${nombreConc(c)}${c.etapa ? ' · ' + c.etapa : ''}`])];
}
const sexoClave = p => p.sexo === 'Hembra' ? 'hembra' : p.sexo === 'Macho' ? 'macho' : null;
// Rango [mín, máx] según sexo; sin sexo, se usa el rango que cubre a ambos.
function rangoSexo(obj, p) {
  const s = sexoClave(p);
  if (s) return obj[s];
  return [Math.min(obj.macho[0], obj.hembra[0]), Math.max(obj.macho[1], obj.hembra[1])];
}
function mesesEntre(desde, hasta) {
  const a = aFecha(desde), b = aFecha(hasta);
  return a && b ? (b - a) / (86400000 * 30.4375) : null;
}
// Rango esperado de peso (kg) o altura (cm) a cierta edad (meses), interpolando la curva de la raza.
function esperado(raza, p, meses, variable = 'kg') {
  if (meses == null || meses < 0) return null;
  const curvas = variable === 'kg' ? raza.crecimiento : raza.crecimientoAltura;
  const adulto = variable === 'kg' ? raza.peso : raza.altura;
  if (!curvas || !adulto) return null; // gatos: sin altura; criollos de gato: sin rango
  const s = sexoClave(p);
  const curvaDe = m => s ? curvas[s][m]
    : [Math.min(curvas.macho[m][0], curvas.hembra[m][0]), Math.max(curvas.macho[m][1], curvas.hembra[m][1])];
  const claves = Object.keys(curvas.macho).map(Number).sort((a, b) => a - b);
  if (meses < claves[0]) return null;
  if (meses >= claves[claves.length - 1]) return rangoSexo(adulto, p);
  const i = claves.findIndex(k => k > meses);
  const m0 = claves[i - 1], m1 = claves[i], f = (meses - m0) / (m1 - m0);
  const r0 = curvaDe(m0), r1 = curvaDe(m1);
  return [r0[0] + (r1[0] - r0[0]) * f, r0[1] + (r1[1] - r0[1]) * f];
}
const pesoEsperado = (raza, p, meses) => esperado(raza, p, meses, 'kg');
const medio = ([a, b]) => (a + b) / 2;

// Compara un valor con un rango y devuelve el estado.
function compararRango(v, [min, max]) {
  if (v < min * 0.85) return { cls: 'mal', txt: 'Por debajo del rango', pos: 'bajo' };
  if (v < min) return { cls: 'aviso', txt: 'Ligeramente por debajo', pos: 'bajo' };
  if (v > max * 1.15) return { cls: 'mal', txt: 'Por encima del rango', pos: 'alto' };
  if (v > max) return { cls: 'aviso', txt: 'Ligeramente por encima', pos: 'alto' };
  return { cls: 'bien', txt: 'Dentro del rango', pos: 'ok' };
}
// Compara un índice (100 = lo típico de la raza) con márgenes aceptables.
function compararIndice(v, [a, b], [a2, b2], textos) {
  if (v < a2) return { cls: 'mal', txt: textos.bajo };
  if (v < a) return { cls: 'aviso', txt: textos.algoBajo };
  if (v > b2) return { cls: 'mal', txt: textos.alto };
  if (v > b) return { cls: 'aviso', txt: textos.algoAlto };
  return { cls: 'bien', txt: textos.ok };
}

// 1 y 2. Peso y altura para su edad
function evaluarMedicion(id, variable) {
  const raza = razaDe(id), p = estado.perfiles[id], m = mediciones(id, variable)[0];
  if (!raza || !m || !p.nacimiento) return null;
  const meses = mesesEntre(p.nacimiento, m.fecha);
  const rango = esperado(raza, p, meses, variable);
  if (!rango) return null;
  const valor = Number(m[variable]);
  return { ...compararRango(valor, rango), rango, valor, meses, fecha: m.fecha,
    pct: Math.round((valor - rango[0]) / (rango[1] - rango[0]) * 100) };
}
const estadoPeso = id => evaluarMedicion(id, 'kg');
// Altura: se compara por edad solo durante el crecimiento (levante).
// De adulto la talla ya es estable: se informa frente al estándar adulto, sin contarla como indicador.
const yaAdulto = id => {
  const raza = razaDe(id), m = mesesEntre(estado.perfiles[id].nacimiento, hoyISO());
  return !!raza && m != null && m >= raza.adultoMeses;
};
function estadoAltura(id) {
  if (!yaAdulto(id)) return evaluarMedicion(id, 'altura');
  const raza = razaDe(id), p = estado.perfiles[id], m = mediciones(id, 'altura')[0];
  if (!m || !raza.altura) return null;
  const rango = rangoSexo(raza.altura, p), valor = Number(m.altura);
  return { ...compararRango(valor, rango), rango, valor, fecha: m.fecha, adulto: true };
}

// 3. Proporción peso/altura: kg por cm frente a lo típico de la raza a esa edad (100 = típico).
function estadoProporcion(id) {
  const raza = razaDe(id), p = estado.perfiles[id];
  const m = registrosDe(id, ['peso']).find(r => tiene(r.kg) && tiene(r.altura) && aFecha(r.fecha));
  if (!raza || !m || !p.nacimiento) return null;
  const meses = mesesEntre(p.nacimiento, m.fecha);
  const rk = esperado(raza, p, meses, 'kg'), rc = esperado(raza, p, meses, 'altura');
  if (!rk || !rc) return null;
  const real = Number(m.kg) / Number(m.altura), ref = medio(rk) / medio(rc);
  const indice = real / ref * 100;
  return { ...compararIndice(indice, [85, 115], [75, 125], {
      ok: 'Proporcionado', algoBajo: 'Algo delgado para su talla', bajo: 'Delgado para su talla',
      algoAlto: 'Algo pesado para su talla', alto: 'Pesado para su talla' }),
    indice, real, ref, fecha: m.fecha, meses };
}

// 4. Ritmo de crecimiento: kg por semana entre las dos últimas mediciones frente a lo esperado.
function estadoRitmo(id) {
  const raza = razaDe(id), p = estado.perfiles[id], ms = mediciones(id, 'kg');
  if (!raza || !p.nacimiento || ms.length < 2) return null;
  const b = ms[0];
  const a = ms.find(r => (aFecha(b.fecha) - aFecha(r.fecha)) / 86400000 >= 7);
  if (!a) return null;
  const semanas = (aFecha(b.fecha) - aFecha(a.fecha)) / (86400000 * 7);
  const real = (Number(b.kg) - Number(a.kg)) / semanas;
  const r1 = esperado(raza, p, mesesEntre(p.nacimiento, a.fecha), 'kg');
  const r2 = esperado(raza, p, mesesEntre(p.nacimiento, b.fecha), 'kg');
  if (!r1 || !r2) return null;
  const refSem = (medio(r2) - medio(r1)) / semanas;
  const base = { real, refSem, desde: a.fecha, hasta: b.fecha };
  // Adulto: se espera peso estable; más de 1 % por semana es un cambio rápido.
  if (refSem < medio(r2) * 0.002) {
    const pctSem = Math.abs(real) / Number(b.kg) * 100;
    return { ...base, adulto: true, ...(pctSem <= 0.5 ? { cls: 'bien', txt: 'Peso estable' }
      : pctSem <= 1 ? { cls: 'aviso', txt: real > 0 ? 'Subiendo de peso' : 'Bajando de peso' }
      : { cls: 'mal', txt: real > 0 ? 'Sube de peso rápido' : 'Baja de peso rápido' }) };
  }
  const indice = real / refSem * 100;
  return { ...base, indice, ...compararIndice(indice, [70, 130], [50, 150], {
    ok: 'Ritmo adecuado', algoBajo: 'Crece algo lento', bajo: 'Crece lento',
    algoAlto: 'Crece algo rápido', alto: 'Crece demasiado rápido' }) };
}

function indicadoresDe(id) {
  const altura = yaAdulto(id) ? null : estadoAltura(id);
  return [estadoPeso(id), altura, estadoProporcion(id), estadoRitmo(id)].filter(Boolean);
}

function etapaDe(id) {
  const raza = razaDe(id), m = mesesDesde(estado.perfiles[id].nacimiento);
  if (!raza || m == null) return null;
  if (m < raza.adultoMeses) return { clave: 'cachorro', txt: especieRaza(raza) === 'gato' ? 'Gatito en crecimiento' : 'Cachorro en crecimiento', detalle: `Alcanza su ${especieRaza(raza) === 'gato' ? 'tamaño' : 'talla'} adulto hacia los ${raza.adultoMeses} meses.` };
  if (m < raza.maduroMeses) return { clave: 'adulto', txt: 'Adulto joven', detalle: `Termina de desarrollarse hacia los ${raza.maduroMeses} meses.` };
  if (m / 12 >= raza.seniorAnios) return { clave: 'senior', txt: 'Senior', detalle: `En esta raza la etapa senior empieza hacia los ${raza.seniorAnios} años.` };
  return { clave: 'adulto', txt: 'Adulto', detalle: `Esperanza de vida de la raza: ${raza.vida}.` };
}
const rangoTxt = ([a, b], u) => `${num(a)} a ${num(b)} ${u}`;

/* =========================================================
   Consultas sobre los datos
   ========================================================= */
const registrosDe = (id, tipos) => (estado.registros[id] || []).filter(r => tipos.includes(r.tipo));
const mediciones = (id, campo) => registrosDe(id, ['peso']).filter(r => tiene(r[campo]) && aFecha(r.fecha));
const ultimaCita = id => registrosDe(id, ['cita']).find(r => r.fecha && diasHasta(r.fecha) <= 0);

// Nombre de la vacuna sin lo que cambia entre una dosis y otra ("Puppy", "2ª dosis", "refuerzo",
// laboratorio), para reconocer que "Canigen MHA2 Puppy" y "Canigen MHA2" son la misma serie.
// Los números que son parte del nombre (MHA2, Plus 5) se conservan.
const LABORATORIOS = 'virbac|zoetis|msd|merck|boehringer|ingelheim|merial|elanco';
const ORDINALES = '1ra|1era|1er|1a|2da|2a|3ra|3era|3er|3a|4ta|4a|primera?|segunda|segundo|tercera?|cuarta|cuarto';
function serieVacuna(nombre) {
  const base = normalizar(nombre);
  const serie = base
    .replace(/[ªº°]/g, 'a').replace(/[^a-z0-9ñ]+/g, ' ')
    .replace(/\b(dosis|refuerzo) \d( de \d)?\b/g, ' ').replace(/\b\d (dosis|refuerzo)\b/g, ' ')
    .replace(new RegExp(`\\b(${ORDINALES}|dosis|refuerzo|vacuna|puppy|cachorros?|${LABORATORIOS})\\b`, 'g'), ' ')
    .replace(/\b(de|para|la|el)\b/g, ' ').replace(/\s+/g, ' ').trim();
  return serie || base;
}
const claveSerie = r => r.tipo === 'cita' ? 'cita'
  : r.tipo + '|' + (r.tipo === 'vacuna' ? serieVacuna(r.nombre) : (r.nombre || '').trim().toLowerCase());

// Qué registro posterior completó cada dosis o control: { id de la dosis → registro que la completa }.
// Se reconoce por el nombre, o porque al registrar la vacuna se eligió qué dosis completa.
function completados(regs) {
  const salida = new Map(), siguiente = new Map();
  for (const r of regs) { // vienen del más reciente al más antiguo
    const k = claveSerie(r);
    if (siguiente.has(k)) salida.set(r.id, siguiente.get(k));
    siguiente.set(k, r);
  }
  for (const r of regs) {
    const anterior = r.completa && regs.find(x => x.id === r.completa && x.id !== r.id && x.tipo === r.tipo);
    if (anterior && (anterior.fecha || '') <= (r.fecha || '') && !salida.has(anterior.id)) salida.set(anterior.id, r);
  }
  return salida;
}
const TIPOS_CON_PROXIMA = ['vacuna', 'desparasitacion', 'cita'];

// Lo que sigue pendiente: registros con próxima fecha que ningún registro posterior ha completado.
function pendientes(id) {
  const regs = registrosDe(id, TIPOS_CON_PROXIMA), hechos = completados(regs);
  return regs.filter(r => r.proxima && !hechos.has(r.id)).sort((a, b) => a.proxima.localeCompare(b.proxima));
}
const nombrePendiente = r => r.tipo === 'cita' ? 'Control veterinario' : `${TIPOS[r.tipo].titulo} ${r.nombre || ''}`.trim();
const urgentes = id => pendientes(id).filter(r => diasHasta(r.proxima) <= 14).length;

function descripcion(r) {
  if (r.tipo === 'peso') {
    const partes = [tiene(r.kg) ? kg(r.kg) : '', tiene(r.altura) ? cm(r.altura) : ''].filter(Boolean);
    return `Registro de medición: ${partes.join(', ')}`;
  }
  if (r.tipo === 'cita') return `Visita al veterinario: ${r.motivo || ''}`;
  return `${TIPOS[r.tipo]?.titulo || r.tipo}: ${r.nombre || ''}`;
}

/* =========================================================
   Formularios
   ========================================================= */
function campoHTML(c, valor, pref) {
  const id = pref + c.k;
  const v = esc(valor ?? '');
  let ctl;
  if (c.t === 'textarea') ctl = `<textarea id="${id}" name="${c.k}" rows="3">${v}</textarea>`;
  else if (c.t === 'select') {
    const ops = c.ops === 'RAZAS' ? opcionesRaza(c.especie)
      : c.ops === 'ESPECIES' ? ESPECIES
      : c.ops === 'TAMANOS' ? [['', 'Según la raza'], ...TAMANOS]
      : c.ops === 'CATALOGO' ? opcionesCatalogo(estado.perro, valor)
      : c.ops.map(o => [o, o || 'Sin especificar']);
    ctl = `<select id="${id}" name="${c.k}">${ops.map(([v, t]) =>
      `<option value="${esc(v)}"${v === (valor ?? '') ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  } else if (c.t === 'number') {
    // Campo de texto con teclado numérico: acepta coma o punto decimal (18,5 o 18.5).
    const mostrado = valor === '' || valor == null ? '' : c.entero ? String(valor) : String(valor).replace('.', ',');
    const patron = c.entero ? '[0-9][0-9., ]*' : '[0-9]+([.,][0-9]{1,3})?';
    const titulo = c.entero ? 'Solo números, por ejemplo 180000 o 180.000' : 'Número con hasta 3 decimales, por ejemplo 18,5';
    ctl = `<input id="${id}" name="${c.k}" type="text" inputmode="${c.entero ? 'numeric' : 'decimal'}" autocomplete="off"
      pattern="${patron}" title="${titulo}" ${c.ayuda ? `placeholder="${esc(c.ayuda)}"` : ''} value="${esc(mostrado)}"${c.req ? ' required' : ''}>`;
  } else {
    ctl = `<input id="${id}" name="${c.k}" type="${c.t}" value="${v}"${c.ayuda ? ` placeholder="${esc(c.ayuda)}"` : ''}${c.req ? ' required' : ''}${c.lista ? ` list="${id}-lista" autocomplete="off"` : ''}>`
      + (c.lista ? `<datalist id="${id}-lista">${c.lista.map(o => `<option value="${esc(o)}">`).join('')}</datalist>` : '');
  }
  // El tamaño de raza solo aplica a perros: en gatos se oculta.
  const oculto = c.k === 'tamano' && c.especie === 'gato' ? ' hidden' : '';
  return `<div class="campo${c.t === 'textarea' ? ' campo-ancho' : ''}" data-campo="${c.k}"${oculto}><label for="${id}">${c.l}</label>${ctl}</div>`;
}
function leerForm(form, campos) {
  const fd = new FormData(form), out = {};
  for (const c of campos) {
    const v = String(fd.get(c.k) ?? '').trim();
    if (c.t !== 'number' || v === '') { out[c.k] = v; continue; }
    // Enteros: se quitan separadores de miles. Decimales: la coma pasa a punto.
    const n = c.entero ? Number(v.replace(/[^0-9]/g, '')) : Number(v.replace(/\s/g, '').replace(',', '.'));
    out[c.k] = Number.isFinite(n) ? n : '';
  }
  return out;
}

/* =========================================================
   Barra lateral y barra superior
   ========================================================= */
const rutaDe = (perro, seccion) => seccion === 'dashboard' ? perro : `${perro}-${seccion}`;

function renderSidebar() {
  const id = estado.perro;
  const actual = s => !estado.resumen && !estado.pagina && estado.seccion === s ? ' aria-current="page"' : '';
  const pag = s => estado.pagina === s ? ' aria-current="page"' : '';
  const nav = [
    ['dashboard', 'casa', 'Dashboard'],
    ['perfil', 'huella', `Perfil de ${esc(nombreDe(id))}`],
    ['raza', id && esGato(id) ? 'huella' : 'perro', 'Raza y estándar'],
    ['crecimiento', 'tendencia', 'Crecimiento'],
    ['salud', 'corazon', 'Salud'],
    ['veterinario', 'estetoscopio', 'Veterinario'],
  ];
  $('#sidebar').innerHTML = `
    <div class="marca">
      ${PERRO_LINEA}
      <div><div class="marca-nombre">DOGS LIFE</div><div class="marca-lema">Canine Health &amp; Lifestyle</div></div>
    </div>
    <div class="perros" role="group" aria-label="Elegir mascota">
      ${IDS.map(p => `<button class="perro-btn" data-ir="${rutaDe(p, estado.resumen || estado.pagina ? 'dashboard' : estado.seccion)}" aria-pressed="${!estado.resumen && !estado.pagina && p === id}">
        <span class="avatar">${estado.perfiles[p].foto ? `<img src="${esc(estado.perfiles[p].foto)}" alt="">` : inicial(p)}</span>
        <span>${esc(nombreDe(p))}</span></button>`).join('')}
      ${estado.hogar ? `<button class="perro-btn perro-agregar" data-accion="nueva-mascota">${ico('mas')}<span>Agregar mascota</span></button>` : ''}
    </div>
    <nav class="nav">
      ${id ? nav.map(([s, i, t]) => `<a href="#${rutaDe(id, s)}"${actual(s)}>${ico(i)}<span>${t}</span></a>`).join('') : ''}
      ${estado.hogar ? `<div class="nav-sep"></div>
      <a href="#resumen"${estado.resumen ? ' aria-current="page"' : ''}>${ico('dos')}<span>${esc(nombresTodos())}</span></a>
      <a href="#hogar"${pag('hogar')}>${ico('casa')}<span>Hogar</span></a>
      <a href="#precios"${pag('precios')}>${ico('tienda')}<span>Precios</span></a>
      ${esAdmin() ? `<a href="#catalogo"${pag('catalogo')}>${ico('libro')}<span>Catálogo</span></a>
      <a href="#tiendas"${pag('tiendas')}>${ico('tienda')}<span>Tiendas</span></a>` : ''}` : ''}
    </nav>
    <div class="lema-card">
      ${ico('huella', 'huella')}
      Un gran compañero,<br>una gran historia.
      <svg class="montes" viewBox="0 0 200 70" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 70V52l30-20 18 12 34-34 26 22 20-14 30 26 22-10 20 14v22Z" fill="rgba(237,230,214,.10)"/>
        <path d="M0 70V60l26-12 22 8 30-22 28 18 22-8 30 16 24-6 18 8v8Z" fill="rgba(237,230,214,.16)"/>
      </svg>
    </div>`;
}

function renderSesion() {
  const u = estado.usuario, el = $('#sesion');
  if (!u) { el.innerHTML = ''; return; }
  const n = estado.hogar && estado.perro && !estado.resumen && !estado.pagina ? urgentes(estado.perro) : 0;
  const campana = estado.hogar && estado.perro
    ? `<button class="icono-btn" data-ir="${rutaDe(estado.perro, 'salud')}" aria-label="Recordatorios${n ? `: ${n} próximos` : ''}">${ico('campana')}${n ? `<span class="insignia">${n}</span>` : ''}</button>`
    : '';
  el.innerHTML = `${campana}<span class="usuario"><span class="avatar">${esc([...(u.nombre || '?')][0])}</span></span>
       <button class="btn btn-claro btn-mini" data-accion="salir">${ico('salir')}Salir</button>`;
}

/* =========================================================
   Render principal
   ========================================================= */
function render() {
  renderSidebar();
  renderSesion();
  const main = $('#main');

  if (estado.cargando) { main.innerHTML = '<p class="cargando">Cargando…</p>'; return; }

  const u = estado.usuario;
  if (!u) {
    main.innerHTML = `<section class="card login">${PERRO_LINEA}<h1>DOGS LIFE</h1>
        <p>Entra con tu cuenta de Google para ver y cuidar a tus mascotas. Si te invitaron, aquí mismo entras a tu hogar.</p>
        <button class="btn btn-primario" data-accion="entrar">Entrar con Google</button></section>`;
    return;
  }
  if (!u.valida || estado.errorHogar || (estado.sinHogar && !u.adminApp && !estado.invitacion)) {
    const txt = estado.errorHogar ? estado.errorHogar
      : MOTIVOS[u.motivo] ? MOTIVOS[u.motivo](esc(u.email))
      : `La cuenta ${esc(u.email)} todavía no tiene acceso. DOGS LIFE funciona solo con invitación: pide a quien te recomendó la app que agregue este correo y vuelve a entrar.`;
    main.innerHTML = `<section class="card login">${PERRO_LINEA}<h1>Sin acceso</h1><p>${txt}</p>
        <button class="btn btn-sec" data-accion="salir">Entrar con otra cuenta</button></section>`;
    return;
  }
  if (estado.sinHogar) { main.innerHTML = u.adminApp ? vistaPreparar() : estado.invitacion?.tipo === 'hogar' ? vistaUnirse() : vistaCrearHogar(); return; }
  if (!estado.mascotasListas) { main.innerHTML = '<p class="cargando">Cargando…</p>'; return; }

  if (estado.pagina === 'catalogo') { main.innerHTML = vistaCatalogo(); return; }
  if (estado.pagina === 'tiendas') { main.innerHTML = vistaTiendas(); return; }
  if (estado.pagina === 'hogar') { main.innerHTML = vistaHogar(); return; }
  if (estado.pagina === 'precios') { main.innerHTML = vistaPrecios(); return; }
  if (!IDS.length) {
    main.innerHTML = `<section class="card login">${PERRO_LINEA}<h1>Sin mascotas</h1><p>Este hogar todavía no tiene mascotas.</p>
      <button class="btn btn-primario" data-accion="nueva-mascota">${ico('mas')}Agregar mascota</button></section>`;
    return;
  }
  if (estado.resumen) { main.innerHTML = vistaResumen(); return; }
  const vistas = { dashboard: vistaDashboard, perfil: vistaPerfil, raza: vistaRaza, crecimiento: vistaCrecimiento, salud: vistaSalud, veterinario: vistaVeterinario };
  // No borrar lo que se está escribiendo en la ficha si llega una actualización.
  if (estado.seccion === 'perfil' && estado.editando && $('#form-ficha')) return;
  main.innerHTML = vistas[estado.seccion](estado.perro);
  if (estado.seccion === 'perfil' && estado.editando) $('#p-nombre')?.focus();
}

const MOTIVOS = {
  'sin-correo': () => 'La cuenta no tiene un correo asociado.',
  'proveedor': e => `La cuenta ${e} no entró con Google. Usa “Entrar con Google”.`,
  'no-verificado': e => `El correo ${e} no está verificado en Google.`,
};

/* =========================================================
   Dashboard
   ========================================================= */
function vistaDashboard(id) {
  return `${heroHTML(id)}${kpisHTML(id)}
    <div class="fila-media">${evolucionHTML(id)}${saludCardHTML(id)}${fotoCardHTML(id)}</div>
    <div class="fila-baja">${nutricionHTML(id)}${actividadHTML(id)}${recordatoriosHTML(id)}</div>`;
}

function heroHTML(id) {
  const p = estado.perfiles[id];
  const portada = p.portada || p.foto;
  const datos = [
    ['calendario', 'Nacimiento', fechaNum(p.nacimiento)],
    ['casa', 'Llegada a casa', fechaNum(p.llegada)],
    ['perro', 'Raza', esc(p.raza || razaDe(id)?.nombre || '')],
  ].filter(d => d[2]);
  return `<section class="hero" aria-label="Portada de ${esc(nombreDe(id))}">
    <div class="hero-foto">${portada ? `<img src="${esc(portada)}" alt="Foto de ${esc(nombreDe(id))}">` : `<div class="hero-vacia">${PERRO_LINEA}</div>`}</div>
    <label class="btn btn-mini hero-portada">${ico('camara')}${p.portada ? 'Cambiar portada' : 'Poner portada'}
      <input type="file" accept="image/*" class="sr-only" data-foto="portada"></label>
    <div class="hero-texto">
      <p class="hero-pre">Bienvenido a</p>
      <h1>${esc(nombreDe(id))} Life</h1>
      <p class="hero-lema">Su salud, crecimiento y felicidad, en un solo lugar.</p>
      <div class="hero-adorno">${ico('huella')}</div>
    </div>
    ${datos.length
      ? `<div class="hero-ficha">${datos.map(([i, l, v]) => `<div class="hero-dato">${ico(i)}<div><small>${l}</small><strong>${v}</strong></div></div>`).join('')}</div>`
      : `<div class="hero-ficha"><div class="hero-dato">${ico('lapiz')}<div><small>Ficha sin completar</small><button class="enlace" data-ir="${rutaDe(id, 'perfil')}" data-editar>Completar perfil ${ico('flecha')}</button></div></div></div>`}
  </section>`;
}

function sparkline(valores) {
  if (valores.length < 2) return '';
  const mn = Math.min(...valores), mx = Math.max(...valores), r = mx - mn || 1;
  const pts = valores.map((v, i) => `${(i / (valores.length - 1) * 66 + 2).toFixed(1)},${(27 - (v - mn) / r * 23).toFixed(1)}`).join(' ');
  return `<svg class="sparkline" viewBox="0 0 70 30" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
function delta(lista, campo, fmt) {
  if (lista.length < 2) return lista.length ? fechaCorta(lista[0].fecha) : 'Sin registros';
  const d = Number(lista[0][campo]) - Number(lista[1][campo]);
  const signo = d > 0 ? '+' : d < 0 ? '−' : '±';
  const cls = d > 0 ? 'sube' : d < 0 ? 'baja' : '';
  return `<span class="${cls}">${d > 0 ? '↑' : d < 0 ? '↓' : ''} ${signo}${fmt(Math.abs(d))}</span><br>vs. medición anterior`;
}

function chipRaza(e, id) {
  if (!e) return '';
  return `<button class="chip ${e.cls} chip-btn" data-ir="${rutaDe(id, 'raza')}" title="Ver estándar de la raza">${e.cls === 'neutro' ? e.txt : e.txt.replace(' del rango', '').replace('Dentro', 'En rango de raza')}</button>`;
}
function kpisHTML(id) {
  const p = estado.perfiles[id];
  const pesos = mediciones(id, 'kg'), alturas = mediciones(id, 'altura');
  const e = edadKPI(p.nacimiento);
  const ind = indicadoresDe(id), enRango = ind.filter(i => i.cls === 'bien').length;
  const tarjeta = (icono, label, cuerpo) =>
    `<div class="card kpi"><div class="kpi-icono">${ico(icono)}</div><div>${`<div class="kpi-label">${label}</div>`}${cuerpo}</div></div>`;
  return `<section class="kpis" aria-label="Indicadores">
    ${tarjeta('pesa', 'Peso actual', pesos.length
      ? `<div class="kpi-fila"><div class="kpi-valor">${num(pesos[0].kg)} <small>kg</small></div>${sparkline(pesos.slice(0, 6).reverse().map(r => Number(r.kg)))}</div><div class="kpi-nota">${delta(pesos, 'kg', kg)}</div>${chipRaza(estadoPeso(id), id)}`
      : `<div class="kpi-valor">—</div><div class="kpi-nota"><button class="enlace" data-accion="agregar" data-tipo="peso">Registrar peso</button></div>`)}
    ${esGato(id) ? '' : tarjeta('regla', yaAdulto(id) ? 'Talla adulta' : 'Altura actual', alturas.length
      ? `<div class="kpi-fila"><div class="kpi-valor">${num(alturas[0].altura)} <small>cm</small></div>${sparkline(alturas.slice(0, 6).reverse().map(r => Number(r.altura)))}</div><div class="kpi-nota">${delta(alturas, 'altura', cm)}</div>${chipRaza(estadoAltura(id), id)}`
      : `<div class="kpi-valor">—</div><div class="kpi-nota"><button class="enlace" data-accion="agregar" data-tipo="peso">Registrar altura</button></div>`)}
    ${tarjeta('pastel', 'Edad', e
      ? `<div class="kpi-valor">${e.valor}</div><div class="kpi-nota">${e.nota ? `(${e.nota})` : ''}</div>`
      : `<div class="kpi-valor">—</div><div class="kpi-nota">Agrega su fecha de nacimiento</div>`)}
    ${tarjeta(esGato(id) ? 'huella' : 'perro', 'Desarrollo según raza', ind.length
      ? `<button class="kpi-boton" data-ir="${rutaDe(id, 'raza')}"><div class="kpi-valor">${enRango} <small>de ${ind.length} en rango</small></div>
          <div class="semaforo">${ind.map(i => `<span class="semaforo-punto ${i.cls}" title="${esc(i.txt)}"></span>`).join('')}</div></button>`
      : `<div class="kpi-valor">—</div><div class="kpi-nota"><button class="enlace" data-ir="${rutaDe(id, 'raza')}">${razaDe(id) ? 'Completar datos' : 'Elegir raza'} ${ico('flecha')}</button></div>`)}
    ${tarjeta('plato', 'Alimento actual', textoAlimento(id)
      ? `<div class="kpi-valor texto">${esc(textoAlimento(id))}</div><div class="kpi-nota"><button class="enlace" data-ir="${rutaDe(id, 'perfil')}">Ver detalles ${ico('flecha')}</button></div>`
      : `<div class="kpi-valor">—</div><div class="kpi-nota"><button class="enlace" data-ir="${rutaDe(id, 'perfil')}" data-editar>Agregar alimento</button></div>`)}
  </section>`;
}

/* Gráfica de evolución con ejes */
function pasoBonito(rango) {
  const bruto = rango / 4, pot = 10 ** Math.floor(Math.log10(bruto || 1)), n = bruto / pot;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * pot;
}
function graficaHTML(id, campo) {
  const unidad = campo === 'kg' ? 'kg' : 'cm';
  const pts = mediciones(id, campo).map(r => ({ t: aFecha(r.fecha).getTime(), v: Number(r[campo]), f: r.fecha })).sort((a, b) => a.t - b.t);
  if (pts.length < 2) {
    return `<p class="grafica-vacia">Con dos mediciones de ${campo === 'kg' ? 'peso' : 'altura'} aparece la curva de crecimiento.
      <button class="enlace" data-accion="agregar" data-tipo="peso">Agregar medición ${ico('flecha')}</button></p>`;
  }
  const W = 460, H = 240, L = 36, R = 12, T = 12, B = 28;
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t;
  // Referencia de la raza (solo peso): rango esperado en cada fecha del período.
  const raza = razaDe(id), perfil = estado.perfiles[id];
  let ref = [];
  if (raza && perfil.nacimiento) {
    const pasos = 24;
    for (let i = 0; i <= pasos; i++) {
      const t = t0 + (t1 - t0) * i / pasos;
      const r = esperado(raza, perfil, (t - aFecha(perfil.nacimiento).getTime()) / (86400000 * 30.4375), campo);
      if (r) ref.push({ t, min: r[0], max: r[1] });
    }
  }
  const vals = [...pts.map(p => p.v), ...ref.map(r => r.max)];
  const paso = pasoBonito(Math.max(...vals) - Math.min(0, ...vals) || 1);
  const ymin = Math.min(0, Math.floor(Math.min(...vals) / paso) * paso);
  const ymax = Math.ceil(Math.max(...vals) / paso) * paso || paso;
  const x = t => L + (t - t0) / (t1 - t0 || 1) * (W - L - R);
  const y = v => T + (1 - (v - ymin) / (ymax - ymin)) * (H - T - B);
  let rejilla = '';
  for (let v = ymin; v <= ymax + 1e-9; v += paso) {
    rejilla += `<line class="g-rejilla" x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/>
      <text class="g-eje" x="${L - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${num(v)}</text>`;
  }
  // Etiquetas de mes: una por mes distinto, máximo 7.
  const meses = [];
  for (const p of pts) {
    const d = new Date(p.t), k = d.getFullYear() * 12 + d.getMonth();
    if (!meses.some(m => m.k === k)) meses.push({ k, t: p.t, txt: d.toLocaleDateString('es-CO', { month: 'short' }).replace('.', '') });
  }
  const cada = Math.ceil(meses.length / 7);
  const etiquetas = meses.filter((_, i) => i % cada === 0).map(m =>
    `<text class="g-eje" x="${x(m.t).toFixed(1)}" y="${H - 8}" text-anchor="middle">${m.txt.charAt(0).toUpperCase() + m.txt.slice(1)}</text>`).join('');
  const linea = pts.map(p => `${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const area = `${x(t0).toFixed(1)},${y(ymin).toFixed(1)} ${linea} ${x(t1).toFixed(1)},${y(ymin).toFixed(1)}`;
  const banda = ref.length > 1
    ? `<polygon class="g-banda" points="${[...ref.map(r => `${x(r.t).toFixed(1)},${y(r.max).toFixed(1)}`), ...ref.slice().reverse().map(r => `${x(r.t).toFixed(1)},${y(r.min).toFixed(1)}`)].join(' ')}"/>
       <polyline class="g-ref" points="${ref.map(r => `${x(r.t).toFixed(1)},${y((r.min + r.max) / 2).toFixed(1)}`).join(' ')}"/>` : '';
  return `<div class="leyenda"><i></i>${campo === 'kg' ? 'Peso (kg)' : 'Altura (cm)'}${banda ? `<i class="ref"></i>Referencia ${esc(raza.nombre)}` : ''}</div>
    <div class="grafica-envoltura"><figure class="grafica" style="margin:0">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución de ${campo === 'kg' ? 'peso' : 'altura'}: de ${num(pts[0].v)} a ${num(pts[pts.length - 1].v)} ${unidad}">
        ${rejilla}
        <polygon class="g-area" points="${area}"/>
        ${banda}
        <polyline class="g-linea" points="${linea}"/>
        ${pts.map(p => `<circle class="g-punto" cx="${x(p.t).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="5"><title>${fechaCorta(p.f)}: ${num(p.v)} ${unidad}</title></circle>`).join('')}
        ${etiquetas}
      </svg></figure></div>`;
}
function evolucionHTML(id) {
  return `<section class="card evolucion">
    <div class="card-cabeza">
      <h2 class="card-titulo">Evolución de ${esc(nombreDe(id))}</h2>
      <div class="pestanas" role="tablist" aria-label="Variable">
        <button role="tab" aria-selected="${estado.grafica === 'kg'}" data-accion="grafica" data-campo="kg">Peso</button>
        ${esGato(id) ? '' : `<button role="tab" aria-selected="${estado.grafica === 'altura'}" data-accion="grafica" data-campo="altura">Altura</button>`}
      </div>
    </div>
    <div id="grafica">${graficaHTML(id, esGato(id) ? 'kg' : estado.grafica)}</div>
  </section>`;
}

function saludCardHTML(id) {
  const p = estado.perfiles[id];
  const eventos = registrosDe(id, ['vacuna', 'desparasitacion', 'cita'])
    .filter(r => r.fecha && diasHasta(r.fecha) <= 0)
    .map(r => ({ fecha: r.fecha, icono: TIPOS[r.tipo].icono, texto: esc(r.tipo === 'cita' ? r.motivo || 'Visita al veterinario' : `${TIPOS[r.tipo].titulo}: ${r.nombre || ''}`) }));
  if (p.llegada && diasHasta(p.llegada) <= 0) eventos.push({ fecha: p.llegada, icono: 'casa', texto: 'Llegada a casa' });
  eventos.sort((a, b) => b.fecha.localeCompare(a.fecha));
  const recientes = eventos.slice(0, 3).reverse();
  const prox = pendientes(id)[0];
  const items = recientes.map(e => `<li class="lt-item"><span class="lt-check">${ico('check')}</span><span class="lt-icono">${ico(e.icono)}</span>
      <div class="lt-cuerpo"><div class="lt-fecha">${fechaCorta(e.fecha)}</div><div class="lt-texto">${e.texto}</div></div></li>`).join('');
  const proximo = prox ? `<li class="lt-item proximo"><span class="lt-check pendiente"></span><span class="lt-icono">${ico('calendario')}</span>
      <div class="lt-cuerpo"><div class="lt-fecha">Próximo: ${esc(nombrePendiente(prox))} ${chipPlazo(prox.proxima)}</div><div class="lt-texto">${fechaCorta(prox.proxima)}</div></div></li>` : '';
  return `<section class="card">
    <div class="card-cabeza"><h2 class="card-titulo">${ico('corazon')}Salud y controles</h2>
      <button class="enlace" data-ir="${rutaDe(id, 'salud')}">Ver historial ${ico('flecha')}</button></div>
    ${items || proximo ? `<ul class="linea-tiempo">${items}${proximo}</ul>`
      : `<p class="vacio">Registra vacunas, desparasitaciones y visitas para ver aquí su historia de salud.</p>`}
  </section>`;
}

function fotoCardHTML(id) {
  const p = estado.perfiles[id];
  return `<section class="card foto-card" aria-label="Foto de ${esc(nombreDe(id))}">
    ${p.foto ? `<img src="${esc(p.foto)}" alt="Foto de ${esc(nombreDe(id))}">` : `<div class="vacia">${PERRO_LINEA}</div>`}
    <label class="btn btn-mini btn-foto">${ico('camara')}${p.foto ? 'Cambiar foto' : 'Subir foto'}
      <input type="file" accept="image/*" class="sr-only" data-foto="foto"></label>
    <div class="foto-nombre">${esc(nombreDe(id))} ${ico('corazon')}</div>
  </section>`;
}

function nutricionHTML(id) {
  const p = estado.perfiles[id];
  const c = concentradoDe(id);
  const r = racionDe(id);
  const hay = textoAlimento(id) || tiene(p.consumo) || tiene(p.costoAlimento);
  return `<section class="card">
    <div class="card-cabeza"><h2 class="card-titulo">${ico('cubiertos')}Nutrición</h2>
      <button class="enlace" data-ir="${rutaDe(id, 'perfil')}" data-editar>${hay ? 'Editar' : 'Completar'} ${ico('flecha')}</button></div>
    ${hay ? `<div class="nutri"><div class="nutri-icono">${ico('plato')}</div><div>
        ${textoAlimento(id) ? `<div class="nutri-alimento">${esc(textoAlimento(id))}</div>` : ''}
        ${c ? `<div class="kpi-nota">${[tiene(c.proteina) ? `Proteína ${num(c.proteina)} %` : '', tiene(c.grasa) ? `Grasa ${num(c.grasa)} %` : '', c.etapa].filter(Boolean).map(esc).join(' · ')}</div>` : ''}
        <div class="nutri-label">Ración sugerida</div>
        <div class="nutri-valor">${r.principal ? `${gramosTxt(r.principal.gramos)} g/día` : '—'}</div>
        <div class="kpi-nota">${r.principal ? esc(r.principal.corto) : esc(r.falta || 'Faltan datos para calcularla.')}${r.otroTamano ? `<span class="racion-aviso">Revisa el concentrado: es para otro tamaño de raza.</span>` : ''}
          <button class="enlace" data-ir="${rutaDe(id, 'perfil')}">Ver cálculo ${ico('flecha')}</button></div>
        <div class="nutri-label" style="margin-top:10px">Consumo registrado</div>
        <div class="nutri-valor">${tiene(p.consumo) ? `${num(p.consumo, 0)} g/día` : '—'}</div>
        <div class="nutri-label" style="margin-top:10px">Costo mensual</div>
        <div class="nutri-costo">${tiene(p.costoAlimento) ? cop(p.costoAlimento) : '—'}</div>
      </div></div>`
      : `<p class="vacio">Agrega el alimento, la porción diaria y su costo mensual en el perfil.</p>`}
  </section>`;
}

/* =========================================================
   Ración diaria de concentrado
   Depende de: marca (tabla y energía del concentrado), edad, peso registrado y raza.
   ========================================================= */
// Columna de la tabla más cercana a la edad actual (para resaltarla).
const actualCol = (r, e) => r.meses != null && r.tablaEdades.reduce((a, b) => Math.abs(b.meses - r.meses) < Math.abs(a.meses - r.meses) ? b : a) === e;
const gramosTxt = g => num(g >= 100 ? Math.round(g / 5) * 5 : Math.round(g), 0);
function racionDe(id) {
  const p = estado.perfiles[id] || {}, raza = razaDe(id), c = concentradoDe(id);
  const ultimo = mediciones(id, 'kg')[0];
  const pesoActual = ultimo ? Number(ultimo.kg) : null;
  const meses = mesesEntre(p.nacimiento, hoyISO());
  const adultoMeses = raza?.adultoMeses ?? 12;
  let pesoAdulto = null, origenAdulto = '';
  if (tiene(p.pesoAdultoEsperado)) { pesoAdulto = Number(p.pesoAdultoEsperado); origenAdulto = 'el que escribiste en el perfil'; }
  else if (raza?.peso) { pesoAdulto = medio(rangoSexo(raza.peso, p)); origenAdulto = `la mitad del rango de ${raza.nombre}${sexoClave(p) ? ` ${p.sexo === 'Hembra' ? 'hembra' : 'macho'}` : ''}`; }
  // Un cachorro cambia de peso muy rápido: un peso de hace más de 14 días ya no sirve para calcular.
  const pesoVencido = !!ultimo && meses != null && meses < adultoMeses && -diasHasta(ultimo.fecha) > 14;
  // Sin un peso real reciente, se usa el peso esperado para su edad según el estándar de la raza.
  let pesoCalc = pesoVencido ? null : pesoActual, origenPeso = pesoCalc ? `su último peso registrado (${kg(pesoCalc)}, ${fechaCorta(ultimo.fecha)})` : '';
  if (!pesoCalc && raza && meses != null) {
    const rango = pesoEsperado(raza, p, meses);
    if (rango) { pesoCalc = medio(rango); origenPeso = `el peso esperado para ${num(meses)} meses según el estándar de ${raza.nombre} (${kg(pesoCalc)}), porque no hay un peso real reciente`; }
  }
  const gato = p.especie === 'gato', cria = gato ? 'gatito' : 'cachorro';
  const datos = { pesoActual: pesoCalc, pesoAdulto, meses, adultoMeses, esterilizado: p.esterilizado, especie: gato ? 'gato' : 'perro' };
  const metodos = [];
  if (c) {
    const t = c.tablaFabricante;
    let rt = t ? gramosTabla(t, datos) : null;
    const fila = !t ? null : t.base === 'edad'
      ? (t.edadesMeses || []).map((m, i) => ({ meses: m, gramos: t.filas[0]?.gramos?.[i] }))
      : filaPesoAdulto(t, t.base === 'pesoActualEdad' ? pesoCalc : pesoAdulto);
    if (rt?.error && fila?.length && meses != null) {
      const ini = fila[0], fin = fila[fila.length - 1];
      if (meses < ini.meses && ini.meses - meses <= 1) rt = { gramos: ini.gramos, cerca: `${nombreDe(id)} tiene ${num(meses)} meses y la tabla empieza a los ${ini.meses}: se usa esa columna, la más cercana a su edad.` };
      else if (meses < ini.meses) rt = { error: `La tabla empieza a los ${ini.meses} meses (${nombreDe(id)} tiene ${num(meses)}). Al cumplir ${ini.meses} meses le corresponden ${gramosTxt(ini.gramos)} g al día.` };
      else if (meses > fin.meses) rt = { error: `La tabla termina a los ${fin.meses} meses (${nombreDe(id)} tiene ${num(meses)}). A los ${fin.meses} meses indicaba ${gramosTxt(fin.gramos)} g al día; revisa si ya le corresponde el concentrado de la siguiente etapa.` };
    }
    if (!rt) rt = { error: 'Este concentrado no tiene tabla del fabricante en el catálogo. Cópiala de la etiqueta del bulto (Catálogo → Editar).' };
    metodos.push({ clave: 'fabricante', titulo: 'Tabla del fabricante', corto: rt.cerca ? `según la tabla del fabricante (columna de ${fila[0].meses} meses)` : 'según la tabla del fabricante', ...rt,
      detalle: t ? (t.base === 'edad' ? `Gatito: la tabla da los gramos según su edad (${num(meses ?? 0)} meses), sin depender del peso.${rt.cerca ? ' ' + rt.cerca : ''}`
        : t.base === 'pesoActualEdad'
        ? `Cachorro: se cruza su edad (${num(meses ?? 0)} meses) con ${origenPeso || 'su peso (no hay)'}.${rt.cerca ? ' ' + rt.cerca : ''}`
        : t.base === 'pesoAdulto'
        ? `${gato ? 'Gatito' : 'Cachorro'}: se cruza su edad (${num(meses ?? 0)} meses) con su peso adulto esperado (${pesoAdulto ? kg(pesoAdulto) : '—'}, ${origenAdulto || 'sin dato'}).${rt.cerca ? ' ' + rt.cerca : ''}`
        : `Se usa ${origenPeso || 'su peso (no hay)'}.`) : '',
      fuente: t ? { txt: [t.fuente, t.consultado ? `consultada el ${fechaCorta(t.consultado)}` : ''].filter(Boolean).join(', '), url: t.url, nota: t.nota } : null });
    const re = gramosEnergia(c.kcalKg, datos);
    metodos.push({ clave: 'energia', titulo: 'Por calorías', corto: 'según las calorías que necesita', ...re,
      detalle: re.error ? '' : `Con ${origenPeso}, necesita ≈ ${num(re.kcal, 0)} kcal al día (${num(re.rer, 0)} kcal en reposo × ${num(re.factor)} por ser ${re.etapa}). El concentrado aporta ${num(c.kcalKg, 0)} kcal/kg.`,
      fuente: { txt: `Fórmula de uso veterinario (Pet Nutrition Alliance). Energía del concentrado: ${c.fuenteKcal || c.fuente || 'catálogo'}`,
        url: 'https://petnutritionalliance.org/wp-content/uploads/2023/03/MER.RER_.PNA_.pdf', url2: c.urlKcal, nota: `Es un promedio: cada ${gato ? 'gato' : 'perro'} puede necesitar hasta un 20 % más o menos.` + (!gato && re.factor >= 2 && !re.error ? ' En cachorros de razas grandes y gigantes suele quedar por debajo de la tabla del fabricante; cuando hay tabla, manda la tabla.' : '') } });
    if (c.gramosDiaPorEdadMeses && raza?.id === 'granDanes') {
      const rx = gramosExcel(c.gramosDiaPorEdadMeses, meses);
      metodos.push({ clave: 'excel', titulo: 'Tu Excel (Gran Danés)', corto: 'según tu Excel', ...rx,
        detalle: rx.error ? '' : `Rango de ${rx.rango} meses.`, fuente: { txt: 'Planificador de Alimentación de Juan. Valores por confirmar con la etiqueta.' } });
    }
  }
  const principal = metodos.find(m => !m.error) || null;
  let falta = '';
  if (!principal) {
    if (!c) falta = 'Elige su concentrado en el perfil.';
    else if (meses == null) falta = 'Agrega su fecha de nacimiento.';
    else if (!pesoCalc) falta = 'Registra su peso.';
  }
  const msgVencido = pesoVencido ? `Su último peso real es del ${fechaCorta(ultimo.fecha)}${pesoCalc ? `; mientras tanto se usa el peso esperado para su edad según la raza (${kg(pesoCalc)})` : ''}. Cuando lo tengas, registra su peso de hoy en Crecimiento.` : '';
  const refTabla = metodos.find(m => m.clave === 'fabricante' && /^La tabla (empieza|termina)/.test(m.error || ''));
  if (!falta && !principal && refTabla) falta = refTabla.error;
  if (!falta && !principal) {
    falta = DATOS_FABRICANTES[c.id] && !c.tablaFabricante?.filas?.length && !tiene(c.kcalKg)
      ? 'Faltan los datos oficiales de este concentrado: entra a Catálogo y toca “Cargar concentrados y datos de los fabricantes”.'
      : !tiene(c.kcalKg) && !c.tablaFabricante?.filas?.length
        ? 'Este concentrado no tiene tabla ni calorías: cópialas de la etiqueta del bulto en Catálogo → Editar.'
        : metodos.map(m => m.error).filter(Boolean)[0] || 'Faltan datos para calcularla.';
  }
  // Aviso si el concentrado no es para el tamaño de la mascota (ej.: alimento de raza gigante para un Yorkshire).
  const tam = tamanoDe(id);
  const otroTamano = c && tam && (c.tamanos || []).length && !c.tamanos.includes(tam)
    ? `Ojo: este concentrado está marcado para razas de tamaño ${c.tamanos.map(t => etiqueta(TAMANOS, t).toLowerCase()).join(', ')} y ${nombreDe(id)} es de tamaño ${etiqueta(TAMANOS, tam).toLowerCase()}. Revisa que sea el que come.` : '';
  // En cachorros el peso cambia rápido: se pide uno nuevo cada 14 días; en adultos, cada 30.
  const viejo = ultimo && -diasHasta(ultimo.fecha) > (meses != null && meses < adultoMeses ? 14 : 30) ? ultimo.fecha : null;
  const tablaEdades = !c?.tablaFabricante ? null : c.tablaFabricante.base === 'edad'
    ? c.tablaFabricante.edadesMeses.map((m, i) => ({ meses: m, gramos: c.tablaFabricante.filas[0].gramos[i] }))
    : filaPesoAdulto(c.tablaFabricante, c.tablaFabricante.base === 'pesoActualEdad' ? pesoCalc : pesoAdulto);
  return { metodos, principal, falta, msgVencido, otroTamano, tablaEdades, porEdad: c?.tablaFabricante?.base === 'edad', porPesoActual: c?.tablaFabricante?.base === 'pesoActualEdad', pesoCalc, origenPeso, pesoAdulto, origenAdulto, pesoActual, viejo, meses, raza, concentrado: c, cria };
}
function racionHTML(id) {
  const p = estado.perfiles[id], r = racionDe(id), nombre = esc(nombreDe(id));
  let cuerpo;
  if (!r.concentrado) cuerpo = `<p class="vacio">Elige el concentrado de ${nombre} en “Editar perfil” para calcular cuántos gramos debe comer al día.</p>`;
  else {
    const g = r.principal?.gramos;
    const tomas = g ? `<p class="ayuda">Repartido en 2 comidas: ${gramosTxt(g / 2)} g cada una · en 3 comidas: ${gramosTxt(g / 3)} g cada una.</p>` : '';
    let comp = '';
    if (g && tiene(p.consumo)) {
      const d = (p.consumo - g) / g * 100;
      comp = Math.abs(d) <= 10 ? `<span class="chip bien">Lo que le das (${num(p.consumo, 0)} g) coincide</span>`
        : `<span class="chip aviso">Le das ${num(p.consumo, 0)} g: ${num(Math.abs(d), 0)} % ${d > 0 ? 'más' : 'menos'} de lo calculado</span>`;
    }
    const enlace = (u, t) => /^https:\/\//.test(u || '') ? ` <a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>` : '';
    cuerpo = `<div class="racion-total">${g ? `<span class="racion-g">${gramosTxt(g)} g</span><span>al día de ${esc(nombreConc(r.concentrado))}, ${esc(r.principal.corto)}</span>`
        : `<span>${esc(r.falta || 'No se pudo calcular con los datos actuales; revisa los detalles abajo.')}</span>`}</div>
      ${r.otroTamano ? `<p class="racion-aviso">${esc(r.otroTamano)}</p>` : ''}${comp}${tomas}
      ${r.msgVencido && r.msgVencido !== r.falta ? `<p class="racion-aviso">${esc(r.msgVencido)}</p>` : ''}
      ${r.viejo && g && !r.msgVencido ? `<p class="ayuda">Usa el peso del ${fechaCorta(r.viejo)}. Registra un peso reciente para afinar el cálculo.</p>` : ''}
      <ul class="racion-metodos">${r.metodos.map(m => `<li class="${m === r.principal ? 'usado' : ''}">
        <div class="racion-fila"><strong>${esc(m.titulo)}</strong><span>${m.error ? '—' : `${gramosTxt(m.gramos)} g/día`}</span></div>
        <div class="ayuda">${esc(m.error || m.detalle)}</div>
        ${m.fuente && !m.error ? `<div class="ayuda">Fuente: ${esc(m.fuente.txt)}${enlace(m.fuente.url, 'ver')}${enlace(m.fuente.url2, 'ver ficha')}${m.fuente.nota ? `. ${esc(m.fuente.nota)}` : ''}</div>` : ''}</li>`).join('')}</ul>
      ${r.tablaEdades?.length ? `<div class="racion-tabla"><strong>Tabla de ${esc(nombreConc(r.concentrado))}${r.porEdad ? ' según la edad' : r.porPesoActual ? ` para un peso de ${kg(r.pesoCalc)}` : ` para un adulto de ${kg(r.pesoAdulto)}`}</strong>
        <div class="ayuda">${r.porEdad ? 'Gramos al día según la edad; no depende del peso.' : r.porPesoActual ? `Peso usado: ${esc(r.origenPeso)}. Gramos al día según la edad.` : `Peso adulto esperado: ${esc(r.origenAdulto)}. Gramos al día según la edad.`}</div>
        <div class="tabla-envoltura"><table class="tabla"><thead><tr><th>Edad</th>${r.tablaEdades.map(e => `<th${actualCol(r, e) ? ' class="actual"' : ''}>${e.meses} m</th>`).join('')}</tr></thead>
        <tbody><tr><td>g/día</td>${r.tablaEdades.map(e => `<td${actualCol(r, e) ? ' class="actual"' : ''}>${Number.isFinite(e.gramos) ? gramosTxt(e.gramos) : '—'}</td>`).join('')}</tr></tbody></table></div>
        ${r.meses != null ? `<div class="ayuda">Edad hoy: ${num(r.meses)} meses${r.principal?.clave === 'fabricante' ? ` → ${gramosTxt(r.principal.gramos)} g al día (entre columnas se calcula la proporción)` : ''}.</div>` : ''}</div>` : ''}
      <p class="ayuda">Es una guía de partida. Ajusta según su condición corporal y lo que diga el veterinario.</p>`;
  }
  return `<section class="card racion"><div class="card-cabeza"><h2 class="card-titulo">${ico('plato')}Ración diaria</h2></div>${cuerpo}</section>`;
}

function actividadHTML(id) {
  const recientes = [...estado.registros[id]]
    .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''))
    .slice(0, 4);
  return `<section class="card">
    <div class="card-cabeza"><h2 class="card-titulo">${ico('lapiz')}Actividad reciente</h2></div>
    ${recientes.length ? `<ul class="lista-simple">${recientes.map(r =>
      `<li>${ico(TIPOS[r.tipo]?.icono || 'huella')}<span>${esc(descripcion(r))}</span><span class="cuando">${cuandoRelativo(r.fecha)}</span></li>`).join('')}</ul>`
      : `<p class="vacio">Aquí aparecen los últimos registros de ${esc(nombreDe(id))}.</p>`}
  </section>`;
}

function recordatoriosHTML(id) {
  const lista = pendientes(id).slice(0, 4);
  return `<section class="card">
    <div class="card-cabeza"><h2 class="card-titulo">${ico('campana')}Próximos recordatorios</h2>
      <button class="enlace" data-ir="${rutaDe(id, 'salud')}">Ver salud ${ico('flecha')}</button></div>
    ${lista.length ? `<ul class="lista-simple">${lista.map(r =>
      `<li>${ico(TIPOS[r.tipo].icono)}<span>${esc(nombrePendiente(r))}</span>
        <span class="cuando">${fechaCorta(r.proxima)}<span class="punto ${diasHasta(r.proxima) < 0 ? 'vencido' : r.tipo}" title="${diasHasta(r.proxima) < 0 ? 'Vencido' : ''}"></span></span></li>`).join('')}</ul>`
      : `<p class="vacio">Cuando registres una próxima dosis o control, aparece aquí.</p>`}
  </section>`;
}

/* =========================================================
   Perfil
   ========================================================= */
function vistaPerfil(id) {
  const p = estado.perfiles[id];
  const cabeza = `<div class="seccion-cabeza"><div><h1 class="seccion-titulo">Perfil de ${esc(nombreDe(id))}</h1>
      <p class="seccion-sub">${esc([p.raza, edad(p.nacimiento)].filter(Boolean).join(', ')) || 'Completa sus datos básicos.'}</p></div>
      ${estado.editando ? '' : `<button class="btn btn-primario" data-accion="editar-ficha">${ico('lapiz')}Editar perfil</button>`}</div>`;
  let cuerpo;
  if (estado.editando) {
    cuerpo = `<form id="form-ficha" class="card">
      <div class="form-grid">${CAMPOS_PERFIL.map(c => campoHTML({ ...c, especie: p.especie || 'perro' }, p[c.k] ?? (c.k === 'especie' ? 'perro' : ''), 'p-')).join('')}</div>
      <div class="acciones"><button type="button" class="btn btn-sec" data-accion="cancelar-ficha">Cancelar</button>
        <button type="submit" class="btn btn-primario">Guardar perfil</button></div></form>`;
  } else {
    const filas = CAMPOS_PERFIL.filter(c => !['nombre', 'notas'].includes(c.k) && (c.t === 'number' ? tiene(p[c.k]) : p[c.k])).map(c => {
      let v = p[c.k];
      if (c.t === 'date') v = fechaCorta(v);
      else if (c.k === 'costoAlimento') v = cop(v);
      else if (c.k === 'consumo') v = `${num(v, 0)} g/día`;
      else if (c.k === 'pesoAdultoEsperado') v = kg(v);
      else if (c.k === 'condicion') v = `${num(v)} / 9`;
      else if (c.k === 'razaId') v = esc(RAZAS[v]?.nombre || 'Sin definir');
      else if (c.k === 'especie') v = esc(etiqueta(ESPECIES, v) || v);
      else if (c.k === 'tamano') v = esc(etiqueta(TAMANOS, v) || v);
      else if (c.k === 'concentradoId') v = esc(nombreConc(concentradoDe(id)) || 'No está en el catálogo');
      else v = esc(v);
      if (c.k === 'telefonoVet') v = `<a href="tel:${esc(String(p[c.k]).replace(/\s/g, ''))}">${v}</a>`;
      return `<div class="dato"><dt>${c.l.replace(/ \(.*\)$/, '')}</dt><dd>${v}</dd></div>`;
    }).join('');
    cuerpo = `<section class="card">
      ${filas ? `<dl class="datos">${filas}</dl>` : `<p class="vacio">Aún no hay datos. Toca “Editar perfil” para agregar raza, fechas, alimento y veterinario.</p>`}
      ${p.notas ? `<div class="notas">${esc(p.notas)}</div>` : ''}</section>`;
  }
  return `${cabeza}<div class="perfil">${fotoCardHTML(id)}${cuerpo}</div>${estado.editando ? '' : racionHTML(id) + comprarHTML(id)}`;
}

/* =========================================================
   Raza y estándar
   ========================================================= */
function barraRango(valor, [min, max], u) {
  // Escala visual: 25 % de margen a cada lado del rango ideal.
  const span = max - min || 1, lo = min - span * 0.6, hi = max + span * 0.6;
  const pct = v => Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100));
  return `<div class="rango" role="img" aria-label="${num(valor)} ${u}; rango de referencia ${rangoTxt([min, max], u)}">
    <div class="rango-pista"><span class="rango-ideal" style="left:${pct(min)}%;width:${pct(max) - pct(min)}%"></span>
      <span class="rango-marca" style="left:${pct(valor)}%"></span></div>
    <div class="rango-etiquetas"><span style="left:${pct(min)}%">${num(min)}</span><span style="left:${pct(max)}%">${num(max)}</span></div>
  </div>`;
}
function filaComparacion(icono, titulo, valor, estadoObj, detalle, barra) {
  const chip = estadoObj ? (estadoObj.cls === 'neutro' ? `<span class="chip neutro">${estadoObj.txt}</span>` : `<span class="chip ${estadoObj.cls}">${estadoObj.txt}</span>`) : '';
  return `<div class="comparacion">
    <span class="lt-icono">${ico(icono)}</span>
    <div class="comparacion-cuerpo">
      <div class="comparacion-cabeza"><span class="kpi-label">${titulo}</span>${chip}</div>
      <div class="comparacion-valor">${valor}</div>
      ${barra || ''}
      <div class="kpi-nota">${detalle}</div>
    </div></div>`;
}

/* Gráfica por edad con la franja de la raza */
function graficaEdad(id, variable) {
  const raza = razaDe(id), p = estado.perfiles[id];
  const u = variable === 'kg' ? 'kg' : 'cm';
  const nombreVar = variable === 'kg' ? 'peso' : 'altura';
  if (!raza || !p.nacimiento) return `<p class="grafica-vacia">Necesita la raza y la fecha de nacimiento.</p>`;
  const pts = mediciones(id, variable).map(r => ({ m: mesesEntre(p.nacimiento, r.fecha), v: Number(r[variable]), f: r.fecha }))
    .filter(x => x.m != null && x.m >= 0).sort((a, b) => a.m - b.m);
  const claves = raza.crecimiento ? Object.keys(raza.crecimiento.macho).map(Number) : [raza.adultoMeses];
  const primero = Math.min(...claves);
  const edadHoy = mesesEntre(p.nacimiento, hoyISO()) ?? 0;
  const ultimo = Math.max(pts.length ? pts[pts.length - 1].m : 0, edadHoy);
  const xMin = Math.max(0, Math.min(primero, pts.length ? Math.floor(pts[0].m) : primero));
  const xMax = Math.max(Math.min(raza.maduroMeses, Math.max(ultimo * 2, ultimo + 3)), Math.ceil(ultimo + 1));
  const ref = [];
  for (let i = 0; i <= 40; i++) {
    const m = xMin + (xMax - xMin) * i / 40, r = esperado(raza, p, m, variable);
    if (r) ref.push({ m, min: r[0], max: r[1] });
  }
  if (!pts.length && !ref.length) return `<p class="grafica-vacia">Aún no hay mediciones de ${nombreVar}.</p>`;
  const W = 460, H = 250, L = 38, R = 12, T = 12, B = 30;
  const vals = [...pts.map(x => x.v), ...ref.map(r => r.max), ...ref.map(r => r.min)];
  const paso = pasoBonito(Math.max(...vals) || 1);
  const ymin = 0, ymax = Math.ceil(Math.max(...vals) / paso) * paso || paso;
  const x = m => L + (m - xMin) / (xMax - xMin || 1) * (W - L - R);
  const y = v => T + (1 - (v - ymin) / (ymax - ymin)) * (H - T - B);
  let rejilla = '';
  for (let v = ymin; v <= ymax + 1e-9; v += paso) {
    rejilla += `<line class="g-rejilla" x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="g-eje" x="${L - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${num(v)}</text>`;
  }
  const pasoX = (xMax - xMin) > 14 ? 3 : (xMax - xMin) > 7 ? 2 : 1;
  let ejeX = '';
  for (let m = Math.ceil(xMin); m <= xMax; m += pasoX) ejeX += `<text class="g-eje" x="${x(m).toFixed(1)}" y="${H - 10}" text-anchor="middle">${m}</text>`;
  const banda = ref.length > 1 ? `<polygon class="g-banda" points="${[...ref.map(r => `${x(r.m).toFixed(1)},${y(r.max).toFixed(1)}`), ...ref.slice().reverse().map(r => `${x(r.m).toFixed(1)},${y(r.min).toFixed(1)}`)].join(' ')}"/>
    <polyline class="g-ref" points="${ref.map(r => `${x(r.m).toFixed(1)},${y(medio([r.min, r.max])).toFixed(1)}`).join(' ')}"/>` : '';
  const hoyX = edadHoy >= xMin && edadHoy <= xMax ? `<line class="g-hoy" x1="${x(edadHoy).toFixed(1)}" x2="${x(edadHoy).toFixed(1)}" y1="${T}" y2="${H - B}"/><text class="g-eje" x="${(x(edadHoy) + 4).toFixed(1)}" y="${T + 10}">hoy</text>` : '';
  const linea = pts.length > 1 ? `<polyline class="g-linea" points="${pts.map(q => `${x(q.m).toFixed(1)},${y(q.v).toFixed(1)}`).join(' ')}"/>` : '';
  const puntos = pts.map(q => {
    const r = esperado(raza, p, q.m, variable), e = r ? compararRango(q.v, r) : null;
    return `<circle class="g-punto ${e ? 'g-' + e.cls : ''}" cx="${x(q.m).toFixed(1)}" cy="${y(q.v).toFixed(1)}" r="5.5"><title>${fechaCorta(q.f)} (${num(q.m)} meses): ${num(q.v)} ${u}${r ? `. Rango: ${rangoTxt(r, u)}` : ''}</title></circle>`;
  }).join('');
  return `<div class="leyenda"><i></i>${esc(nombreDe(id))}<i class="banda"></i>Rango ${esc(raza.nombre)}<i class="ref"></i>Promedio</div>
    <div class="grafica-envoltura"><figure class="grafica" style="margin:0">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${nombreVar} de ${esc(nombreDe(id))} según su edad frente al rango de ${esc(raza.nombre)}">
        ${rejilla}${banda}${hoyX}${linea}${puntos}${ejeX}
        <text class="g-eje" x="${W - R}" y="${H - 10}" text-anchor="end" dy="0"></text>
      </svg></figure></div>
    <p class="ayuda">Edad en meses. ${pts.length ? '' : `Aún no hay mediciones de ${nombreVar}.`}</p>`;
}

// Gatos: solo peso (no hay estándar de altura). Antes de ser adulto no hay curva oficial por raza.
function vistaRazaGato(id, raza, p) {
  const sexo = sexoClave(p), et = etapaDe(id), nombre = esc(nombreDe(id));
  const pesoUlt = mediciones(id, 'kg')[0];
  const requisitos = [
    [!!p.nacimiento, 'Fecha de nacimiento', `<button class="enlace" data-ir="${rutaDe(id, 'perfil')}" data-editar>Agregar</button>`],
    [!!sexo, 'Sexo (macho o hembra)', `<button class="enlace" data-ir="${rutaDe(id, 'perfil')}" data-editar>Agregar</button>`],
    [!!pesoUlt, 'Al menos un peso', `<button class="enlace" data-accion="agregar" data-tipo="peso">Registrar</button>`],
    [mediciones(id, 'kg').length >= 2, 'Dos pesos con una semana o más de diferencia (para ver si se mantiene estable)', `<button class="enlace" data-accion="agregar" data-tipo="peso">Registrar</button>`],
  ];
  const faltan = requisitos.filter(r => !r[0]);
  const ep = estadoPeso(id), eri = estadoRitmo(id);
  const meses = mesesDesde(p.nacimiento);
  const sinPeso = !raza.peso ? 'Para un criollo o mestizo no hay un rango de peso de raza.'
    : meses != null && meses < raza.adultoMeses ? `Para gatitos no hay una curva oficial por raza: se compara desde los ${raza.adultoMeses} meses. Mientras tanto, sigue su curva en Crecimiento y su condición corporal con el veterinario.`
    : 'Necesita fecha de nacimiento y un peso.';
  const filas = [
    filaComparacion('pesa', 'Peso frente a su raza', ep ? kg(ep.valor) : pesoUlt ? kg(pesoUlt.kg) : '—', ep,
      ep ? `Rango de adulto${sexo ? ` ${sexo}` : ''}: ${rangoTxt(ep.rango, 'kg')}. Posición en el rango: ${ep.pct} % (0 % = mínimo, 100 % = máximo). Medición del ${fechaCorta(ep.fecha)}.` : sinPeso,
      ep ? barraRango(ep.valor, ep.rango, 'kg') : ''),
    filaComparacion('tendencia', 'Peso estable', eri ? `${eri.real >= 0 ? '+' : '−'}${num(Math.abs(eri.real) * 1000, 0)} <small>g/semana</small>` : '—', eri,
      eri ? `Entre el ${fechaCorta(eri.desde)} y el ${fechaCorta(eri.hasta)}. En un adulto lo esperado es un peso estable.` : 'Necesita dos pesos con al menos una semana de diferencia, ya de adulto.', ''),
    filaComparacion('pastel', 'Etapa de vida', et ? et.txt : '—', null, et ? et.detalle : 'Agrega la fecha de nacimiento.'),
  ].join('');
  const ind = [ep, eri].filter(Boolean), enRango = ind.filter(i => i.cls === 'bien').length;
  const resumen = ind.length ? `<div class="semaforo">${ind.map(i => `<span class="semaforo-punto ${i.cls}" title="${esc(i.txt)}"></span>`).join('')}
        <strong>${enRango} de ${ind.length}</strong> indicadores en rango</div>` : '';
  const pesoTxt = !raza.peso ? 'Sin estándar (criollo o mestizo)'
    : sexo ? `${rangoTxt(raza.peso[sexo], 'kg')} (${sexo})` : `Macho ${rangoTxt(raza.peso.macho, 'kg')}; hembra ${rangoTxt(raza.peso.hembra, 'kg')}`;
  const datos = [['Tipo', raza.grupo], ['Peso adulto', pesoTxt], ['Esperanza de vida', raza.vida], ['Adulto', `Desde los ${raza.adultoMeses} meses`],
    ['Carácter', raza.caracter], ['Ejercicio', raza.ejercicio], ['Pelaje y cuidados', raza.pelaje]];
  const consejos = et ? raza.etapas[et.clave] : raza.etapas.cachorro;
  const fuente = raza.fuentePeso;
  return `<div class="seccion-cabeza"><div><h1 class="seccion-titulo">${esc(raza.nombre)}</h1>
      <p class="seccion-sub">Cómo está ${nombre} frente al peso de su raza.</p></div>
      <div class="botones">${botonAgregar('peso', 'Agregar peso')}
      <button class="btn btn-sec" data-ir="${rutaDe(id, 'perfil')}" data-editar>${ico('lapiz')}Raza, sexo o nacimiento</button></div></div>
    ${faltan.length ? `<section class="card requisitos"><div class="card-cabeza"><h2 class="card-titulo">${ico('check')}Para completar la comparación</h2></div>
        <ul class="consejos">${requisitos.map(([ok, txt, accion]) => `<li class="${ok ? 'hecho' : ''}">${ok ? ico('check') : '<span class="falta"></span>'}<span>${txt}${ok ? '' : ` ${accion}`}</span></li>`).join('')}</ul></section>` : ''}
    <div class="raza-grid">
      <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('tendencia')}Cómo está ${nombre}</h2>${resumen}</div>
        <div class="comparaciones">${filas}</div></section>
      <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('corazon')}Cuidados para su etapa</h2></div>
        <ul class="consejos">${consejos.map(c => `<li>${ico('check')}<span>${esc(c)}</span></li>`).join('')}</ul></section>
    </div>
    <div class="graficas-edad">
      <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('pesa')}Peso según la edad</h2></div>${graficaEdad(id, 'kg')}</section>
    </div>
    <div class="raza-grid">
      <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('estetoscopio')}Salud: qué vigilar</h2></div>
        <ul class="riesgos">${raza.riesgos.map(([t, d]) => `<li><strong>${esc(t)}</strong><span>${esc(d)}</span></li>`).join('')}</ul></section>
      <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('huella')}Ficha de la raza</h2></div>
        <dl class="datos datos-una">${datos.map(([l, v]) => `<div class="dato"><dt>${l}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        ${raza.notaPeso ? `<p class="ayuda">${esc(raza.notaPeso)}</p>` : ''}
        ${fuente ? `<p class="ayuda">Peso: ${esc(fuente.txt)}, consultada el ${fechaCorta(fuente.consultado)}. <a href="${esc(fuente.url)}" target="_blank" rel="noopener">ver</a></p>` : ''}</section>
    </div>
    <p class="ayuda">Las asociaciones de criadores de gatos (CFA, TICA, FIFe) no fijan un peso por raza; el rango es de la ficha de Purina. Las etapas de vida siguen la guía felina AAHA/AAFP. Cada gato es distinto: usa esta guía para conversar con su veterinario, no para reemplazarlo.</p>`;
}

function vistaRaza(id) {
  const raza = razaDe(id), p = estado.perfiles[id], gato = esGato(id);
  if (!raza) {
    return `<div class="seccion-cabeza"><div><h1 class="seccion-titulo">Raza y estándar</h1>
        <p class="seccion-sub">Elige la raza de ${esc(nombreDe(id))} para compararlo con el estándar.</p></div></div>
      <section class="card"><p class="vacio">${gato
        ? 'Con la raza definida verás su peso frente al de su raza, si su peso se mantiene estable y los riesgos de salud que conviene vigilar.'
        : 'Con la raza definida verás su peso y su altura frente a lo esperado para su edad, su proporción, su ritmo de crecimiento y los riesgos de salud que conviene vigilar.'}</p>
        <div class="form-grid" style="margin-top:12px">
          <div class="campo campo-ancho"><label for="sel-raza">Raza</label>
            <select id="sel-raza">${opcionesRaza(p.especie).map(([k, t]) => `<option value="${k}">${k ? esc(t) : 'Elige la raza'}</option>`).join('')}</select></div>
          <div class="acciones campo-ancho"><button class="btn btn-primario" data-accion="elegir-raza">${ico(gato ? 'huella' : 'perro')}Usar esta raza</button></div>
        </div>
        <p class="ayuda">${gato ? 'Si es criollo o mestizo, elige la opción según su pelo.' : 'Si es criollo o mestizo, elige la opción según su tamaño.'} Si su raza no aparece, escríbela en el perfil y avísanos para agregarla.</p></section>`;
  }
  if (gato) return vistaRazaGato(id, raza, p);
  const sexo = sexoClave(p), et = etapaDe(id);
  const pesoUlt = mediciones(id, 'kg')[0], altUlt = mediciones(id, 'altura')[0];
  const conAmbos = registrosDe(id, ['peso']).some(r => tiene(r.kg) && tiene(r.altura));

  // Qué falta para poder comparar
  const requisitos = [
    [!!p.nacimiento, 'Fecha de nacimiento', `<button class="enlace" data-ir="${rutaDe(id, 'perfil')}" data-editar>Agregar</button>`],
    [!!sexo, 'Sexo (macho o hembra)', `<button class="enlace" data-ir="${rutaDe(id, 'perfil')}" data-editar>Agregar</button>`],
    [!!pesoUlt, 'Al menos un peso', `<button class="enlace" data-accion="agregar" data-tipo="peso">Registrar</button>`],
    [!!altUlt, yaAdulto(id) ? 'Una altura a la cruz (para la proporción)' : 'Al menos una altura a la cruz', `<button class="enlace" data-accion="agregar" data-tipo="peso">Registrar</button>`],
    [mediciones(id, 'kg').length >= 2, 'Dos pesos con una semana o más de diferencia (para el ritmo)', `<button class="enlace" data-accion="agregar" data-tipo="peso">Registrar</button>`],
  ];
  const faltan = requisitos.filter(r => !r[0]);

  const ep = estadoPeso(id), ea = estadoAltura(id), epr = estadoProporcion(id), eri = estadoRitmo(id);
  const filas = [
    filaComparacion('pesa', 'Peso para su edad', ep ? kg(ep.valor) : pesoUlt ? kg(pesoUlt.kg) : '—', ep,
      ep ? `Esperado a los ${num(ep.meses)} meses: ${rangoTxt(ep.rango, 'kg')}. Posición en el rango: ${ep.pct} % (0 % = mínimo, 100 % = máximo). Medición del ${fechaCorta(ep.fecha)}.`
         : 'Necesita fecha de nacimiento y un peso.',
      ep ? barraRango(ep.valor, ep.rango, 'kg') : ''),
    filaComparacion('regla', ea?.adulto ? 'Talla adulta' : 'Altura para su edad', ea ? cm(ea.valor) : altUlt ? cm(altUlt.altura) : '—', ea,
      ea?.adulto ? `Ya terminó de crecer, así que la altura se mantiene estable y no se cuenta en el semáforo. Estándar adulto: ${rangoTxt(ea.rango, 'cm')}. Sirve para calcular su proporción.`
      : ea ? `Esperada a los ${num(ea.meses)} meses: ${rangoTxt(ea.rango, 'cm')}. Posición en el rango: ${ea.pct} %. Medición del ${fechaCorta(ea.fecha)}.`
         : 'Necesita fecha de nacimiento y una altura a la cruz (del suelo a la parte más alta de los hombros, de pie).',
      ea ? barraRango(ea.valor, ea.rango, 'cm') : ''),
    filaComparacion('perro', 'Proporción peso / altura', epr ? `${num(epr.indice, 0)} <small>(100 = típico)</small>` : '—', epr,
      epr ? `Tiene ${num(epr.real, 2)} kg por cm de altura; lo típico de la raza a su edad es ${num(epr.ref, 2)}. Entre 85 y 115 es proporcionado.`
          : conAmbos ? 'Necesita fecha de nacimiento.' : 'Necesita una medición con peso y altura del mismo día.',
      epr ? barraRango(epr.indice, [85, 115], '') : ''),
    filaComparacion('tendencia', 'Ritmo de crecimiento', eri ? `${eri.real >= 0 ? '+' : '−'}${num(Math.abs(eri.real), 2)} <small>kg/semana</small>` : '—', eri,
      eri ? (eri.adulto ? `Ya es adulto: lo esperado es un peso estable. Entre el ${fechaCorta(eri.desde)} y el ${fechaCorta(eri.hasta)}.`
                        : `Lo esperado para la raza en ese período: ${num(eri.refSem, 2)} kg/semana (${num(eri.indice, 0)} % de lo esperado; entre 70 % y 130 % es adecuado). Entre el ${fechaCorta(eri.desde)} y el ${fechaCorta(eri.hasta)}.`)
          : 'Necesita dos pesos con al menos una semana de diferencia.',
      eri && !eri.adulto ? barraRango(eri.indice, [70, 130], '') : ''),
    filaComparacion('pastel', 'Etapa de vida', et ? et.txt : '—', null, et ? et.detalle : 'Agrega la fecha de nacimiento.'),
  ].join('');

  const ind = indicadoresDe(id), enRango = ind.filter(i => i.cls === 'bien').length;
  const resumen = ind.length
    ? `<div class="semaforo">${ind.map(i => `<span class="semaforo-punto ${i.cls}" title="${esc(i.txt)}"></span>`).join('')}
        <strong>${enRango} de ${ind.length}</strong> indicadores en rango</div>` : '';

  const datos = [
    ['Grupo', raza.grupo], ['Tamaño', raza.tamano],
    ['Peso adulto', sexo ? `${rangoTxt(raza.peso[sexo], 'kg')} (${sexo})` : `Macho ${rangoTxt(raza.peso.macho, 'kg')}; hembra ${rangoTxt(raza.peso.hembra, 'kg')}`],
    ['Altura adulta', sexo ? `${rangoTxt(raza.altura[sexo], 'cm')} (${sexo})` : `Macho ${rangoTxt(raza.altura.macho, 'cm')}; hembra ${rangoTxt(raza.altura.hembra, 'cm')}`],
    ['Esperanza de vida', raza.vida], ['Talla adulta', `Hacia los ${raza.adultoMeses} meses`],
    ['Carácter', raza.caracter], ['Ejercicio', raza.ejercicio], ['Pelaje y cuidados', raza.pelaje],
  ];
  const notas = [raza.notaPeso, raza.notaAltura].filter(Boolean);
  const consejos = et ? raza.etapas[et.clave] : raza.etapas.cachorro;

  return `<div class="seccion-cabeza"><div><h1 class="seccion-titulo">${esc(raza.nombre)}</h1>
      <p class="seccion-sub">Cómo está ${esc(nombreDe(id))} para su edad, frente al estándar de su raza.</p></div>
      <div class="botones">${botonAgregar('peso', 'Agregar medición')}
      <button class="btn btn-sec" data-ir="${rutaDe(id, 'perfil')}" data-editar>${ico('lapiz')}Raza, sexo o nacimiento</button></div></div>
    ${faltan.length ? `<section class="card requisitos"><div class="card-cabeza"><h2 class="card-titulo">${ico('check')}Para completar la comparación</h2></div>
        <ul class="consejos">${requisitos.map(([ok, txt, accion]) => `<li class="${ok ? 'hecho' : ''}">${ok ? ico('check') : '<span class="falta"></span>'}<span>${txt}${ok ? '' : ` ${accion}`}</span></li>`).join('')}</ul></section>` : ''}
    <div class="raza-grid">
      <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('tendencia')}Cómo está ${esc(nombreDe(id))}</h2>${resumen}</div>
        <div class="comparaciones">${filas}</div></section>
      <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('corazon')}Cuidados para su etapa</h2></div>
        <ul class="consejos">${consejos.map(c => `<li>${ico('check')}<span>${esc(c)}</span></li>`).join('')}</ul></section>
    </div>
    <div class="graficas-edad">
      <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('pesa')}Peso según la edad</h2></div>${graficaEdad(id, 'kg')}</section>
      <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('regla')}${yaAdulto(id) ? 'Talla adulta' : 'Altura según la edad'}</h2></div>${yaAdulto(id)
        ? `<p class="vacio">${esc(nombreDe(id))} ya alcanzó su talla adulta (la raza termina de crecer hacia los ${raza.adultoMeses} meses). La curva de altura por edad solo aplica en la etapa de levante.</p>
           ${ea ? barraRango(ea.valor, ea.rango, 'cm') + `<p class="ayuda">Última medición: ${cm(ea.valor)}. Estándar adulto: ${rangoTxt(ea.rango, 'cm')}.</p>` : ''}`
        : graficaEdad(id, 'altura')}</section>
    </div>
    <div class="raza-grid">
      <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('estetoscopio')}Salud: qué vigilar</h2></div>
        <ul class="riesgos">${raza.riesgos.map(([t, d]) => `<li><strong>${esc(t)}</strong><span>${esc(d)}</span></li>`).join('')}</ul></section>
      <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('huella')}Ficha de la raza</h2></div>
        <dl class="datos datos-una">${datos.map(([l, v]) => `<div class="dato"><dt>${l}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        ${notas.map(n => `<p class="ayuda">${esc(n)}</p>`).join('')}</section>
    </div>
    ${raza.curvaGenerica ? `<p class="ayuda">La curva de cachorro de esta raza es una estimación según su tamaño (porcentaje del peso y la altura de adulto que suele tener a cada edad), no una tabla oficial.</p>` : ''}
    <p class="ayuda">Valores de referencia aproximados, basados en los estándares FCI y AKC y en curvas de crecimiento de uso común. Cada perro es distinto: usa esta guía para conversar con su veterinario, no para reemplazarlo.</p>`;
}

/* =========================================================
   Listas de registros
   ========================================================= */
function registroHTML(r, vigentes, hechos) {
  const t = TIPOS[r.tipo] || { titulo: r.tipo, icono: 'huella' };
  let titulo; const sub = [];
  if (r.tipo === 'peso') titulo = [tiene(r.kg) ? kg(r.kg) : '', tiene(r.altura) ? cm(r.altura) : ''].filter(Boolean).join(' · ');
  else if (r.tipo === 'cita') {
    titulo = esc(r.motivo || 'Visita');
    if (r.veterinario) sub.push(esc(r.veterinario));
    if (tiene(r.costo)) sub.push(cop(r.costo));
  } else titulo = `<span class="registro-tipo">${t.titulo}</span>${esc(r.nombre || '')}`;
  const siguiente = r.tipo !== 'cita' && r.proxima ? hechos.get(r.id) : null;
  const prox = siguiente
    ? `<div class="registro-sub">Siguiente dosis: ${fechaCorta(siguiente.fecha)} <span class="chip bien">Completada</span></div>`
    : r.proxima
    ? `<div class="registro-sub">${r.tipo === 'cita' ? 'Próximo control' : 'Próxima'}: ${fechaCorta(r.proxima)}${vigentes.has(r.id) ? ' ' + chipPlazo(r.proxima) : ''}</div>` : '';
  return `<li class="registro">
    <span class="lt-icono">${ico(t.icono)}</span>
    <div class="registro-fecha">${fechaCorta(r.fecha)}</div>
    <div><div class="registro-titulo">${titulo}</div>
      ${sub.length ? `<div class="registro-sub">${sub.join(', ')}</div>` : ''}${prox}
      ${r.notas ? `<div class="registro-notas">${esc(r.notas)}</div>` : ''}</div>
    <div class="registro-acciones">
      <button class="btn btn-sec btn-mini" data-accion="editar-reg" data-rid="${esc(r.id)}">Editar</button>
      <button class="btn btn-sec btn-mini btn-peligro" data-accion="borrar-reg" data-rid="${esc(r.id)}">Borrar</button>
    </div></li>`;
}
function listaHTML(id, tipos, vacio) {
  const regs = registrosDe(id, tipos);
  const vigentes = new Set(pendientes(id).map(r => r.id));
  const hechos = completados(registrosDe(id, TIPOS_CON_PROXIMA));
  return regs.length ? `<ul class="registros">${regs.map(r => registroHTML(r, vigentes, hechos)).join('')}</ul>` : `<p class="vacio">${vacio}</p>`;
}
const botonAgregar = (tipo, texto) => `<button class="btn btn-primario" data-accion="agregar" data-tipo="${tipo}">${ico('mas')}${texto}</button>`;

function vistaCrecimiento(id) {
  return `<div class="seccion-cabeza"><div><h1 class="seccion-titulo">Crecimiento</h1>
      <p class="seccion-sub">${esGato(id) ? 'Peso' : 'Peso y altura'} de ${esc(nombreDe(id))} a lo largo del tiempo.</p></div>
      <div class="botones">${botonAgregar('peso', esGato(id) ? 'Agregar peso' : 'Agregar medición')}</div></div>
    ${evolucionHTML(id)}
    <section class="card"><div class="card-cabeza"><h2 class="card-titulo">Mediciones</h2></div>
      ${listaHTML(id, ['peso'], esGato(id) ? 'Registra el peso cada vez que lo midas.' : 'Registra el peso y la altura cada vez que lo midas.')}</section>`;
}
function vistaSalud(id) {
  return `<div class="seccion-cabeza"><div><h1 class="seccion-titulo">Salud</h1>
      <p class="seccion-sub">Vacunas y desparasitaciones de ${esc(nombreDe(id))}.</p></div>
      <div class="botones">${botonAgregar('vacuna', 'Agregar vacuna')}${botonAgregar('desparasitacion', 'Agregar desparasitación')}</div></div>
    ${recordatoriosHTML(id)}
    <section class="card"><div class="card-cabeza"><h2 class="card-titulo">Historial</h2></div>
      ${listaHTML(id, ['vacuna', 'desparasitacion'], 'Al registrar la fecha de la próxima dosis, aparece en los recordatorios.')}</section>`;
}
function vistaVeterinario(id) {
  const p = estado.perfiles[id];
  return `<div class="seccion-cabeza"><div><h1 class="seccion-titulo">Veterinario</h1>
      <p class="seccion-sub">${p.veterinario ? `${esc(p.veterinario)}${p.telefonoVet ? `, <a href="tel:${esc(String(p.telefonoVet).replace(/\s/g, ''))}">${esc(p.telefonoVet)}</a>` : ''}` : `Visitas y controles de ${esc(nombreDe(id))}.`}</p></div>
      <div class="botones">${botonAgregar('cita', 'Agregar visita')}</div></div>
    <section class="card"><div class="card-cabeza"><h2 class="card-titulo">Visitas</h2></div>
      ${listaHTML(id, ['cita'], 'Aquí quedan las visitas al veterinario: motivo, diagnóstico, costo y próximo control.')}</section>`;
}

/* =========================================================
   Klaus y Limón
   ========================================================= */
function vistaResumen() {
  const tarjetas = IDS.map(id => {
    const p = estado.perfiles[id];
    const peso = mediciones(id, 'kg')[0], alt = mediciones(id, 'altura')[0];
    const pend = pendientes(id).slice(0, 3);
    const portada = p.portada || p.foto;
    return `<article class="card dos-card">
      <div class="dos-portada">${portada ? `<img src="${esc(portada)}" alt="">` : ''}<div class="foto-nombre">${esc(nombreDe(id))}</div></div>
      <div class="dos-cuerpo">
        <div class="mini-kpis">
          <div><small>Peso</small><strong>${peso ? kg(peso.kg) : '—'}</strong>${chipRaza(estadoPeso(id), id)}</div>
          ${esGato(id) ? '' : `<div><small>Altura</small><strong>${alt ? cm(alt.altura) : '—'}</strong></div>`}
          <div><small>Edad</small><strong>${esc(edad(p.nacimiento)) || '—'}</strong></div>
        </div>
        ${pend.length ? `<ul class="lista-simple">${pend.map(r => `<li>${ico(TIPOS[r.tipo].icono)}<span>${esc(nombrePendiente(r))}</span><span class="cuando">${fechaCorta(r.proxima)} ${chipPlazo(r.proxima)}</span></li>`).join('')}</ul>`
          : `<p class="vacio">Nada pendiente.</p>`}
        <div><button class="btn btn-sec" data-ir="${id}">Abrir dashboard de ${esc(nombreDe(id))} ${ico('flecha')}</button></div>
      </div></article>`;
  }).join('');
  const agenda = IDS.flatMap(id => pendientes(id).map(r => ({ ...r, perro: id }))).sort((a, b) => a.proxima.localeCompare(b.proxima));
  return `<div class="seccion-cabeza"><div><h1 class="seccion-titulo">${esc(nombresTodos())}</h1>
      <p class="seccion-sub">${IDS.length === 2 ? 'Los dos' : 'Todas'} de un vistazo.</p></div>
      <button class="btn btn-sec" data-accion="exportar">${ico('descarga')}Descargar respaldo</button></div>
    <div class="dos">${tarjetas}</div>
    <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('calendario')}Lo que viene</h2></div>
      ${agenda.length ? `<ul class="lista-simple">${agenda.map(r => `<li>${ico(TIPOS[r.tipo].icono)}<span><strong>${esc(nombreDe(r.perro))}</strong>: ${esc(nombrePendiente(r))}</span><span class="cuando">${fechaCorta(r.proxima)} ${chipPlazo(r.proxima)}</span></li>`).join('')}</ul>`
        : `<p class="vacio">Cuando registres próximas dosis o controles, aparecen aquí ordenados.</p>`}
    </section>`;
}

/* =========================================================
   Preparar el hogar (primera vez, solo administradores)
   ========================================================= */
function vistaPreparar() {
  const m = estado.migrando;
  return `<div class="seccion-cabeza"><div><h1 class="seccion-titulo">Preparar la versión nueva</h1>
      <p class="seccion-sub">Se hace una sola vez. Copia a Klaus y Limón de la versión anterior a la estructura por hogares.</p></div></div>
    <section class="card">
      <ul class="consejos">
        <li>${ico('check')}<span>Crea el hogar y agrega como miembros a ${administradores().map(esc).join(' y ')}.</span></li>
        <li>${ico('check')}<span>Copia la ficha y todos los registros de Klaus y Limón. <strong>Los datos originales no se modifican ni se borran.</strong></span></li>
        <li>${ico('check')}<span>Carga el catálogo inicial (${CATALOGO_INICIAL.length} concentrados de tu Excel) y las ${TIENDAS_INICIALES.length} tiendas.</span></li>
      </ul>
      ${m ? `<ul class="lista-simple" style="margin-top:12px">${m.pasos.map(p => `<li>${ico('check')}<span>${esc(p)}</span><span></span></li>`).join('')}</ul>
             ${m.error ? `<p class="aviso-error">${esc(m.error)}</p>` : '<p class="cargando">Copiando…</p>'}`
        : `<form id="form-preparar" class="form-grid" style="margin-top:16px">
            <div class="campo campo-ancho"><label for="h-nombre">Nombre del hogar</label>
              <input id="h-nombre" name="nombre" type="text" required maxlength="60" placeholder="Por ejemplo, el apellido de la familia"></div>
            <div class="acciones campo-ancho"><button type="submit" class="btn btn-primario">Preparar y copiar datos</button></div>
          </form>`}
    </section>`;
}

/* =========================================================
   Crear el hogar propio (personas invitadas)
   ========================================================= */
function vistaCrearHogar() {
  const u = estado.usuario;
  return `<section class="card login">${PERRO_LINEA}<h1>Bienvenido a DOGS LIFE</h1>
      <p>Te invitaron con el correo <strong>${esc(u.email)}</strong>. Crea tu hogar para registrar a tus mascotas.
        Solo tú verás su información.</p>
      <form id="form-crear-hogar" class="form-grid" style="margin-top:12px;text-align:left">
        <div class="campo campo-ancho"><label for="h-propio">Nombre de tu hogar</label>
          <input id="h-propio" name="nombre" type="text" required maxlength="60" placeholder="Por ejemplo, tu apellido o el nombre de tu perro"></div>
        <div class="acciones campo-ancho"><button type="submit" class="btn btn-primario"${estado.creandoHogar ? ' disabled' : ''}>Crear mi hogar</button></div>
      </form>
      <button class="btn btn-claro btn-mini" data-accion="salir">Entrar con otra cuenta</button></section>`;
}
async function crearHogarPropio(nombre) {
  const u = estado.usuario;
  estado.creandoHogar = true; render();
  try {
    const h = await store.crearHogarPropio({ nombre, email: u.email, uid: u.uid });
    estado.sinHogar = false; estado.invitacion = null; estado.hogar = h;
    suscribir();
    toast('Hogar creado. Ahora agrega tu primera mascota.');
  } catch (e) { errorAccion(e); }
  finally { estado.creandoHogar = false; render(); }
}

/* Unirse al hogar de quien invitó (por ejemplo, un familiar) */
function vistaUnirse() {
  const u = estado.usuario, inv = estado.invitacion;
  return `<section class="card login">${PERRO_LINEA}<h1>Bienvenido a DOGS LIFE</h1>
      <p><strong>${esc(inv.invitadoPor)}</strong> te invitó a compartir su hogar <strong>${esc(inv.nombreHogar || '')}</strong>.
        Verás y podrás registrar la información de sus mascotas.</p>
      <div class="botones" style="justify-content:center;margin-top:12px">
        <button class="btn btn-primario" data-accion="unirme"${estado.creandoHogar ? ' disabled' : ''}>Unirme al hogar</button></div>
      <p class="ayuda">Entraste como ${esc(u.email)}.</p>
      <button class="btn btn-claro btn-mini" data-accion="salir">Entrar con otra cuenta</button></section>`;
}
async function unirme() {
  const u = estado.usuario, inv = estado.invitacion;
  estado.creandoHogar = true; render();
  try {
    const h = await store.unirmeAHogar({ email: u.email, hogar: inv.hogar });
    estado.sinHogar = false; estado.invitacion = null; estado.hogar = h;
    suscribir();
    toast('Listo. Ya haces parte del hogar.');
  } catch (e) { errorAccion(e); }
  finally { estado.creandoHogar = false; render(); }
}

/* =========================================================
   Invitaciones: los administradores sin límite; los demás, hasta 5
   ========================================================= */
const LIMITE_INVITACIONES = 5; // Debe coincidir con limiteInvitaciones() en firestore.rules.
const correoValido = c => /^[^@\s/]+@[^@\s/]+\.[^@\s/]+$/.test(c);
const cupoRestante = () => esAdmin() ? Infinity : Math.max(0, LIMITE_INVITACIONES - estado.cupoUsado);
function tarjetaInvitaciones() {
  const lista = [...estado.invitaciones].sort((a, b) => a.correo.localeCompare(b.correo));
  const quedan = cupoRestante();
  const tipoTxt = i => i.tipo === 'hogar' ? `a ${esc(i.nombreHogar || 'un hogar')}` : 'hogar propio';
  return `<section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('mas')}Invitar a otra persona</h2></div>
      <p class="ayuda">${esAdmin() ? 'Como administrador puedes invitar sin límite.' : `Te quedan <strong>${quedan} de ${LIMITE_INVITACIONES}</strong> invitaciones.`}</p>
      ${quedan > 0 ? `<form id="form-invitar" class="form-grid" style="margin-top:10px">
        <div class="campo campo-ancho"><label for="inv-correo">Correo de Gmail de la persona</label>
          <input id="inv-correo" name="correo" type="email" required maxlength="120" placeholder="nombre@gmail.com" autocomplete="off"></div>
        <fieldset class="campo campo-ancho"><legend>¿Para qué la invitas?</legend>
          <label class="check"><input type="radio" name="tipo" value="propio" checked> Para que cree su propio hogar con sus mascotas. No ve las tuyas, ni tú las suyas.</label>
          <label class="check"><input type="radio" name="tipo" value="hogar"> Para que comparta este hogar contigo (por ejemplo, un familiar). Verá y editará las mascotas de este hogar.</label>
        </fieldset>
        <div class="acciones campo-ancho"><button type="submit" class="btn btn-primario">Invitar</button></div>
      </form>` : '<p class="vacio">Ya usaste todas tus invitaciones. Si necesitas más, pídeselas al administrador de la app.</p>'}
      ${lista.length ? `<ul class="lista-simple" style="margin-top:12px">${lista.map(i => `<li>${ico('huella')}<span>${esc(i.correo)}<br><small>${tipoTxt(i)}${esAdmin() ? ` · invitada por ${esc(i.invitadoPor || '')}` : ''}</small></span>
          <span class="cuando"><button class="btn btn-claro btn-mini" data-accion="quitar-invitacion" data-correo="${esc(i.correo)}">Quitar</button></span></li>`).join('')}</ul>
        <p class="ayuda">Quitar una invitación impide que esa persona entre si todavía no lo ha hecho. Si ya entró, conserva su acceso. Quitarla no devuelve el cupo.</p>`
        : '<p class="vacio">Todavía no has invitado a nadie.</p>'}
      <p class="ayuda">Después de invitarla, envíale el enlace: <strong>${esc(location.origin + location.pathname)}</strong></p>
    </section>`;
}

/* =========================================================
   Hogar: miembros y comprobación de la copia
   ========================================================= */
const NOMBRES_TIPO = { vacuna: 'Vacunas', desparasitacion: 'Desparasitaciones', peso: 'Mediciones', cita: 'Visitas' };
function vistaHogar() {
  const h = estado.hogarDatos, c = estado.conteos, principal = estado.hogar === 'principal';
  const tabla = c ? `<div class="tabla-envoltura"><table class="tabla">
      <thead><tr><th>Registros</th><th>Anterior</th><th>Nueva</th><th></th></tr></thead>
      <tbody>${Object.entries(c).flatMap(([id, x]) => {
        const tipos = [...new Set([...Object.keys(x.viejo), ...Object.keys(x.nuevo)])];
        if (!tipos.length) return [`<tr><td>${esc(nombreDe(id))}</td><td colspan="3">Sin registros</td></tr>`];
        return tipos.map(t => {
          const v = x.viejo[t] || 0, n = x.nuevo[t] || 0;
          return `<tr><td><strong>${esc(nombreDe(id))}</strong><br><small>${esc(NOMBRES_TIPO[t] || t)}</small></td><td>${v}</td><td>${n}</td>
            <td>${v === n ? '<span class="chip bien">Igual</span>' : `<span class="chip aviso">${n > v ? 'Hay registros nuevos' : 'Faltan registros'}</span>`}</td></tr>`;
        });
      }).join('')}</tbody></table></div>
      ${Object.values(c).some(x => x.faltan) ? `<p class="ayuda">Hay registros de la versión anterior que aún no están en la nueva. Puedes copiarlos de nuevo.</p>` : ''}`
    : `<p class="vacio">Toca “Comparar” para contar los registros de la versión anterior y de la nueva.</p>`;
  return `<div class="seccion-cabeza"><div><h1 class="seccion-titulo">${esc(h.nombre || 'Hogar')}</h1>
      <p class="seccion-sub">${principal ? 'Miembros del hogar y comprobación de la copia de datos.' : 'Miembros del hogar y respaldo de tus datos.'}</p></div>
      <div class="botones"><button class="btn btn-sec" data-accion="renombrar-hogar">${ico('lapiz')}Cambiar nombre</button>
      <button class="btn btn-sec" data-accion="exportar">${ico('descarga')}Descargar respaldo</button></div></div>
    <div class="raza-grid">
      <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('dos')}Miembros</h2></div>
        <ul class="lista-simple">${estado.miembros.map(m => `<li>${ico('huella')}<span>${esc(m.correo)}</span><span class="cuando">${esc(m.rol || '')}</span></li>`).join('')}</ul>
        <p class="ayuda">Para sumar a alguien a este hogar, invítalo con la opción “Para que comparta este hogar contigo”.</p></section>
      ${tarjetaInvitaciones()}
      ${principal ? `<section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('check')}Copia desde la versión anterior</h2>
          <button class="btn btn-sec btn-mini" data-accion="conteos">Comparar</button></div>
        ${tabla}
        ${esAdmin() ? `<p class="ayuda" style="margin-top:10px">Copiar de nuevo trae lo que se haya registrado en la versión anterior desde la última copia. Ojo: las fichas de Klaus y Limón vuelven a quedar como estaban en la versión anterior.</p>
          <div class="botones"><button class="btn btn-sec btn-mini" data-accion="recopiar">Copiar de nuevo desde la versión anterior</button></div>` : ''}
      </section>` : ''}
    </div>`;
}

/* =========================================================
   Catálogo de concentrados (administradores)
   ========================================================= */
const CAMPOS_CONC = [
  { k: 'marca', l: 'Marca', t: 'text', req: true },
  { k: 'referencia', l: 'Referencia', t: 'text', req: true },
  { k: 'especie', l: 'Especie', t: 'select', ops: 'ESPECIES' },
  { k: 'etapa', l: 'Etapa recomendada', t: 'text', ayuda: 'Ej.: Levante / Cachorro raza gigante' },
  { k: 'proteina', l: 'Proteína (%)', t: 'number', ayuda: 'Ej.: 24' },
  { k: 'grasa', l: 'Grasa (%)', t: 'number', ayuda: 'Ej.: 12' },
  { k: 'calcio', l: 'Calcio (%)', t: 'number', ayuda: 'Ej.: 1,1' },
  { k: 'fosforo', l: 'Fósforo (%)', t: 'number', ayuda: 'Ej.: 1,1' },
  { k: 'fibra', l: 'Fibra máx. (%)', t: 'number', ayuda: 'Ej.: 2,5' },
  { k: 'humedad', l: 'Humedad máx. (%)', t: 'number', ayuda: 'Ej.: 8' },
  { k: 'cenizas', l: 'Cenizas máx. (%)', t: 'number', ayuda: 'Ej.: 7,5' },
  { k: 'kcalKg', l: 'Energía (kcal/kg)', t: 'number', entero: true, ayuda: 'Ej.: 3600' },
  { k: 'fuenteKcal', l: 'De dónde sale la energía', t: 'text', ayuda: 'Ej.: etiqueta del bulto' },
  { k: 'presentaciones', l: 'Presentaciones (kg, separadas por punto y coma)', t: 'text', ayuda: 'Ej.: 3; 15' },
  { k: 'enfoque', l: 'Enfoque nutricional', t: 'textarea' },
  { k: 'ingredientes', l: 'Ingredientes', t: 'textarea' },
  { k: 'fuente', l: 'Fuente de los datos', t: 'text', ayuda: 'Ej.: etiqueta del bulto, página oficial' },
];
const listaKg = v => String(v || '').split(';').map(x => Number(x.trim().replace(',', '.'))).filter(n => Number.isFinite(n) && n > 0);
// Mascota cuyo catálogo se muestra: la elegida en el filtro, o la mascota abierta; 'todos' muestra todo.
function catalogoDeQuien() {
  const q = estado.catalogoDe || estado.perro || 'todos';
  return q === 'todos' || IDS.includes(q) ? q : 'todos';
}
function filtroMascotas(actual, accion, total) {
  return `<div class="botones" style="margin-bottom:14px">${IDS.map(id => `<button class="btn ${actual === id ? 'btn-primario' : 'btn-sec'} btn-mini" data-accion="${accion}" data-quien="${esc(id)}">Para ${esc(nombreDe(id))}</button>`).join('')}
    <button class="btn ${actual === 'todos' ? 'btn-primario' : 'btn-sec'} btn-mini" data-accion="${accion}" data-quien="todos">Todos${total != null ? ` (${total})` : ''}</button></div>`;
}
function vistaCatalogo() {
  const quien = catalogoDeQuien();
  const filas = quien === 'todos' ? [...estado.catalogo].sort((a, b) => nombreConc(a).localeCompare(nombreConc(b), 'es')) : concentradosPara(quien);
  const raza = quien !== 'todos' ? razaDe(quien) : null, tam = quien !== 'todos' ? tamanoDe(quien) : '';
  const sub = quien === 'todos'
    ? `${filas.length} concentrados en total. Es común a todos los hogares; solo los administradores lo editan.`
    : `${plural(filas.length, 'concentrado sirve', 'concentrados sirven')} para ${esc(nombreDe(quien))}${raza ? ` (${esc(raza.nombre)}` : ''}${tam ? `${raza ? ', ' : ' ('}tamaño ${esc(etiqueta(TAMANOS, tam).toLowerCase())})` : raza ? ')' : ''}: primero los de su raza (★), luego los de su tamaño.`;
  return `<div class="seccion-cabeza"><div><h1 class="seccion-titulo">Catálogo de concentrados</h1>
      <p class="seccion-sub">${sub}</p></div>
      <div class="botones"><button class="btn btn-sec" data-accion="cargar-fabricantes">Cargar concentrados y datos de los fabricantes</button>
      <button class="btn btn-primario" data-accion="nuevo-conc">${ico('mas')}Agregar concentrado</button></div></div>
    ${faltantesCatalogo().length ? `<p class="racion-aviso">Hay ${plural(faltantesCatalogo().length, 'concentrado listo', 'concentrados listos')} para agregar (por raza y por tamaño, con su tabla oficial de ración). Toca “Cargar concentrados y datos de los fabricantes”.</p>` : ''}
    ${filtroMascotas(quien, 'catalogo-de', estado.catalogo.length)}
    ${!filas.length ? `<section class="card"><p class="vacio">${faltantesCatalogo().length ? 'Todavía no hay concentrados para esta mascota: toca “Cargar concentrados y datos de los fabricantes”.' : 'No hay concentrados para su raza y tamaño. Revisa la raza y el tamaño en su perfil.'}</p></section>` : `
    <section class="card"><div class="tabla-envoltura"><table class="tabla">
      <thead><tr><th>Concentrado</th><th>Proteína</th><th>Grasa</th><th>Precio más bajo por kg</th></tr></thead>
      <tbody>${filas.map(c => `<tr class="${c.descontinuado ? 'apagada' : ''}">
        <td><strong>${c.razas?.length ? '★ ' : ''}${esc(c.marca || '')}</strong><br>${esc(c.referencia || c.nombre || '')}${c.descontinuado ? ' <span class="chip neutro">Descontinuado</span>' : ''}
          <br><small>${[etiqueta(ESPECIES, c.especie), c.especie === 'gato' ? '' : (c.tamanos || []).map(t => etiqueta(TAMANOS, t)).join(', '), c.etapa, c.razas?.length ? 'Raza: ' + c.razas.map(r => RAZAS[r]?.nombre || r).join(', ') : ''].filter(Boolean).map(esc).join(' · ')}</small>
          ${[['fibra', 'Fibra'], ['humedad', 'Humedad'], ['calcio', 'Calcio'], ['fosforo', 'Fósforo'], ['cenizas', 'Cenizas']].some(([k]) => tiene(c[k])) ? `<br><small>${[['fibra', 'Fibra'], ['humedad', 'Humedad'], ['calcio', 'Calcio'], ['fosforo', 'Fósforo'], ['cenizas', 'Cenizas']].filter(([k]) => tiene(c[k])).map(([k, l]) => `${l} ${num(c[k])} %`).join(' · ')}</small>` : ''}
          <br>${c.tablaFabricante?.filas?.length ? '<span class="chip bien">Tabla de ración</span>' : tiene(c.kcalKg) ? '<span class="chip neutro">Solo kcal/kg</span>' : '<span class="chip aviso">Sin datos de ración</span>'}
          <br><button class="enlace" data-accion="editar-conc" data-cid="${esc(c.id)}">Editar ${ico('flecha')}</button></td>
        <td>${tiene(c.proteina) ? num(c.proteina) + ' %' : '—'}${tiene(c.proteina) && c.proteina > 25 && (c.tamanos || []).includes('gigante') ? '<br><span class="chip aviso">&gt; 25 %</span>' : ''}</td>
        <td>${tiene(c.grasa) ? num(c.grasa) + ' %' : '—'}</td>
        <td>${mejorOferta(c.id) ? `${cop(mejorOferta(c.id).porKg)}<br><small>${presentacion(mejorOferta(c.id).kg)} en ${esc(nombreTienda(mejorOferta(c.id).tiendaId))}</small>${ofertasDe(c.id).some(o => o.promo && o.disponible !== false) ? '<br><span class="chip aviso">Promo</span>' : ''}` : '<small>Sin precio en línea</small>'}</td>
</tr>`).join('')}</tbody>
    </table></div>
    <p class="ayuda">La alerta “&gt; 25 %” es el criterio de proteína de tu Excel para razas gigantes; conviene validarlo con el veterinario.
      “Tabla de ración” quiere decir que la app tiene la tabla oficial de gramos diarios del fabricante.
      Para los que dicen “Sin datos de ración”, copia la tabla de la etiqueta del bulto en “Editar”.</p></section>`}`;
}
function abrirConcentrado(c = null) {
  const v = c ? { ...c, presentaciones: (c.presentaciones || []).map(k => String(k).replace('.', ',')).join('; ') } : { especie: 'perro' };
  const tam = new Set(c?.tamanos || []);
  dlgCtx = { tipo: 'conc', id: c?.id || null };
  const gramos = c?.gramosDiaPorEdadMeses ? Object.entries(c.gramosDiaPorEdadMeses) : [];
  $('#dlg').innerHTML = `<form id="form-conc">
    <h2>${c ? 'Editar' : 'Agregar'} concentrado</h2>
    <div class="form-grid">${CAMPOS_CONC.map(x => campoHTML(x, v[x.k], 'c-')).join('')}
      <fieldset class="campo campo-ancho"><legend>Tamaños de raza</legend><div class="botones">
        ${TAMANOS.map(([k, t]) => `<label class="check"><input type="checkbox" name="tamanos" value="${k}"${tam.has(k) ? ' checked' : ''}> ${t}</label>`).join('')}</div></fieldset>
      <fieldset class="campo campo-ancho"><legend>Tabla de ración del fabricante (gramos al día)</legend>
        <select name="tablaBase" aria-label="Tipo de tabla">
          <option value="pesoActual"${!['pesoAdulto', 'pesoActualEdad', 'edad'].includes(c?.tablaFabricante?.base) ? ' selected' : ''}>Por peso actual (adultos)</option>
          <option value="pesoAdulto"${c?.tablaFabricante?.base === 'pesoAdulto' ? ' selected' : ''}>Por edad y peso adulto esperado (cachorros)</option>
          <option value="pesoActualEdad"${c?.tablaFabricante?.base === 'pesoActualEdad' ? ' selected' : ''}>Por edad y peso actual (cachorros)</option>
          <option value="edad"${c?.tablaFabricante?.base === 'edad' ? ' selected' : ''}>Solo por edad (gatitos)</option></select>
        <textarea name="tablaTexto" rows="6" placeholder="Adultos, una línea por peso:&#10;23: 320&#10;27: 365&#10;&#10;Cachorros, primero las edades en meses:&#10;edades: 2; 3; 4&#10;45: 311; 409; 452">${esc(tablaATexto(c?.tablaFabricante))}</textarea>
        <input name="tablaFuente" type="text" placeholder="Fuente de la tabla (ej.: etiqueta del bulto, página oficial)" value="${esc(c?.tablaFabricante?.fuente || '')}">
        <p class="ayuda">Formato: “peso en kg: gramos”. En cachorros, una columna de gramos por cada edad. Solo por edad: “edades: 2; 3; 4” y debajo “gramos: 48; 61; 66”. Copia los números tal cual aparecen en la etiqueta; si una casilla está vacía, escribe un guion (-).</p></fieldset>
      ${gramos.length ? `<div class="campo campo-ancho"><label>Gramos diarios por edad (meses)</label>
        <p class="ayuda">${gramos.map(([e, g]) => `${esc(e)}: ${num(g, 0)} g`).join(' · ')}</p></div>` : ''}
      ${c ? `<label class="check campo-ancho"><input type="checkbox" name="descontinuado"${c.descontinuado ? ' checked' : ''}> Descontinuado (deja de aparecer en la lista de las mascotas)</label>` : ''}
    </div>
    <div class="acciones"><button type="button" class="btn btn-sec" data-cerrar>Cancelar</button>
      <button type="submit" class="btn btn-primario">Guardar</button></div></form>`;
  $('#dlg').showModal();
}
async function guardarConcentrado(form) {
  const d = leerForm(form, CAMPOS_CONC), fd = new FormData(form);
  d.presentaciones = listaKg(d.presentaciones);
  d.tamanos = fd.getAll('tamanos');
  d.descontinuado = fd.get('descontinuado') === 'on';
  if (!d.tamanos.length) { toast('Elige al menos un tamaño'); return; }
  try {
    const t = leerTablaTexto(fd.get('tablaTexto'), fd.get('tablaBase'));
    const previa = estado.catalogo.find(c => c.id === dlgCtx.id)?.tablaFabricante;
    const fuenteT = String(fd.get('tablaFuente') || '').trim();
    if (!t) d.tablaFabricante = null;
    else {
      if (!fuenteT) { toast('Escribe de dónde sale la tabla'); return; }
      const igual = previa && tablaATexto(previa) === tablaATexto(t) && previa.base === t.base;
      d.tablaFabricante = igual ? { ...previa, fuente: fuenteT } : { ...t, fuente: fuenteT, consultado: hoyISO() };
    }
  } catch (e) { toast(e.message); return; }
  for (const k of ['proteina', 'grasa', 'calcio', 'fosforo', 'fibra', 'humedad', 'cenizas']) if (tiene(d[k]) && (d[k] < 0 || d[k] > 100)) { toast('Los porcentajes van de 0 a 100'); return; }
  const dup = estado.catalogo.find(c => c.id !== dlgCtx.id && normalizar(nombreConc(c)) === normalizar(`${d.marca} ${d.referencia}`));
  if (dup) { toast('Ese concentrado ya está en el catálogo'); return; }
  try { await store.guardarConcentrado(dlgCtx.id, d); $('#dlg').close(); toast('Concentrado guardado'); }
  catch (e) { errorAccion(e); }
}

// Agrega a los concentrados del catálogo los datos oficiales que falten (no reemplaza lo que ya haya).
// Concentrados de razas y tamaños (datos-catalogo-razas.js) que todavía no están en el catálogo.
const faltantesCatalogo = () => [...CATALOGO_RAZAS, ...CATALOGO_GATOS].filter(n => !estado.catalogo.some(c => c.id === n.id));
async function cargarFabricantes() {
  let n = 0, nuevos = 0;
  if (!estado.catalogo.length) { toast('Espera a que cargue el catálogo e intenta de nuevo'); return; }
  try {
    for (const it of faltantesCatalogo()) {
      const { id, url, tablaFabricante, ...campos } = it;
      const doc = Object.fromEntries(Object.entries(campos).filter(([, v]) => v != null));
      doc.fuente = it.fuente || `${it.marca}, página oficial del producto en Colombia`;
      if (url) doc.urlFuente = url;
      doc.presentaciones = it.presentaciones || [];
      if (tablaFabricante) doc.tablaFabricante = tablaParaGuardar(tablaFabricante);
      await store.guardarConcentrado(id, doc); nuevos++;
    }
    for (const [cid, f] of Object.entries(DATOS_FABRICANTES)) {
      const c = estado.catalogo.find(x => x.id === cid);
      if (!c) continue;
      const nuevo = {};
      if (!tiene(c.kcalKg) && f.kcalKg) Object.assign(nuevo, { kcalKg: f.kcalKg, fuenteKcal: f.fuenteKcal, ...(f.urlKcal ? { urlKcal: f.urlKcal } : {}) });
      if (!c.tablaFabricante?.filas?.length && f.tablaFabricante) nuevo.tablaFabricante = tablaParaGuardar(f.tablaFabricante);
      if (Object.keys(nuevo).length) { await store.guardarConcentrado(cid, nuevo); n++; }
    }
    toast(nuevos || n ? [nuevos ? `${plural(nuevos, 'concentrado nuevo', 'concentrados nuevos')} en el catálogo` : '', n ? `datos oficiales en ${plural(n, 'concentrado', 'concentrados')}` : ''].filter(Boolean).join(' y ')
      : 'El catálogo ya tenía todos los concentrados y datos oficiales');
  } catch (e) { errorAccion(e); }
}

/* =========================================================
   Precios de las tiendas (los publica el robot diario en precios/precios.json)
   ========================================================= */
async function cargarPrecios() {
  try {
    const r = await fetch(`precios/precios.json?t=${Date.now()}`, { cache: 'no-store' });
    if (r.ok) { estado.precios = await r.json(); render(); }
  } catch { /* sin señal: se intenta de nuevo al volver a abrir */ }
}
const mejorOferta = cid => ofertasDe(cid).find(o => o.disponible !== false) || null;
const nombreTienda = tid => estado.tiendas.find(t => t.id === tid)?.nombre || tid;
const diasDesde = f => Math.round((hoy() - aFecha(f)) / 86400000);
// Ofertas de un concentrado, de la más barata a la más cara por kg (las agotadas al final).
function ofertasDe(cid) {
  return (estado.precios?.items || []).filter(i => i.concentradoId === cid)
    .sort((a, b) => (a.disponible === false) - (b.disponible === false) || a.porKg - b.porKg);
}
const presentacion = kgv => kgv >= 1 ? `${num(kgv, kgv < 10 ? 2 : 1)} kg` : `${num(kgv * 1000, 0)} g`;
function filaOferta(o, mejor) {
  const viejo = diasDesde(o.fecha) > 3;
  return `<tr class="${o.disponible === false ? 'apagada' : ''}">
    <td><strong>${esc(nombreTienda(o.tiendaId))}</strong>${o.ciudad ? `<br><small>${esc(o.ciudad)}</small>` : ''}
      ${o === mejor ? '<br><span class="chip bien">Mejor precio</span>' : ''}${o.promo ? `<br><span class="chip aviso">Promo −${o.descuento} %</span>` : ''}
      ${o.disponible === false ? '<br><span class="chip neutro">Agotado</span>' : ''}${viejo ? `<br><span class="chip neutro">Precio del ${fechaCorta(o.fecha)}</span>` : ''}</td>
    <td>${presentacion(o.kg)}</td>
    <td>${cop(o.precio)}${o.promo ? `<br><small class="tachado">${cop(o.precioNormal)}</small>` : ''}</td>
    <td>${cop(o.porKg)}</td>
    <td class="solo-ancho">${/^https:\/\//.test(o.url) ? `<a href="${esc(o.url)}" target="_blank" rel="noopener">Ver</a>` : ''}</td></tr>`;
}
function tablaOfertas(ofs, max = 99) {
  const mejor = ofs.find(o => o.disponible !== false);
  return `<div class="tabla-envoltura"><table class="tabla tabla-precios"><thead><tr><th>Tienda</th><th>Bulto</th><th>Precio</th><th>Por kg</th><th class="solo-ancho"></th></tr></thead>
    <tbody>${ofs.slice(0, max).map(o => filaOferta(o, mejor)).join('')}</tbody></table></div>`;
}
const notaPrecios = () => estado.precios ? `<p class="ayuda">Precios en línea revisados por el robot el ${fechaCorta(estado.precios.fecha)} en ${[...new Set(estado.precios.items.map(i => nombreTienda(i.tiendaId)))].join(', ')}. “Promo” es cuando la tienda muestra un precio normal más alto. El envío no está incluido. Confirma el precio en la tienda antes de comprar.</p>` : '';
// Tarjeta "Dónde comprar" en el perfil de la mascota
function comprarHTML(id) {
  const c = concentradoDe(id); if (!c) return '';
  const ofs = ofertasDe(c.id), mejor = ofs.find(o => o.disponible !== false);
  const g = racionDe(id).principal?.gramos;
  let cuerpo;
  if (!estado.precios) cuerpo = '<p class="vacio">Cargando precios…</p>';
  else if (!ofs.length) cuerpo = `<p class="vacio">Ninguna de las tiendas que revisa el robot vende ${esc(nombreConc(c))} en línea, o todavía no está en su lista. Si sabes dónde lo compras, dímelo y lo agrego.</p>`;
  else cuerpo = `${mejor ? `<div class="racion-total"><span class="racion-g">${cop(mejor.porKg)}</span><span>por kg en ${esc(nombreTienda(mejor.tiendaId))}: bulto de ${presentacion(mejor.kg)} a ${cop(mejor.precio)}</span></div>
      ${g ? `<p class="ayuda">Con su ración de hoy (${gramosTxt(g)} g al día) ese bulto le dura unos ${num(mejor.kg * 1000 / g, 0)} días, y su comida cuesta unos ${cop(mejor.porKg * g * 30 / 1000)} al mes.</p>` : ''}` : '<p class="vacio">Está agotado en todas las tiendas revisadas.</p>'}
    ${tablaOfertas(ofs, 6)}${ofs.length > 6 ? `<p><a class="enlace" href="#precios">Ver las ${ofs.length} opciones ${ico('flecha')}</a></p>` : ''}${notaPrecios()}`;
  return `<section class="card racion"><div class="card-cabeza"><h2 class="card-titulo">${ico('tienda')}Dónde comprar</h2>
    <a class="enlace" href="#precios">Todos los precios ${ico('flecha')}</a></div>${cuerpo}</section>`;
}
// Página "Precios": promociones del día y, por concentrado, las tiendas de la más barata a la más cara por kg.
function vistaPrecios() {
  const cab = `<div class="seccion-cabeza"><div><h1 class="seccion-titulo">Precios de concentrados</h1>
    <p class="seccion-sub">Dónde está más barato hoy, por kg, y qué promociones hay.</p></div></div>`;
  if (!estado.precios) return cab + '<section class="card"><p class="vacio">Cargando precios…</p></section>';
  const usados = new Set(IDS.map(id => estado.perfiles[id]?.concentradoId).filter(Boolean));
  const conPrecio = estado.catalogo.filter(c => ofertasDe(c.id).length);
  const lista = (estado.preciosTodos ? conPrecio : conPrecio.filter(c => usados.has(c.id))).sort((a, b) => nombreConc(a).localeCompare(nombreConc(b), 'es'));
  const promos = (estado.precios.items || []).filter(i => i.promo && i.disponible !== false && (estado.preciosTodos || usados.has(i.concentradoId)));
  const sinPrecio = [...usados].map(cid => estado.catalogo.find(c => c.id === cid)).filter(c => c && !ofertasDe(c.id).length);
  return `${cab}
    <div class="botones" style="margin-bottom:14px"><button class="btn ${estado.preciosTodos ? 'btn-sec' : 'btn-primario'} btn-mini" data-accion="precios-mios">Lo que comen mis mascotas</button>
      <button class="btn ${estado.preciosTodos ? 'btn-primario' : 'btn-sec'} btn-mini" data-accion="precios-todos">Todo el catálogo (${conPrecio.length})</button></div>
    <section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('campana')}Promociones de hoy</h2></div>
      ${promos.length ? `<ul class="lista-simple">${promos.sort((a, b) => b.descuento - a.descuento).map(o => `<li>${ico('tienda')}<span><strong>−${o.descuento} %</strong> ${esc(nombreConc(estado.catalogo.find(c => c.id === o.concentradoId)))} ${presentacion(o.kg)} en ${esc(nombreTienda(o.tiendaId))}: ${cop(o.precio)} <small class="tachado">${cop(o.precioNormal)}</small></span></li>`).join('')}</ul>`
        : '<p class="vacio">Hoy no hay promociones en estos concentrados.</p>'}</section>
    ${sinPrecio.map(c => `<section class="card"><h2 class="card-titulo">${esc(nombreConc(c))}</h2><p class="vacio">Ninguna de las tiendas revisadas lo vende en línea, o todavía no está en la lista del robot.</p></section>`).join('')}
    ${lista.map(c => `<section class="card"><h2 class="card-titulo">${esc(nombreConc(c))}</h2>${tablaOfertas(ofertasDe(c.id))}</section>`).join('')}
    ${!lista.length && !sinPrecio.length ? '<section class="card"><p class="vacio">Elige el concentrado de cada mascota en su perfil para ver aquí sus precios, o toca “Todo el catálogo”.</p></section>' : ''}
    ${notaPrecios()}`;
}

/* =========================================================
   Tiendas (administradores)
   ========================================================= */
const CIUDADES = ['Bogotá', 'Medellín'];
const CAMPOS_TIENDA = [
  { k: 'nombre', l: 'Nombre', t: 'text', req: true },
  { k: 'tipo', l: 'Tipo', t: 'select', ops: ['', 'En línea', 'Física', 'En línea y física'] },
  { k: 'sitio', l: 'Sitio web', t: 'url', ayuda: 'https://…' },
  { k: 'notas', l: 'Notas', t: 'textarea' },
];
// Por qué una tienda no tiene precios del robot (revisado el 14/12/2026).
const SIN_ROBOT = {
  agrocampo: 'Su sitio bloquea la consulta automática de precios.',
  movet: 'No vende concentrados en línea (solo clínicas).',
  'mercado-libre': 'Su consulta de precios exige una cuenta de desarrollador.',
  rappi: 'Los precios solo se ven dentro de la app de Rappi.',
  dido: 'Su sitio no permite leer los tamaños de bulto de forma automática.',
};
function vistaTiendas() {
  const filas = [...estado.tiendas].sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es'));
  const items = estado.precios?.items || [];
  const quien = catalogoDeQuien();
  const ids = quien === 'todos' ? null : new Set(concentradosPara(quien).map(c => c.id));
  const delQuien = items.filter(i => !ids || ids.has(i.concentradoId));
  const conc = cid => nombreConc(estado.catalogo.find(c => c.id === cid)) || cid;
  const comeId = quien !== 'todos' ? estado.perfiles[quien]?.concentradoId : null;
  return `<div class="seccion-cabeza"><div><h1 class="seccion-titulo">Tiendas</h1>
      <p class="seccion-sub">${filas.length} tiendas. El robot revisa los precios en línea todos los días a las 6 a. m.${estado.precios ? ` Última revisión: ${fechaCorta(estado.precios.fecha)}.` : ''}</p></div>
      <button class="btn btn-primario" data-accion="nueva-tienda">${ico('mas')}Agregar tienda</button></div>
    ${filtroMascotas(quien, 'tiendas-de')}
    ${!estado.precios ? '<section class="card"><p class="vacio">Cargando precios…</p></section>' : ''}
    ${filas.map(t => {
      const suyos = delQuien.filter(i => i.tiendaId === t.id && i.disponible !== false).sort((a, b) => a.porKg - b.porKg);
      const todos = items.filter(i => i.tiendaId === t.id);
      const promos = suyos.filter(i => i.promo);
      const come = comeId ? suyos.filter(i => i.concentradoId === comeId) : [];
      const sitio = /^https:\/\//.test(t.sitio || '') ? `<a href="${esc(t.sitio)}" target="_blank" rel="noopener">${esc(t.sitio.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>` : '';
      let cuerpo;
      if (!todos.length) cuerpo = `<p class="vacio">Sin precios automáticos. ${esc(SIN_ROBOT[t.id] || 'Todavía no está en la lista del robot.')}</p>`;
      else if (!suyos.length) cuerpo = `<p class="vacio">Hoy no tiene en línea concentrados para ${esc(nombreDe(quien))}. Tiene ${plural(new Set(todos.map(i => i.concentradoId)).size, 'concentrado', 'concentrados')} con precio en total.</p>`;
      else cuerpo = `<p class="ayuda">${plural(new Set(suyos.map(i => i.concentradoId)).size, 'concentrado', 'concentrados')}${ids ? ` para ${esc(nombreDe(quien))}` : ''} con precio hoy${promos.length ? ` · <strong>${plural(promos.length, 'promoción', 'promociones')}</strong>` : ''}.</p>
        ${come.length ? `<p class="ayuda">Lo que come ${esc(nombreDe(quien))} (${esc(conc(comeId))}): ${come.map(o => `${presentacion(o.kg)} a ${cop(o.precio)}`).join(' · ')}</p>` : ''}
        <div class="tabla-envoltura"><table class="tabla tabla-precios"><thead><tr><th>Concentrado</th><th>Bulto</th><th>Precio</th><th>Por kg</th></tr></thead><tbody>
        ${suyos.slice(0, 8).map(o => `<tr><td>${esc(conc(o.concentradoId))}${o.promo ? `<br><span class="chip aviso">Promo −${o.descuento} %</span>` : ''}</td><td>${presentacion(o.kg)}</td>
          <td>${/^https:\/\//.test(o.url || '') ? `<a href="${esc(o.url)}" target="_blank" rel="noopener">${cop(o.precio)}</a>` : cop(o.precio)}${o.promo ? `<br><small class="tachado">${cop(o.precioNormal)}</small>` : ''}</td><td>${cop(o.porKg)}</td></tr>`).join('')}
        </tbody></table></div>${suyos.length > 8 ? `<p class="ayuda">Y ${plural(suyos.length - 8, 'precio más', 'precios más')}: los ves todos en Precios.</p>` : ''}`;
      return `<section class="card"><div class="card-cabeza"><h2 class="card-titulo">${ico('tienda')}${esc(t.nombre)}</h2>
        <button class="enlace" data-accion="editar-tienda" data-tid="${esc(t.id)}">Editar ${ico('flecha')}</button></div>
        ${[t.tipo, (t.ciudades || []).join(', ')].filter(Boolean).length || sitio ? `<p class="ayuda">${[...[t.tipo, (t.ciudades || []).join(', ')].filter(Boolean).map(esc), sitio].filter(Boolean).join(' · ')}</p>` : ''}${cuerpo}</section>`;
    }).join('')}
    ${notaPrecios()}`;
}
function abrirTienda(t = null) {
  dlgCtx = { tipo: 'tienda', id: t?.id || null };
  const cs = new Set(t?.ciudades || []);
  $('#dlg').innerHTML = `<form id="form-tienda"><h2>${t ? 'Editar' : 'Agregar'} tienda</h2>
    <div class="form-grid">${CAMPOS_TIENDA.map(x => campoHTML(x, t?.[x.k], 't-')).join('')}
      <fieldset class="campo campo-ancho"><legend>Ciudades donde vende</legend><div class="botones">
        ${CIUDADES.map(c => `<label class="check"><input type="checkbox" name="ciudades" value="${c}"${cs.has(c) ? ' checked' : ''}> ${c}</label>`).join('')}</div></fieldset></div>
    <div class="acciones"><button type="button" class="btn btn-sec" data-cerrar>Cancelar</button>
      <button type="submit" class="btn btn-primario">Guardar</button></div></form>`;
  $('#dlg').showModal();
}
async function guardarTienda(form) {
  const d = leerForm(form, CAMPOS_TIENDA);
  d.ciudades = new FormData(form).getAll('ciudades');
  if (d.sitio && !/^https:\/\//.test(d.sitio)) { toast('El sitio debe empezar por https://'); return; }
  const dup = estado.tiendas.find(t => t.id !== dlgCtx.id && normalizar(t.nombre) === normalizar(d.nombre));
  if (dup) { toast('Esa tienda ya existe'); return; }
  try { await store.guardarTienda(dlgCtx.id, d); $('#dlg').close(); toast('Tienda guardada'); }
  catch (e) { errorAccion(e); }
}

/* =========================================================
   Agregar mascota
   ========================================================= */
const CAMPOS_MASCOTA = [
  { k: 'especie', l: 'Especie', t: 'select', ops: 'ESPECIES' },
  { k: 'nombre', l: 'Nombre', t: 'text', req: true },
  { k: 'raza', l: 'Raza', t: 'text' },
  { k: 'razaId', l: 'Estándar de raza para comparar', t: 'select', ops: 'RAZAS' },
  { k: 'tamano', l: 'Tamaño', t: 'select', ops: 'TAMANOS' },
  { k: 'sexo', l: 'Sexo', t: 'select', ops: ['', 'Macho', 'Hembra'] },
  { k: 'nacimiento', l: 'Fecha de nacimiento', t: 'date' },
];
function abrirMascota() {
  dlgCtx = { tipo: 'mascota' };
  $('#dlg').innerHTML = `<form id="form-mascota"><h2>Agregar mascota</h2>
    <div class="form-grid">${CAMPOS_MASCOTA.map(x => campoHTML({ ...x, especie: 'perro' }, x.k === 'especie' ? 'perro' : '', 'm-')).join('')}</div>
    <p class="ayuda">En perros, el tamaño define qué concentrados aparecen en su lista. Si eliges un estándar de raza, se toma de ahí.</p>
    <div class="acciones"><button type="button" class="btn btn-sec" data-cerrar>Cancelar</button>
      <button type="submit" class="btn btn-primario">Agregar</button></div></form>`;
  $('#dlg').showModal();
  $('#m-nombre')?.focus();
}
async function guardarMascota(form) {
  const d = leerForm(form, CAMPOS_MASCOTA);
  if (IDS.some(id => normalizar(nombreDe(id)) === normalizar(d.nombre))) { toast('Ya hay una mascota con ese nombre'); return; }
  if (d.razaId && !d.raza) d.raza = RAZAS[d.razaId].nombre;
  try {
    const id = await store.crearMascota(d);
    $('#dlg').close(); toast('Mascota agregada');
    location.hash = id;
  } catch (e) { errorAccion(e); }
}

/* =========================================================
   Diálogo de registros
   ========================================================= */
// Campos de un registro según la especie: los gatos no llevan altura y tienen vacunas sugeridas.
function camposRegistro(tipo, id) {
  const campos = TIPOS[tipo].campos;
  if (!esGato(id)) return campos;
  if (tipo === 'peso') return campos.filter(c => c.k !== 'altura');
  if (tipo === 'vacuna') return campos.map(c => c.k === 'nombre' ? { ...c, lista: VACUNAS_GATO, ayuda: 'Ej.: Triple felina' } : c);
  return campos;
}
// Vacunas con próxima dosis pendiente que este registro podría completar (por si el nombre no coincide).
function campoCompleta(id, reg) {
  const otros = registrosDe(id, ['vacuna']).filter(r => r.id !== reg?.id), hechos = completados(otros);
  const ops = otros.filter(r => r.proxima && !hechos.has(r.id) && (!reg || (r.fecha || '') <= (reg.fecha || '')));
  if (!ops.length) return '';
  return `<div class="campo campo-ancho" data-campo="completa"><label for="r-completa">¿Completa una dosis pendiente?</label>
    <select id="r-completa" name="completa"><option value="">Reconocerla por el nombre</option>${ops.map(r =>
      `<option value="${esc(r.id)}"${r.id === reg?.completa ? ' selected' : ''}>${esc(r.nombre || 'Vacuna')} del ${fechaCorta(r.fecha)}</option>`).join('')}</select></div>`;
}
function abrirDialogo(tipo, reg = null) {
  const t = { ...TIPOS[tipo], campos: camposRegistro(tipo, estado.perro) };
  dlgCtx = { tipo, rid: reg?.id || null, perro: estado.perro };
  const valores = reg || { fecha: hoyISO() };
  const dlg = $('#dlg');
  dlg.innerHTML = `<form id="form-reg">
      <h2>${reg ? 'Editar' : 'Agregar'} ${t.titulo.toLowerCase()} de ${esc(nombreDe(estado.perro))}</h2>
      <div class="form-grid">${t.campos.map(c => campoHTML(c, valores[c.k], 'r-')).join('')}${tipo === 'vacuna' ? campoCompleta(estado.perro, reg) : ''}</div>
      <div class="acciones"><button type="button" class="btn btn-sec" data-cerrar>Cancelar</button>
        <button type="submit" class="btn btn-primario">${reg ? 'Guardar cambios' : 'Agregar'}</button></div>
    </form>`;
  dlg.showModal();
  dlg.querySelector('input, select, textarea')?.focus();
}
async function guardarDialogo(form) {
  const { tipo, rid, perro } = dlgCtx;
  const datos = leerForm(form, camposRegistro(tipo, perro));
  if (form.elements.completa) datos.completa = form.elements.completa.value;
  if (tipo === 'peso' && !tiene(datos.kg) && !tiene(datos.altura)) {
    toast(esGato(perro) ? 'Escribe el peso' : 'Escribe el peso, la altura o ambos'); $('#r-kg')?.focus(); return;
  }
  try {
    if (rid) await store.actualizarRegistro(perro, rid, datos);
    else await store.agregarRegistro(perro, { ...datos, tipo });
    $('#dlg').close();
    toast(rid ? 'Cambios guardados' : 'Registro agregado');
  } catch (e) { errorAccion(e); }
}

/* =========================================================
   Fotos (se guardan reducidas dentro de la ficha)
   ========================================================= */
async function procesarFoto(file, lado) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const escala = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * escala); c.height = Math.round(img.naturalHeight * escala);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    let q = 0.82, out = c.toDataURL('image/jpeg', q);
    while (out.length > 330000 && q > 0.45) { q -= 0.08; out = c.toDataURL('image/jpeg', q); }
    return out;
  } finally { URL.revokeObjectURL(url); }
}

/* =========================================================
   Errores
   ========================================================= */
function errorAccion(e) {
  console.error(e);
  toast(e?.code === 'permission-denied' ? 'Sin permiso para guardar' : 'No se pudo guardar');
}
function errorDatos(e) {
  console.error(e);
  banner(`No se pudieron leer los datos (${esc(e?.code || e?.message || 'error')}). Revisa que las reglas nuevas de Firestore estén publicadas.`);
}
const ERRORES_LOGIN = {
  'auth/unauthorized-domain': 'Este sitio no está autorizado en Firebase. Agrega el dominio en Authentication → Configuración → Dominios autorizados.',
  'auth/operation-not-allowed': 'El inicio de sesión con Google no está habilitado en Firebase (Authentication → Método de acceso).',
  'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permite ventanas emergentes para este sitio.',
  'auth/popup-closed-by-user': 'Se cerró la ventana de Google antes de terminar.',
  'auth/cancelled-popup-request': 'Se cerró la ventana de Google antes de terminar.',
  'auth/network-request-failed': 'No hay conexión con Google. Revisa tu internet.',
  'auth/invalid-api-key': 'La apiKey de firebase-config.js no es válida.',
  'auth/configuration-not-found': 'Authentication no está activado en el proyecto de Firebase.',
  'auth/internal-error': 'Firebase devolvió un error interno. Revisa que Authentication esté activado.',
};
function errorLogin(e) {
  const codigo = e?.code || 'desconocido';
  banner(`${esc(ERRORES_LOGIN[codigo] || 'No se pudo iniciar sesión.')} <small>(código: <code>${esc(codigo)}</code>)</small>`);
  toast('No se pudo iniciar sesión');
}

/* =========================================================
   Suscripciones
   ========================================================= */
function suscribir() {
  desuscribir();
  const s = estado.subs;
  s.push(store.observarHogar(h => { estado.hogarDatos = h; render(); }, errorDatos));
  s.push(store.observarMiembros(m => { estado.miembros = m; render(); }, errorDatos));
  s.push(store.observarCatalogo(c => { estado.catalogo = c; render(); }, errorDatos));
  s.push(store.observarTiendas(t => { estado.tiendas = t; render(); }, errorDatos));
  cargarPrecios();
  const yo = estado.usuario.email;
  s.push(store.observarInvitaciones(yo, esAdmin(), i => { estado.invitaciones = i; render(); }, errorDatos));
  if (!esAdmin()) s.push(store.observarCupo(yo, n => { estado.cupoUsado = n; render(); }, errorDatos));
  s.push(store.observarMascotas(lista => {
    estado.perfiles = Object.fromEntries(lista.map(({ id, ...p }) => [id, p]));
    IDS = lista.map(m => m.id).sort((a, b) => nombreDe(a).localeCompare(nombreDe(b), 'es'));
    // Registros: una suscripción por mascota; se agregan o quitan según cambien las mascotas.
    for (const id of IDS) {
      estado.registros[id] ??= [];
      if (!estado.subsRegs[id]) estado.subsRegs[id] = store.observarRegistros(id, rs => { estado.registros[id] = rs; render(); }, errorDatos);
    }
    for (const id of Object.keys(estado.subsRegs)) if (!IDS.includes(id)) { estado.subsRegs[id](); delete estado.subsRegs[id]; }
    estado.mascotasListas = true;
    if (!IDS.includes(estado.perro)) estado.perro = IDS[0] || null;
    render();
  }, errorDatos));
}
function desuscribir() {
  estado.subs.forEach(f => { try { f(); } catch {} });
  Object.values(estado.subsRegs).forEach(f => { try { f(); } catch {} });
  estado.subs = []; estado.subsRegs = {};
}

async function entrarAlHogar(u) {
  estado.errorHogar = null; estado.sinHogar = false; estado.hogar = null; estado.invitacion = null;
  try {
    const h = await store.buscarHogar(u.email);
    if (h) { estado.hogar = h; suscribir(); }
    else {
      estado.sinHogar = true;
      if (!u.adminApp) estado.invitacion = await store.miInvitacion(u.email);
    }
  } catch (e) {
    console.error(e);
    estado.errorHogar = e?.code === 'permission-denied'
      ? 'Firebase no deja leer la estructura nueva. Lo más probable es que las reglas nuevas de Firestore todavía no estén publicadas.'
      : `No se pudo consultar el hogar (${esc(e?.code || e?.message || 'error')}).`;
  }
}

async function preparar(nombreHogar) {
  estado.migrando = { pasos: [], error: null };
  render();
  try {
    await store.migrar({
      hogarId: 'principal', nombreHogar, correos: administradores(),
      catalogo: CATALOGO_INICIAL, tiendas: TIENDAS_INICIALES,
      avance: p => { estado.migrando.pasos.push(p); render(); },
    });
    estado.migrando = null; estado.sinHogar = false; estado.hogar = 'principal';
    suscribir();
    location.hash = 'hogar';
    toast('Listo. Revisa la comparación de registros.');
    estado.conteos = await store.compararConteos();
    render();
  } catch (e) {
    console.error(e);
    estado.migrando.error = `No se pudo terminar (${e?.code || e?.message || 'error'}). No se borró nada; puedes intentarlo de nuevo.`;
    render();
  }
}

/* =========================================================
   Navegación
   ========================================================= */
function leerHash() {
  const h = decodeURIComponent(location.hash.slice(1));
  estado.editando = estado.editarAlLlegar;
  estado.editarAlLlegar = false;
  estado.resumen = h === 'resumen';
  estado.pagina = PAGINAS.includes(h) ? h : null;
  if (!estado.resumen && !estado.pagina) {
    const [perro, seccion] = h.split('-');
    estado.perro = IDS.includes(perro) ? perro : (IDS.includes(estado.perro) ? estado.perro : IDS[0] || perro || null);
    estado.seccion = SECCIONES.includes(seccion) ? seccion : 'dashboard';
  }
  render();
  window.scrollTo(0, 0);
}

function exportar() {
  const blob = new Blob([JSON.stringify({ exportado: new Date().toISOString(), hogar: estado.hogar, perfiles: estado.perfiles, registros: estado.registros }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `dogs-life-respaldo-${hoyISO()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* =========================================================
   Eventos
   ========================================================= */
document.addEventListener('click', async e => {
  if (e.target.closest('[data-cerrar]')) { $('#dlg').close(); return; }

  const ir = e.target.closest('[data-ir]');
  if (ir) {
    const destino = ir.dataset.ir;
    estado.editarAlLlegar = ir.hasAttribute('data-editar');
    if (location.hash.slice(1) === destino) leerHash(); else location.hash = destino;
    return;
  }

  const b = e.target.closest('[data-accion]');
  if (!b) return;
  const id = estado.perro;
  switch (b.dataset.accion) {
    case 'entrar':
      try { await store.auth.entrar(); } catch (err) { console.error(err); errorLogin(err); }
      break;
    case 'salir': await store.auth.salir(); break;
    case 'actualizar-app': location.reload(); break;
    case 'editar-ficha': estado.editando = true; render(); break;
    case 'cancelar-ficha': estado.editando = false; render(); break;
    case 'grafica': estado.grafica = b.dataset.campo; render(); $(`[data-accion="grafica"][data-campo="${b.dataset.campo}"]`)?.focus(); break;
    case 'agregar': abrirDialogo(b.dataset.tipo); break;
    case 'editar-reg': {
      const r = estado.registros[id].find(x => x.id === b.dataset.rid);
      if (r) abrirDialogo(r.tipo, r);
      break;
    }
    case 'borrar-reg':
      if (confirm(`¿Borrar este registro de ${nombreDe(id)}? No se puede deshacer.`)) {
        try { await store.borrarRegistro(id, b.dataset.rid); toast('Registro borrado'); } catch (err) { errorAccion(err); }
      }
      break;
    case 'exportar': exportar(); break;
    case 'nueva-mascota': abrirMascota(); break;
    case 'renombrar-hogar':
      $('#dlg').innerHTML = `<form id="form-hogar"><h2>Nombre del hogar</h2>
        <div class="form-grid"><div class="campo campo-ancho"><label for="h-renombre">Nombre</label>
          <input id="h-renombre" name="nombre" type="text" required maxlength="60" value="${esc(estado.hogarDatos.nombre || '')}"></div></div>
        <div class="acciones"><button type="button" class="btn btn-sec" data-cerrar>Cancelar</button>
          <button type="submit" class="btn btn-primario">Guardar</button></div></form>`;
      $('#dlg').showModal(); $('#h-renombre').select();
      break;
    case 'unirme': if (!estado.creandoHogar) await unirme(); break;
    case 'quitar-invitacion': {
      const c = b.dataset.correo;
      if (confirm(`¿Quitar la invitación de ${c}?`)) {
        try { await store.quitarInvitacion(c); toast('Invitación quitada'); } catch (err) { errorAccion(err); }
      }
      break;
    }
    case 'nuevo-conc': abrirConcentrado(); break;
    case 'catalogo-de': estado.catalogoDe = b.dataset.quien; render(); break;
    case 'tiendas-de': estado.catalogoDe = b.dataset.quien; render(); break;
    case 'precios-todos': estado.preciosTodos = true; render(); break;
    case 'precios-mios': estado.preciosTodos = false; render(); break;
    case 'cargar-fabricantes': await cargarFabricantes(); break;
    case 'editar-conc': abrirConcentrado(estado.catalogo.find(c => c.id === b.dataset.cid)); break;
    case 'nueva-tienda': abrirTienda(); break;
    case 'editar-tienda': abrirTienda(estado.tiendas.find(t => t.id === b.dataset.tid)); break;
    case 'conteos':
      b.disabled = true;
      try { estado.conteos = await store.compararConteos(); render(); }
      catch (err) { errorDatos(err); b.disabled = false; }
      break;
    case 'recopiar':
      if (confirm('¿Copiar de nuevo desde la versión anterior? Las fichas de Klaus y Limón vuelven a quedar como estaban allí; los registros no se duplican.')) {
        b.disabled = true;
        try { await preparar(estado.hogarDatos.nombre || 'Hogar'); } finally { b.disabled = false; }
      }
      break;
    case 'elegir-raza': {
      const k = b.dataset.raza || $('#sel-raza')?.value, p = estado.perfiles[id];
      if (!k || !RAZAS[k]) { toast('Elige una raza'); break; }
      try {
        await store.guardarPerfil(id, { razaId: k, ...(p.raza ? {} : { raza: RAZAS[k].nombre }) });
        toast(`Raza: ${RAZAS[k].nombre}`);
      } catch (err) { errorAccion(err); }
      break;
    }
  }
});

document.addEventListener('submit', async e => {
  if (e.target.id === 'form-ficha') {
    e.preventDefault();
    const id = estado.perro;
    const datos = leerForm(e.target, CAMPOS_PERFIL);
    if (!datos.nombre) datos.nombre = nombreDe(id);
    if (datos.razaId && !datos.raza) datos.raza = RAZAS[datos.razaId].nombre;
    try {
      await store.guardarPerfil(id, datos);
      estado.editando = false;
      render();
      toast('Perfil guardado');
    } catch (err) { errorAccion(err); }
  } else if (e.target.id === 'form-reg') {
    e.preventDefault();
    await guardarDialogo(e.target);
  } else if (e.target.id === 'form-mascota') { e.preventDefault(); await guardarMascota(e.target); }
  else if (e.target.id === 'form-conc') { e.preventDefault(); await guardarConcentrado(e.target); }
  else if (e.target.id === 'form-tienda') { e.preventDefault(); await guardarTienda(e.target); }
  else if (e.target.id === 'form-hogar') {
    e.preventDefault();
    const nombre = String(new FormData(e.target).get('nombre') || '').trim();
    if (!nombre) return;
    try { await store.guardarHogar({ nombre }); $('#dlg').close(); toast('Nombre guardado'); } catch (err) { errorAccion(err); }
  }
  else if (e.target.id === 'form-crear-hogar') {
    e.preventDefault();
    const nombre = String(new FormData(e.target).get('nombre') || '').trim();
    if (nombre && !estado.creandoHogar) await crearHogarPropio(nombre);
  }
  else if (e.target.id === 'form-invitar') {
    e.preventDefault();
    const correo = String(new FormData(e.target).get('correo') || '').trim().toLowerCase();
    if (!correoValido(correo)) { toast('Escribe un correo válido'); return; }
    if (administradores().includes(correo) || estado.miembros.some(m => m.correo === correo)) { toast('Ese correo ya tiene acceso a este hogar'); return; }
    if (estado.invitaciones.some(i => i.correo === correo)) { toast('Ese correo ya está invitado'); return; }
    if (cupoRestante() <= 0) { toast('Ya usaste todas tus invitaciones'); return; }
    const tipo = new FormData(e.target).get('tipo') === 'hogar' ? 'hogar' : 'propio';
    try {
      await store.invitar({ correo, yo: estado.usuario.email, admin: esAdmin(), usadas: estado.cupoUsado, tipo,
        hogar: estado.hogar, nombreHogar: estado.hogarDatos.nombre });
      e.target.reset(); toast(`Invitación lista para ${correo}`);
    } catch (err) {
      console.error(err);
      toast(err?.code === 'permission-denied' ? 'No se pudo invitar: ese correo ya usa DOGS LIFE o ya tiene una invitación.' : 'No se pudo invitar');
    }
  }
  else if (e.target.id === 'form-preparar') {
    e.preventDefault();
    const nombre = String(new FormData(e.target).get('nombre') || '').trim();
    if (nombre) await preparar(nombre);
  }
});

// Al cambiar la especie en un formulario, la lista de razas muestra solo las de esa especie
// y el tamaño de raza se oculta para gatos.
document.addEventListener('change', e => {
  if (e.target.name !== 'especie' || !e.target.form) return;
  const f = e.target.form, esp = e.target.value;
  const sel = f.querySelector('select[name="razaId"]');
  if (sel) sel.innerHTML = opcionesRaza(esp).map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
  const tam = f.querySelector('[data-campo="tamano"]');
  if (tam) { tam.hidden = esp === 'gato'; if (esp === 'gato') tam.querySelector('select').value = ''; }
});

document.addEventListener('change', async e => {
  const campo = e.target.dataset?.foto;
  if (!campo || !e.target.files?.[0]) return;
  const id = estado.perro;
  try {
    const dato = await procesarFoto(e.target.files[0], campo === 'portada' ? 1400 : 1000);
    await store.guardarPerfil(id, { [campo]: dato });
    render();
    toast(campo === 'portada' ? 'Portada actualizada' : 'Foto actualizada');
  } catch (err) { errorAccion(err); }
});

window.addEventListener('hashchange', leerHash);

/* =========================================================
   App instalable
   ========================================================= */
const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let avisoInstalar = null;

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // Busca versión nueva al abrir la app y cada vez que se vuelve a ella.
  let habiaControl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(err => console.warn('Service worker:', err));
  // Cuando llega una versión nueva, se avisa con un botón para actualizar (no se recarga sola
  // para no borrar lo que se esté escribiendo).
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!habiaControl) { habiaControl = true; return; } // primera instalación: no hay nada que actualizar
    banner(`Hay una versión nueva de DOGS LIFE. <button class="btn btn-primario btn-mini" data-accion="actualizar-app">Actualizar</button>`);
  });
}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); avisoInstalar = e; $('#btn-instalar').hidden = false; });
window.addEventListener('appinstalled', () => { $('#btn-instalar').hidden = true; toast('App instalada'); });
if (esIOS && !instalada) $('#btn-instalar').hidden = false;

$('#btn-instalar').addEventListener('click', async () => {
  if (avisoInstalar) {
    avisoInstalar.prompt(); await avisoInstalar.userChoice; avisoInstalar = null; $('#btn-instalar').hidden = true; return;
  }
  $('#dlg').innerHTML = `<form><h2>Instalar en el iPhone</h2>
      <ol class="pasos"><li>Abre esta página en Safari.</li><li>Toca el botón Compartir, el cuadro con la flecha hacia arriba.</li>
      <li>Elige “Agregar a pantalla de inicio” y luego “Agregar”.</li></ol>
      <div class="acciones"><button type="button" class="btn btn-primario" data-cerrar>Entendido</button></div></form>`;
  $('#dlg').showModal();
});

/* =========================================================
   Arranque
   ========================================================= */
(async function iniciar() {
  leerHash();
  try {
    store = await crearStore();
  } catch (e) {
    console.error(e);
    estado.cargando = false;
    renderSidebar();
    $('#main').innerHTML = `<section class="card login"><h1>Sin conexión</h1><p>No se pudo cargar Firebase. Revisa tu conexión y vuelve a intentar.</p></section>`;
    return;
  }
  store.auth.observar(async u => {
    estado.usuario = u;
    desuscribir();
    estado.perfiles = {}; estado.registros = {}; IDS = []; estado.mascotasListas = false; estado.conteos = null;
    if ($('#dlg').open) $('#dlg').close();
    if (u?.valida) await entrarAlHogar(u);
    else { estado.hogar = null; estado.sinHogar = false; estado.errorHogar = null; estado.invitacion = null; }
    estado.cargando = false;
    render();
  });
})();
