// Cálculo de la ración diaria de concentrado.
// Tres métodos, en este orden de preferencia:
//   1. Tabla del fabricante (gramos por peso y, en cachorros, por edad y peso adulto esperado).
//   2. Energía: calorías que necesita el perro (RER × factor) ÷ calorías del concentrado (kcal/kg).
//   3. Tabla del Excel de Juan (gramos por rango de edad, para Gran Danés).
// Todas las funciones son puras: reciben datos y devuelven resultados, sin tocar la pantalla.

// Las celdas vacías de una tabla (null) dan NaN, para que el resultado diga "celdas vacías" y no un número falso.
const val = v => v == null ? NaN : v;
const interp = (x, x0, x1, y0, y1) => x1 === x0 ? val(y0) : val(y0) + (val(y1) - val(y0)) * (x - x0) / (x1 - x0);
// Tablas que cruzan peso y edad: por peso adulto esperado, o por peso actual (ej.: Gemon Medium Puppy).
const CON_EDADES = ['pesoAdulto', 'pesoActualEdad'];

// Busca los dos puntos que rodean a x en una lista ordenada. null si x queda fuera.
function rodear(lista, x) {
  if (!lista.length || x < lista[0] || x > lista[lista.length - 1]) return null;
  let i = lista.findIndex(v => v >= x);
  if (lista[i] === x) return [i, i];
  return [i - 1, i];
}

/**
 * Gramos al día según la tabla del fabricante.
 * tabla = { base: 'pesoActual' | 'pesoAdulto' | 'pesoActualEdad' | 'edad', edadesMeses?: number[], filas: [{ pesoKg, gramos: number[] }] }
 * Devuelve { gramos } o { error: 'texto' }.
 */
export function gramosTabla(tabla, { pesoActual, pesoAdulto, meses }) {
  if (!tabla?.filas?.length) return { error: 'Sin tabla del fabricante.' };
  // Tabla solo por edad (gatitos): una fila de gramos, un valor por cada edad.
  if (tabla.base === 'edad') {
    const edades = tabla.edadesMeses || [], fila = tabla.filas[0].gramos || [];
    if (meses == null) return { error: 'Falta la fecha de nacimiento.' };
    const re = rodear(edades, meses);
    if (!re) return { error: `La tabla cubre de ${edades[0]} a ${edades[edades.length - 1]} meses de edad.` };
    const g = interp(meses, edades[re[0]], edades[re[1]], fila[re[0]], fila[re[1]]);
    return Number.isFinite(g) ? { gramos: g } : { error: 'La tabla tiene celdas vacías en ese punto.' };
  }
  const filas = [...tabla.filas].sort((a, b) => a.pesoKg - b.pesoKg);
  const pesos = filas.map(f => f.pesoKg);
  const base = CON_EDADES.includes(tabla.base) ? tabla.base : 'pesoActual';
  const peso = base === 'pesoAdulto' ? pesoAdulto : pesoActual;
  if (!(peso > 0)) return { error: base === 'pesoAdulto' ? 'Falta el peso adulto esperado.' : 'Falta registrar su peso.' };
  const rp = rodear(pesos, peso);
  if (!rp) return { error: `La tabla va de ${pesos[0]} a ${pesos[pesos.length - 1]} kg${base === 'pesoAdulto' ? ' de peso adulto' : ''}.` };

  // Valor de una fila para la edad pedida.
  let valorFila;
  if (CON_EDADES.includes(base)) {
    const edades = tabla.edadesMeses || [];
    if (meses == null) return { error: 'Falta la fecha de nacimiento.' };
    const re = rodear(edades, meses);
    if (!re) return { error: `La tabla cubre de ${edades[0]} a ${edades[edades.length - 1]} meses de edad.` };
    valorFila = f => interp(meses, edades[re[0]], edades[re[1]], f.gramos[re[0]], f.gramos[re[1]]);
  } else {
    valorFila = f => val(f.gramos[0]);
  }
  const g = interp(peso, pesos[rp[0]], pesos[rp[1]], valorFila(filas[rp[0]]), valorFila(filas[rp[1]]));
  return Number.isFinite(g) ? { gramos: g } : { error: 'La tabla tiene celdas vacías en ese punto.' };
}

/**
 * Energía diaria (kcal) con la fórmula de uso veterinario (Pet Nutrition Alliance):
 *   RER = 70 × peso^0,75   y   MER = RER × factor
 * Perros: cachorro menor de 4 meses 3,0; cachorro de 4 meses hasta adulto 2,0;
 * adulto esterilizado 1,6; adulto no esterilizado 1,8.
 * Gatos: gatito 2 a 3 (más alto cuanto más joven): menor de 4 meses 3,0 y de 4 meses a adulto 2,5;
 * adulto esterilizado 1,2; adulto no esterilizado 1,4.
 */
