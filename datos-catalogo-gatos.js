// Concentrados secos para gato, con datos de las páginas oficiales de los fabricantes en Colombia
// (Royal Canin Colombia y Purina Pro Plan Colombia), leídas el 14/12/2026 directamente del HTML de cada página.
// No se inventan valores: si la página no trae un dato, el campo queda vacío.
// tamanos: los gatos no se separan por tamaño de raza; se marcan los tres tamaños para que el catálogo los acepte.
// tablaFabricante.filas: [peso en kg, [gramos al día]].
//   base 'pesoActual' → adultos: gramos según su peso.
//   base 'edad'       → gatitos: gramos según la edad (meses), sin importar el peso.
//   base 'pesoAdulto' → gatitos: gramos según la edad y el peso adulto esperado.
const CONSULTADO = '2026-12-14';
const RC = 'https://www.royalcanin.com/co/cats/products/retail-products/';
const PP = 'https://purina.com.co/proplan/gatos/';
const TODOS = ['pequeno', 'mediano', 'grande'];

function rc({ slug, ref, etapaVida, etapa, razas = [], proteina, grasa, kcalKg, tabla, nota }) {
  return {
    id: `royal-canin-gato-${slug.replace(/-\d+$/, '').replace(/%2b/g, '-mas').replace(/-+/g, '-')}`,
    marca: 'Royal Canin', referencia: ref, nombre: `Royal Canin ${ref}`,
    especie: 'gato', tamanos: TODOS, razas, etapaVida, etapa,
    proteina, grasa,
    ...(kcalKg ? { kcalKg, fuenteKcal: `Royal Canin Colombia, página del producto (${kcalKg} kcal/kg).`, urlKcal: RC + slug } : {}),
    url: RC + slug,
    ...(tabla ? { tablaFabricante: { ...tabla, fuente: `Royal Canin Colombia, tabla de ración de ${ref}`, url: RC + slug, consultado: CONSULTADO, ...(nota ? { nota } : {}) } } : {}),
  };
}
function pp({ slug, id, ref, etapaVida, etapa, proteina, grasa, kcalKg, tabla, nota }) {
  return {
    id, marca: 'Pro Plan', referencia: ref, nombre: `Pro Plan ${ref}`,
    especie: 'gato', tamanos: TODOS, razas: [], etapaVida, etapa,
    proteina, grasa,
    kcalKg, fuenteKcal: `Purina Pro Plan Colombia, guía de alimentación (energía metabolizable calculada ${kcalKg} kcal/kg).`, urlKcal: PP + slug,
    url: PP + slug,
    ...(tabla ? { tablaFabricante: { ...tabla, fuente: `Purina Pro Plan Colombia, tabla de recomendación de ${ref}`, url: PP + slug, consultado: CONSULTADO,
      nota: nota || 'Purina da rangos por tamaño (por ejemplo 2 a 3,5 kg: 30 a 50 g); la app une los extremos de cada rango.' } } : {}),
  };
}
const adulto = filas => ({ base: 'pesoActual', filas: filas.map(([kg, g]) => [kg, [g]]) });
const NOTA_BAJA = 'La página da dos columnas: necesidades de energía bajas y altas. La app usa la de necesidades bajas (gato de interior o esterilizado); si es muy activo, revisa la otra columna en la página.';

