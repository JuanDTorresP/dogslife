// Datos iniciales para la etapa A. Se cargan una sola vez al preparar el hogar.
// Catálogo: tomado del Excel "Planificador de Alimentación Gran Danés" de Juan.
// Solo incluye concentrados para raza gigante; los de raza pequeña se agregan desde la app.
// Los precios del Excel no se cargan aquí: llegan en la etapa B con fecha y tienda.
export const CATALOGO_INICIAL = [
 {
  "id": "eukanuba-adult-large-breed",
  "nombre": "Eukanuba Adult Large Breed",
  "marca": "Eukanuba",
  "referencia": "Adult Large Breed",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Mantenimiento / Levante Controlado",
  "proteina": 23.0,
  "grasa": 13.0,
  "presentaciones": [
   15
  ],
  "enfoque": "Desarrollo controlado para razas gigantes, cuidado articular DentaDefense",
  "gramosDiaPorEdadMeses": {
   "2-3": 450,
   "4-5": 615,
   "6-8": 760,
   "9-12": 900,
   "13-18": 1000
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "hill-s-science-diet-adult-large-breed",
  "nombre": "Hill's Science Diet Adult Large Breed",
  "marca": "Hill's",
  "referencia": "Science Diet Adult Large Breed",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Mantenimiento / Levante Controlado",
  "proteina": 23.8,
  "grasa": 15.0,
  "presentaciones": [
   15
  ],
  "enfoque": "Proteína controlada, antioxidantes clínicos, glucosamina y condroitina",
  "gramosDiaPorEdadMeses": {
   "2-3": 420,
   "4-5": 575,
   "6-8": 715,
   "9-12": 850,
   "13-18": 950
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "diamond-naturals-large-breed-adult-lamb-rice",
  "nombre": "Diamond Naturals Large Breed Adult Lamb & Rice",
  "marca": "Diamond Naturals",
  "referencia": "Large Breed Adult Lamb & Rice",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Mantenimiento / Levante Controlado",
  "proteina": 23.0,
  "grasa": 13.0,
  "presentaciones": [
   18.1
  ],
  "enfoque": "Proteína de cordero/pollo, superalimentos y probióticos vivos K9 Strain",
  "gramosDiaPorEdadMeses": {
   "2-3": 435,
   "4-5": 595,
   "6-8": 735,
   "9-12": 870,
   "13-18": 970
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "diamond-naturals-skin-coat-salmon",
  "nombre": "Diamond Naturals Skin & Coat Salmón",
  "marca": "Diamond Naturals",
  "referencia": "Skin & Coat Salmón",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Mantenimiento / All Life Stages",
  "proteina": 25.0,
  "grasa": 14.0,
  "presentaciones": [
   13.6
  ],
  "enfoque": "Fórmula hipoalergénica con salmón real, ácidos grasos Omega 3/6 para piel sensible",
  "gramosDiaPorEdadMeses": {
   "2-3": 415,
   "4-5": 570,
   "6-8": 705,
   "9-12": 835,
   "13-18": 930
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "monge-natural-superpremium-maxi-adult-salmon",
  "nombre": "Monge Natural Superpremium Maxi Adult Salmón",
  "marca": "Monge",
  "referencia": "Natural Superpremium Maxi Adult Salmón",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Mantenimiento / Adulto Maxi",
  "proteina": 24.0,
  "grasa": 12.0,
  "presentaciones": [
   12
  ],
  "enfoque": "Fórmula Monoproteica italiana de salmón y arroz, bajo en grasa y proteína ideal (24%)",
  "gramosDiaPorEdadMeses": {
   "2-3": 430,
   "4-5": 590,
   "6-8": 730,
   "9-12": 860,
   "13-18": 960
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "monge-natural-superpremium-maxi-adult-pollo",
  "nombre": "Monge Natural Superpremium Maxi Adult Pollo",
  "marca": "Monge",
  "referencia": "Natural Superpremium Maxi Adult Pollo",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Mantenimiento / Adulto Maxi",
  "proteina": 24.0,
  "grasa": 12.0,
  "presentaciones": [
   12
  ],
  "enfoque": "Súper premium italiano con xilooligosacáridos (XOS) para salud intestinal y proteína moderada",
  "gramosDiaPorEdadMeses": {
   "2-3": 430,
   "4-5": 590,
   "6-8": 730,
   "9-12": 860,
   "13-18": 960
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "taste-of-the-wild-sierra-mountain-cordero",
  "nombre": "Taste of the Wild Sierra Mountain (Cordero)",
  "marca": "Taste of the Wild",
  "referencia": "Sierra Mountain (Cordero)",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Mantenimiento / All Life Stages",
  "proteina": 25.0,
  "grasa": 15.0,
  "presentaciones": [
   12.2
  ],
  "enfoque": "Libre de granos, digestible, excelente balance proteico dentro del límite",
  "gramosDiaPorEdadMeses": {
   "2-3": 410,
   "4-5": 560,
   "6-8": 690,
   "9-12": 820,
   "13-18": 910
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "taste-of-the-wild-pacific-stream-salmon",
  "nombre": "Taste of the Wild Pacific Stream Salmón",
  "marca": "Taste of the Wild",
  "referencia": "Pacific Stream Salmón",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Mantenimiento / All Life Stages",
  "proteina": 25.0,
  "grasa": 15.0,
  "presentaciones": [
   12.2
  ],
  "enfoque": "Libre de granos con salmón ahumado, alto en ácidos grasos para piel y pelaje pelaje",
  "gramosDiaPorEdadMeses": {
   "2-3": 410,
   "4-5": 560,
   "6-8": 690,
   "9-12": 820,
   "13-18": 910
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "nutra-nuggets-lamb-rice-adult",
  "nombre": "Nutra Nuggets Lamb & Rice Adult",
  "marca": "Nutra Nuggets",
  "referencia": "Lamb & Rice Adult",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Mantenimiento / Adulto Moderado",
  "proteina": 25.0,
  "grasa": 15.0,
  "presentaciones": [
   15
  ],
  "enfoque": "Fórmula económica moderada en proteína con harina de cordero",
  "gramosDiaPorEdadMeses": {
   "2-3": 440,
   "4-5": 600,
   "6-8": 740,
   "9-12": 880,
   "13-18": 980
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "agility-gold-gran-adulto-razas-grandes",
  "nombre": "Agility Gold Gran Adulto Razas Grandes",
  "marca": "Agility Gold",
  "referencia": "Gran Adulto Razas Grandes",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Mantenimiento / Adulto",
  "proteina": 24.0,
  "grasa": 12.0,
  "presentaciones": [
   15
  ],
  "enfoque": "Fórmula súper premium nacional con proteína moderada y salud digestiva",
  "gramosDiaPorEdadMeses": {
   "2-3": 460,
   "4-5": 630,
   "6-8": 780,
   "9-12": 920,
   "13-18": 1020
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "monge-natural-superpremium-maxi-puppy",
  "nombre": "Monge Natural Superpremium Maxi Puppy",
  "marca": "Monge",
  "referencia": "Natural Superpremium Maxi Puppy",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Levante / Cachorro Maxi",
  "proteina": 28.0,
  "grasa": 16.0,
  "presentaciones": [
   12
  ],
  "enfoque": "Crecimiento rápido estándar europeo (Excede restricción proteica)",
  "gramosDiaPorEdadMeses": {
   "2-3": 380,
   "4-5": 520,
   "6-8": 650,
   "9-12": 780,
   "13-18": 880
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "taste-of-the-wild-pacific-stream-puppy-salmon",
  "nombre": "Taste of the Wild Pacific Stream Puppy Salmón",
  "marca": "Taste of the Wild",
  "referencia": "Pacific Stream Puppy Salmón",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Levante / Cachorro Salmón",
  "proteina": 27.0,
  "grasa": 15.0,
  "presentaciones": [
   12.2
  ],
  "enfoque": "Fórmula sin granos de salmón para cachorros; excede el límite proteico en 2%",
  "gramosDiaPorEdadMeses": {
   "2-3": 390,
   "4-5": 530,
   "6-8": 660,
   "9-12": 790,
   "13-18": 890
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "nutra-nuggets-puppy",
  "nombre": "Nutra Nuggets Puppy",
  "marca": "Nutra Nuggets",
  "referencia": "Puppy",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Levante / Cachorro Estándar",
  "proteina": 31.0,
  "grasa": 20.0,
  "presentaciones": [
   15
  ],
  "enfoque": "Alta energía/proteína (Excede restricción para razas gigantes)",
  "gramosDiaPorEdadMeses": {
   "2-3": 350,
   "4-5": 480,
   "6-8": 600,
   "9-12": 720,
   "13-18": 810
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "royal-canin-giant-puppy",
  "nombre": "Royal Canin Giant Puppy",
  "marca": "Royal Canin",
  "referencia": "Giant Puppy",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Levante / Cachorro Gigante (2-8 meses)",
  "proteina": 31.0,
  "grasa": 16.0,
  "presentaciones": [
   15
  ],
  "enfoque": "Fórmula especializada de alta proteína para fase de crecimiento intenso",
  "gramosDiaPorEdadMeses": {
   "2-3": 360,
   "4-5": 490,
   "6-8": 610,
   "9-12": 730,
   "13-18": 820
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "royal-canin-giant-junior",
  "nombre": "Royal Canin Giant Junior",
  "marca": "Royal Canin",
  "referencia": "Giant Junior",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Levante / Joven Gigante (8-18 meses)",
  "proteina": 28.0,
  "grasa": 20.0,
  "presentaciones": [
   15
  ],
  "enfoque": "Segunda fase de crecimiento gigante con soporte óseo y articular",
  "gramosDiaPorEdadMeses": {
   "2-3": 370,
   "4-5": 500,
   "6-8": 620,
   "9-12": 740,
   "13-18": 830
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 },
 {
  "id": "purina-pro-plan-large-breed-puppy",
  "nombre": "Purina Pro Plan Large Breed Puppy",
  "marca": "Purina Pro Plan",
  "referencia": "Large Breed Puppy",
  "especie": "perro",
  "tamanos": [
   "gigante"
  ],
  "etapa": "Levante / Cachorro Raza Grande",
  "proteina": 28.0,
  "grasa": 13.0,
  "presentaciones": [
   15
  ],
  "enfoque": "Fórmula OptiStart con calostro maternal y alto nivel proteico",
  "gramosDiaPorEdadMeses": {
   "2-3": 375,
   "4-5": 510,
   "6-8": 630,
   "9-12": 750,
   "13-18": 840
  },
  "fuente": "Excel Planificador de Alimentación de Juan (09/12/2026). Gramos por confirmar con la etiqueta."
 }
]
;

// Tiendas que Juan quiere comparar (09/12/2026). Sitio web y ciudades se completan desde la app.
const t = (id, nombre) => ({ id, nombre, sitio: '', tipo: '', ciudades: [] });
export const TIENDAS_INICIALES = [
  t('animals', 'Animals'), t('ceba', 'Ceba'), t('agrocampo', 'Agrocampo'), t('mercado-libre', 'Mercado Libre'),
  t('movet', 'Movet'), t('puppis', 'Puppis'), t('laika', 'Laika'), t('dido', 'DIDO'),
  t('rappi', 'Rappi'), t('petizoos', 'Petizoos (Homecenter)'),
];