export function energiaDiaria({ pesoActual, meses, adultoMeses = 12, esterilizado, especie = 'perro' }) {
  if (!(pesoActual > 0)) return { error: 'Falta registrar su peso.' };
  if (meses == null) return { error: 'Falta la fecha de nacimiento.' };
  const rer = 70 * pesoActual ** 0.75;
  let factor, etapa;
  if (especie === 'gato') {
    if (meses < 4) { factor = 3; etapa = 'gatito menor de 4 meses'; }
    else if (meses < adultoMeses) { factor = 2.5; etapa = 'gatito en crecimiento'; }
    else if (esterilizado === 'No') { factor = 1.4; etapa = 'adulto no esterilizado'; }
    else { factor = 1.2; etapa = esterilizado === 'Sí' ? 'adulto esterilizado' : 'adulto (se asume esterilizado)'; }
    return { kcal: rer * factor, rer, factor, etapa };
  }
  if (meses < 4) { factor = 3; etapa = 'cachorro menor de 4 meses'; }
  else if (meses < adultoMeses) { factor = 2; etapa = 'cachorro en crecimiento'; }
  else if (esterilizado === 'No') { factor = 1.8; etapa = 'adulto no esterilizado'; }
  else { factor = 1.6; etapa = esterilizado === 'Sí' ? 'adulto esterilizado' : 'adulto (se asume esterilizado)'; }
  return { kcal: rer * factor, rer, factor, etapa };
}

export function gramosEnergia(kcalKg, datos) {
  if (!(kcalKg > 0)) return { error: 'Falta la energía del concentrado (kcal/kg).' };
  const e = energiaDiaria(datos);
  if (e.error) return e;
  return { ...e, gramos: e.kcal / kcalKg * 1000 };
}

/** Gramos del Excel: claves como '2-3', '4-5', '13-18' (meses). */
export function gramosExcel(mapa, meses) {
  if (!mapa || meses == null) return { error: 'Sin datos.' };
  const m = Math.floor(meses);
  for (const [k, g] of Object.entries(mapa)) {
    const [a, b] = k.split('-').map(Number);
    if (m >= a && m <= b) return { gramos: g, rango: k };
  }
  return { error: 'Su edad está fuera de los rangos del Excel.' };
}

/** Lee la tabla escrita en el catálogo (texto) y la convierte en datos. */
export function leerTablaTexto(texto, base) {
  const lineas = String(texto || '').split('\n').map(l => l.trim()).filter(Boolean);
  if (!lineas.length) return null;
  // Un guion (-) marca una celda vacía de la etiqueta.
  const nums = s => s.split(/[;,\t]| {2,}/).map(x => x.trim()).filter(Boolean).map(x => /^[-–—]$/.test(x) ? null : Number(x.replace(',', '.')));
  let edadesMeses;
  const filas = [];
  for (const l of lineas) {
    const [izq, der] = l.split(':');
    if (der === undefined) throw new Error(`Falta “:” en la línea “${l}”.`);
    if (/^edad/i.test(izq.trim())) { edadesMeses = nums(der.replace(/,(?=\S)/g, ', ')); continue; }
    const pesoKg = base === 'edad' && /^gramos/i.test(izq.trim()) ? 0 : Number(izq.trim().replace(',', '.'));
    const gramos = nums(der.replace(/,(?=\d{3}\b)/g, '').replace(/(\d),(\d{1,2})\b/g, '$1.$2'));
    if (!(pesoKg > 0 || (base === 'edad' && pesoKg === 0)) || gramos.some(g => g !== null && !(g > 0)) || !gramos.some(g => g > 0)) throw new Error(`Revisa la línea “${l}”.`);
    filas.push({ pesoKg, gramos });
  }
  if (base === 'edad') {
    if (!edadesMeses?.length || edadesMeses.some(e => !(e >= 0))) throw new Error('Falta la línea “edades: …” con los meses.');
    if (filas.length !== 1 || filas[0].pesoKg !== 0) throw new Error('Para tabla por edad escribe una sola línea “gramos: …”.');
    if (filas[0].gramos.length !== edadesMeses.length) throw new Error('Debe haber un valor de gramos por cada edad.');
  } else if (CON_EDADES.includes(base)) {
    if (!edadesMeses?.length || edadesMeses.some(e => !(e >= 0))) throw new Error('Falta la línea “edades: …” con los meses.');
    if (filas.some(f => f.gramos.length !== edadesMeses.length)) throw new Error('Cada fila debe tener un valor por cada edad.');
  } else if (filas.some(f => f.gramos.length !== 1)) throw new Error('Para peso actual, cada línea lleva un solo valor: “peso: gramos”.');
  return { base, ...(edadesMeses ? { edadesMeses } : {}), filas };
}

/** Convierte la tabla en texto para editarla. */
export function tablaATexto(t) {
  if (!t?.filas?.length) return '';
  const fmt = n => n == null ? '-' : String(Math.round(n * 10) / 10).replace('.', ',');
  return [...(CON_EDADES.includes(t.base) || t.base === 'edad' ? [`edades: ${(t.edadesMeses || []).join('; ')}`] : []),
    ...t.filas.map(f => `${t.base === 'edad' ? 'gramos' : fmt(f.pesoKg)}: ${f.gramos.map(fmt).join('; ')}`)].join('\n');
}

/**
 * Fila de la tabla de cachorros para un peso (adulto esperado o actual, según la tabla): gramos por cada edad,
 * interpolando entre las dos filas de peso más cercanas. null si el peso queda fuera de la tabla.
 */
export function filaPesoAdulto(tabla, pesoAdulto) {
  if (!CON_EDADES.includes(tabla?.base) || !tabla.filas?.length || !(pesoAdulto > 0)) return null;
  const filas = [...tabla.filas].sort((a, b) => a.pesoKg - b.pesoKg);
  const rp = rodear(filas.map(f => f.pesoKg), pesoAdulto);
  if (!rp) return null;
  const [a, b] = [filas[rp[0]], filas[rp[1]]];
  return (tabla.edadesMeses || []).map((m, i) => ({ meses: m, gramos: interp(pesoAdulto, a.pesoKg, b.pesoKg, a.gramos[i], b.gramos[i]) }));
}