export const CATALOGO_GATOS = [
  // ---------- Royal Canin: gatitos ----------
  rc({ slug: 'kitten-2522', ref: 'Kitten', etapaVida: 'cachorro', etapa: 'Gatito hasta los 12 meses', proteina: 36, grasa: 18, kcalKg: 4083,
    tabla: { base: 'edad', edadesMeses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], filas: [[0, [29, 48, 61, 66, 69, 67, 64, 61, 58, 55, 53, 51]]] },
    nota: 'Royal Canin da los gramos por edad, sin depender del peso.' }),
  rc({ slug: 'kitten-sterilised-2562', ref: 'Kitten Sterilised', etapaVida: 'cachorro', etapa: 'Gatito esterilizado de 4 a 12 meses', proteina: 34, grasa: 12, kcalKg: 3430,
    tabla: { base: 'edad', edadesMeses: [4, 5, 6, 7, 8, 9, 10, 11, 12], filas: [[0, [79, 83, 80, 77, 73, 69, 66, 63, 61]]] },
    nota: 'Royal Canin da los gramos por edad, sin depender del peso.' }),
  rc({ slug: 'persian-kitten-2554', ref: 'Persian Kitten', razas: ['persa'], etapaVida: 'cachorro', etapa: 'Gatito persa hasta los 12 meses', proteina: 32, grasa: 22, kcalKg: 4218,
    tabla: { base: 'pesoAdulto', edadesMeses: [2, 3, 4, 6, 9, 12], filas: [[3, [40, 51, 55, 55, 47, 40]], [5, [53, 69, 76, 77, 66, 58]]] },
    nota: 'Royal Canin da rangos por edad (por ejemplo 2 a 3 meses: 40 a 51 g); la app une los extremos de cada rango.' }),
  rc({ slug: 'maine-coon-kitten-2558', ref: 'Maine Coon Kitten', razas: ['maineCoon'], etapaVida: 'cachorro', etapa: 'Gatito Maine Coon hasta los 15 meses', proteina: 36, grasa: 23, kcalKg: 4263 }),
  rc({ slug: 'british-shorthair-kitten-2566', ref: 'British Shorthair Kitten', razas: ['britishShorthair'], etapaVida: 'cachorro', etapa: 'Gatito British Shorthair hasta los 12 meses', proteina: 38, grasa: 20, kcalKg: 4184 }),
  // ---------- Royal Canin: adultos ----------
  rc({ slug: 'fit-32-2520', ref: 'Fit 32', etapaVida: 'adulto', etapa: 'Adulto de 1 a 7 años con acceso al exterior', proteina: 32, grasa: 15, kcalKg: 3839,
    tabla: adulto([[2, 30], [3, 40], [4, 55], [5, 70], [6, 85]]), nota: 'Columna de actividad normal.' }),
  rc({ slug: 'indoor-27-2529', ref: 'Indoor 27', etapaVida: 'adulto', etapa: 'Adulto de interior de 1 a 7 años', proteina: 27, grasa: 13, kcalKg: 3745,
    tabla: adulto([[3, 45], [4, 56], [5, 65], [6, 74]]), nota: 'Columna de peso ideal.' }),
  rc({ slug: 'sterilised-37-2537', ref: 'Sterilised 37', etapaVida: 'adulto', etapa: 'Adulto esterilizado de 1 a 7 años', proteina: 37, grasa: 12, kcalKg: 3629,
    tabla: adulto([[3, 47], [4, 57], [5, 67], [6, 76]]), nota: 'Columna de peso ideal, solo croquetas. Si tiene sobrepeso, la página indica menos.' }),
  rc({ slug: 'hairball-care-2534', ref: 'Hairball Care', etapaVida: 'adulto', etapa: 'Adulto, control de bolas de pelo', proteina: 34, grasa: 15, kcalKg: 3755,
    tabla: adulto([[3, 45], [4, 55], [5, 65], [6, 74]]), nota: 'Columna de peso ideal.' }),
  rc({ slug: 'urinary-care-1800', ref: 'Urinary Care', etapaVida: 'adulto', etapa: 'Adulto, cuidado urinario', proteina: 33, grasa: 13, kcalKg: 3759,
    tabla: adulto([[2, 34], [3, 45], [4, 55], [5, 65], [6, 74], [7, 82], [8, 91], [9, 98], [10, 106]]), nota: 'Columna de actividad normal.' }),
  rc({ slug: 'persian-adult-2552', ref: 'Persian Adult', razas: ['persa'], etapaVida: 'adulto', etapa: 'Persa adulto', proteina: 30, grasa: 22, kcalKg: 4126,
    tabla: adulto([[2, 31], [4, 50], [5, 59]]), nota: 'Columna de necesidades normales. La fila de 3 kg dice “414 g” en la página, un error evidente; la app la omite y calcula entre 2 y 4 kg.' }),
  rc({ slug: 'siamese-adult-2551', ref: 'Siamese Adult', razas: ['siames'], etapaVida: 'adulto', etapa: 'Siamés adulto', proteina: 38, grasa: 16, kcalKg: 4157,
    tabla: adulto([[2, 31], [3, 42], [4, 51], [5, 60]]), nota: 'Columna de necesidades normales.' }),
  rc({ slug: 'maine-coon-adult-2550', ref: 'Maine Coon Adult', razas: ['maineCoon'], etapaVida: 'adulto', etapa: 'Maine Coon adulto', proteina: 31, grasa: 20, kcalKg: 4029,
    tabla: adulto([[4, 41], [5, 48], [6, 55], [7, 61], [8, 67], [9, 73], [10, 79]]), nota: NOTA_BAJA }),
  rc({ slug: 'british-shorthair--adult-2557', ref: 'British Shorthair Adult', razas: ['britishShorthair'], etapaVida: 'adulto', etapa: 'British Shorthair adulto', kcalKg: 4008,
    tabla: adulto([[3, 34], [4, 41], [5, 49], [6, 55], [7, 62], [8, 68]]), nota: NOTA_BAJA }),
  rc({ slug: 'bengal-adult-4370', ref: 'Bengal Adult', razas: ['bengali'], etapaVida: 'adulto', etapa: 'Bengalí adulto', proteina: 40, grasa: 18, kcalKg: 4039,
    tabla: adulto([[3, 42], [4, 51], [5, 60], [6, 69], [7, 77], [8, 84]]), nota: 'Columna de actividad moderada. Si vive en interior sin ejercicio, la página indica menos.' }),
  rc({ slug: 'ragdoll-adult-2515', ref: 'Ragdoll Adult', razas: ['ragdoll'], etapaVida: 'adulto', etapa: 'Ragdoll adulto', proteina: 32, grasa: 18, kcalKg: 3982,
    tabla: adulto([[3, 34], [4, 42], [5, 49], [6, 56], [7, 62], [8, 68]]), nota: NOTA_BAJA }),
  rc({ slug: 'sphynx-adult-2556', ref: 'Sphynx Adult', razas: ['esfinge'], etapaVida: 'adulto', etapa: 'Esfinge adulto', proteina: 33, grasa: 23, kcalKg: 4176,
    tabla: adulto([[3, 49], [4, 60], [5, 70], [6, 80]]), nota: 'Columna de necesidades bajas, solo croquetas.' }),
  // ---------- Royal Canin: mayores ----------
  rc({ slug: 'indoor-7%2b-2548', ref: 'Indoor 7+', etapaVida: 'senior', etapa: 'Gato de interior desde los 7 años', proteina: 27, grasa: 11, kcalKg: 3786 }),
  rc({ slug: 'sterilised-7%2b-2560', ref: 'Sterilised 7+', etapaVida: 'senior', etapa: 'Gato esterilizado desde los 7 años', proteina: 36, grasa: 12, kcalKg: 3684,
    tabla: adulto([[3, 48], [4, 59], [5, 70], [6, 79]]), nota: 'Columna de peso ideal, solo croquetas.' }),
  rc({ slug: 'ageing-11%2b-2561', ref: 'Ageing 11+', etapaVida: 'senior', etapa: 'Gato desde los 11 años', proteina: 30, grasa: 17, kcalKg: 4033,
    tabla: adulto([[3, 34], [4, 41], [5, 48], [6, 55]]), nota: 'Columna de peso ideal, solo croquetas.' }),
  // ---------- Pro Plan ----------
  pp({ slug: 'gatitos-producto', id: 'pro-plan-gato-kitten', ref: 'Kitten (gatitos)', etapaVida: 'cachorro', etapa: 'Gatito hasta los 12 meses', proteina: 40, grasa: 19, kcalKg: 4300 }),
  pp({ slug: 'adultos-producto', id: 'pro-plan-gato-adulto', ref: 'Gato Adulto', etapaVida: 'adulto', etapa: 'Gato adulto', proteina: 36, grasa: 16, kcalKg: 4200,
    tabla: adulto([[2, 30], [3.5, 50], [6.5, 90], [11, 150]]) }),
  pp({ slug: 'esterilizados-producto', id: 'pro-plan-gato-sterilized', ref: 'Sterilized', etapaVida: 'adulto', etapa: 'Gato adulto esterilizado', proteina: 40, grasa: 12, kcalKg: 3750,
    tabla: adulto([[2, 25], [3.5, 50], [6.5, 90], [11, 150]]) }),
  pp({ slug: 'urinario-producto', id: 'pro-plan-gato-urinary', ref: 'Urinary', etapaVida: 'adulto', etapa: 'Gato adulto, cuidado urinario', proteina: 36, grasa: 14, kcalKg: 3950,
    tabla: adulto([[2, 30], [3.5, 50], [6.5, 90], [11, 160]]) }),
  pp({ slug: 'adultos-7-mas/producto', id: 'pro-plan-gato-adulto-7', ref: 'Gato Adulto 7+', etapaVida: 'senior', etapa: 'Gato desde los 7 años', proteina: 37, grasa: 15, kcalKg: 4100,
    tabla: adulto([[2, 25], [3.5, 45], [6.5, 80], [11, 140]]),
    nota: 'Columna de 7 a 11 años. Para mayores de 11 años Purina indica más: 30 a 55 g (2 a 3,5 kg), 55 a 100 g (3,5 a 6,5 kg) y 100 a 170 g (6,5 a 11 kg). La app une los extremos de cada rango.' }),
];
