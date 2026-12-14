// Datos oficiales de los fabricantes para calcular la ración diaria.
// Cada valor viene de la página o ficha técnica oficial indicada en "url" (consultadas el 14/12/2026).
// No se inventan valores: los concentrados que no aparecen aquí no tienen tabla oficial encontrada;
// para ellos la app usa la energía (si se conoce) o pide copiar la tabla de la etiqueta del bulto.
//
// tablaFabricante.base:
//   'pesoAdulto' → cachorros: gramos según el peso adulto esperado y la edad (meses).
//   'pesoActual' → adultos: gramos según el peso actual.
const CONSULTADO = '2026-12-14';

export const DATOS_FABRICANTES = {
  'royal-canin-giant-puppy': {
    kcalKg: 3812,
    fuenteKcal: 'Royal Canin Colombia, ficha del producto (3812 kcal/kg).',
    tablaFabricante: {
      base: 'pesoAdulto',
      edadesMeses: [2, 3, 4, 5, 6, 7, 8],
      filas: [
        [45, [311, 409, 452, 537, 611, 613, 609]],
        [50, [365, 454, 495, 584, 662, 664, 662]],
        [55, [382, 482, 528, 623, 709, 713, 712]],
        [60, [397, 508, 560, 662, 754, 761, 760]],
        [65, [410, 539, 594, 703, 800, 808, 807]],
        [70, [420, 555, 619, 737, 840, 852, 854]],
        [75, [442, 584, 651, 776, 885, 898, 900]],
        [80, [449, 604, 672, 810, 923, 940, 944]],
        [85, [470, 632, 703, 848, 966, 984, 988]],
        [90, [491, 660, 734, 885, 1008, 1027, 1031]],
        [95, [511, 688, 765, 922, 1050, 1069, 1074]],
        [100, [531, 714, 795, 958, 1091, 1111, 1116]],
      ],
      fuente: 'Royal Canin Colombia, tabla de ración diaria de Giant Puppy',
      url: 'https://www.royalcanin.com/co/dogs/products/retail-products/puppy---giant-3030',
      consultado: CONSULTADO,
      nota: 'Royal Canin indica pasar a Giant Junior hacia los 8-9 meses. La página dice proteína 34 % y grasa 14 % (el Excel decía 31 % y 16 %).',
    },
  },
  'royal-canin-giant-junior': {
    kcalKg: 3315,
    fuenteKcal: 'Royal Canin Argentina, ficha del producto (3315 kcal/kg). La página no publica tabla de ración.',
    urlKcal: 'https://www.royalcanin.com/ar/dogs/products/retail-products/giant-junior-3031',
  },
  'purina-pro-plan-large-breed-puppy': {
    kcalKg: 3934,
    fuenteKcal: 'Purina (EE. UU.), ficha de Pro Plan Development cachorro raza grande pollo y arroz (3934 kcal/kg). La tabla de ración solo está en la etiqueta.',
    urlKcal: 'https://www.purina.com/es/perros/comprar/pro-plan-development-cachorro-raza-grande-pollo-arroz-alimento-seco-para-perros',
  },
  'monge-natural-superpremium-maxi-adult-pollo': {
    kcalKg: 4000,
    fuenteKcal: 'Monge, ficha técnica oficial (4000 kcal/kg).',
    urlKcal: 'https://www.monge.it/wp-content/uploads/2016/04/Monge-Natural-Superpremium-Maxi-Adult-Ricco-di-Pollo-IT.pdf',
    tablaFabricante: {
      base: 'pesoActual',
      filas: [[32, [445]], [34, [483]], [38, [501]], [42, [540]], [50, [616]], [60, [706]], [70, [792]], [80, [876]]],
      fuente: 'Monge, ficha técnica oficial de Maxi Adult pollo',
      url: 'https://www.monge.it/wp-content/uploads/2016/04/Monge-Natural-Superpremium-Maxi-Adult-Ricco-di-Pollo-IT.pdf',
      consultado: CONSULTADO,
      nota: 'Columna “perro con jardín” (actividad media). Monge da menos para perros de apartamento y más para perros muy activos.',
    },
  },
  'monge-natural-superpremium-maxi-puppy': {
    kcalKg: 4150,
    fuenteKcal: 'Monge, ficha técnica oficial de Maxi Puppy & Junior pollo (4150 kcal/kg).',
    urlKcal: 'https://www.monge.it/wp-content/uploads/2016/04/monge_dog_dry_maxi_puppy_and_junior_rich_in_chicken_GB.pdf',
    tablaFabricante: {
      base: 'pesoAdulto',
      edadesMeses: [2, 4, 6, 8, 10, 12],
      filas: [
        [32, [253, 350, 470, 464, 449, 439]],
        [35, [251, 374, 497, 492, 481, 472]],
        [40, [280, 408, 551, 540, 531, 522]],
        [44, [310, 448, 600, 595, 585, 570]],
        [50, [348, 503, 674, 688, 657, 640]],
        [60, [402, 582, 780, 774, 761, 741]],
        [70, [456, 660, 885, 878, 865, 840]],
        [80, [509, 737, 988, 980, 963, 938]],
      ],
      fuente: 'Monge, ficha técnica oficial de Maxi Puppy & Junior pollo',
      url: 'https://www.monge.it/wp-content/uploads/2016/04/monge_dog_dry_maxi_puppy_and_junior_rich_in_chicken_GB.pdf',
      consultado: CONSULTADO,
      nota: 'Válida para la versión de pollo.',
    },
  },
  'hill-s-science-diet-adult-large-breed': {
    kcalKg: 3675,
    fuenteKcal: 'Hill’s Nueva Zelanda, ficha del producto (3675 kcal/kg).',
    urlKcal: 'https://hillspet.co.nz/dog-food/sd-canine-adult-large-breed-dry',
    tablaFabricante: {
      base: 'pesoActual',
      filas: [[23, [320]], [27, [365]], [36, [445]], [41, [495]], [45, [530]], [50, [570]], [54, [620]], [59, [645]], [64, [695]], [73, [760]]],
      fuente: 'Hill’s Nueva Zelanda, guía de alimentación de Adult Large Breed',
      url: 'https://hillspet.co.nz/dog-food/sd-canine-adult-large-breed-dry',
      consultado: CONSULTADO,
      nota: 'Para perros adultos con actividad normal.',
    },
  },
  'diamond-naturals-large-breed-adult-lamb-rice': {
    kcalKg: 3425,
    fuenteKcal: 'Diamond Pet Foods, ficha del producto (3425 kcal/kg).',
    urlKcal: 'https://www.diamondpet.com/?p=2045',
    tablaFabricante: {
      base: 'pesoActual',
      filas: [[27.2, [383]], [36.3, [485]], [45.4, [579]], [56.7, [681]], [68, [783]], [79.4, [869]]],
      fuente: 'Diamond Pet Foods, guía de alimentación de Large Breed Adult Lamb & Rice',
      url: 'https://www.diamondpet.com/?p=2045',
      consultado: CONSULTADO,
      nota: 'Convertido de tazas y libras (1 taza ≈ 102 g según sus 350 kcal por taza).',
    },
  },
};

// Convierte las filas compactas [peso, [gramos]] al formato guardado en Firestore.
export function tablaParaGuardar(t) {
  if (!t) return null;
  return { ...t, filas: t.filas.map(([pesoKg, gramos]) => ({ pesoKg, gramos })) };
}
