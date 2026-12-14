// Razas de gato de DOGS LIFE (las más comunes en Colombia) y "Criollo o mestizo".
//
// Peso de adulto: fichas de raza de Purina (purina.com/cats/cat-breeds), leídas el 14/12/2026.
// Purina publica el peso en libras; aquí se convierte a kilos (1 lb = 0,4536 kg) con un decimal.
// Las asociaciones de criadores (CFA, TICA, FIFe) describen la forma de cada raza pero no fijan un peso,
// por eso se usa la ficha del fabricante. Los gatos no tienen un estándar de altura: solo se sigue el peso.
// Para gatitos no hay una curva de crecimiento oficial por raza: el peso se compara desde que es adulto.
// Etapas de vida: guía felina AAHA/AAFP 2021 (gatito hasta 1 año, adulto joven de 1 a 6 años,
// adulto maduro de 7 a 10 y senior desde los 10).

const CONSULTADO = '2026-12-14';
const kgDeLb = lb => Math.round(lb * 0.4536 * 10) / 10;
const rango = ([a, b]) => [kgDeLb(a), kgDeLb(b)];

const CONSEJOS = {
  cachorro: [
    'Alimento para gatito hasta el año de edad, repartido en 3 o 4 comidas al día.',
    'Vacunas: la serie de gatito (panleucopenia, rinotraqueítis y calicivirus) se repite cada 3 o 4 semanas hasta las 16 semanas, según el veterinario.',
    'Acostúmbralo desde ya al guacal, al cepillado y a que le revisen la boca.',
  ],
  adulto: [
    'Controla el peso: se le deben sentir las costillas sin hacer presión.',
    'Juego diario y rascadores para mantenerlo activo, sobre todo si vive en apartamento.',
    'Agua fresca siempre disponible; muchos gatos toman más de una fuente.',
  ],
  senior: [
    'Chequeos cada 6 meses, con examen de sangre y orina para riñón y tiroides.',
    'Vigila cambios en el apetito, la sed, el peso o el uso de la arena.',
  ],
};

function gato({ peso, adultoMeses = 12, fuente, etapas = {}, ...resto }) {
  const kg = peso && { macho: rango(peso.macho), hembra: rango(peso.hembra) };
  return {
    especie: 'gato',
    tamano: '',
    adultoMeses, maduroMeses: resto.maduroMeses || adultoMeses, seniorAnios: 10,
    peso: kg || null,
    pesoLb: peso || null,
    altura: null,
    // Solo el punto de adulto: antes de esa edad no se compara con un rango.
    crecimiento: kg ? { macho: { [adultoMeses]: kg.macho }, hembra: { [adultoMeses]: kg.hembra } } : null,
    crecimientoAltura: null,
    etapas: {
      cachorro: [...(etapas.cachorro || []), ...CONSEJOS.cachorro],
      adulto: [...(etapas.adulto || []), ...CONSEJOS.adulto],
      senior: [...(etapas.senior || []), ...CONSEJOS.senior],
    },
    fuentePeso: fuente ? { txt: 'Purina, ficha de la raza (peso en libras convertido a kilos)', url: fuente, consultado: CONSULTADO } : null,
    ...resto,
  };
}
const igual = r => ({ macho: r, hembra: r });
const purina = slug => `https://www.purina.com/cats/cat-breeds/${slug}`;

export const RAZAS_GATO = {
  persa: gato({
    nombre: 'Persa', alias: ['persa', 'persian'],
    grupo: 'Gato de pelo largo',
    peso: { macho: [9, 14], hembra: [7, 11] }, fuente: purina('persian'),
    vida: '15 a 20 años',
    caracter: 'Tranquilo, dulce y casero. Prefiere ambientes calmados.',
    ejercicio: 'Bajo. Juego suave en casa.',
    pelaje: 'Largo y denso. Cepillado diario y limpieza de los ojos.',
    riesgos: [
      ['Enfermedad renal poliquística (PKD)', 'Hereditaria en la raza: existe prueba genética. Controles de riñón desde adulto.'],
      ['Síndrome braquicefálico', 'Cara chata: dificultad para respirar con calor o esfuerzo.'],
      ['Lagrimeo y problemas de ojos', 'Limpia el lagrimal a diario; consulta si hay secreción o enrojecimiento.'],
      ['Bolas de pelo y nudos', 'El cepillado diario evita nudos y reduce las bolas de pelo.'],
    ],
  }),
  siames: gato({
    nombre: 'Siamés', alias: ['siames', 'siamés', 'siamese'],
    grupo: 'Gato de pelo corto, colorpoint',
    peso: { macho: [11, 15], hembra: [8, 12] }, fuente: purina('siamese'),
    vida: '11 a 15 años',
    caracter: 'Muy sociable, conversador y apegado a su familia.',
    ejercicio: 'Alto. Necesita juego y compañía todos los días.',
    pelaje: 'Corto y fino. Cepillado semanal.',
    riesgos: [
      ['Enfermedad dental', 'Cepillado y revisiones de boca frecuentes.'],
      ['Atrofia progresiva de retina', 'Pérdida de visión gradual; existe prueba genética.'],
      ['Asma felina', 'Tos o respiración con la boca abierta: consulta pronto.'],
    ],
  }),
  angora: gato({
    nombre: 'Angora turco', alias: ['angora', 'angora turco', 'turkish angora'],
    grupo: 'Gato de pelo semilargo',
    peso: { macho: [7, 10], hembra: [5, 8] }, fuente: purina('turkish-angora'),
    vida: '12 a 18 años',
    caracter: 'Activo, curioso e inteligente. Le gusta estar en lo alto.',
    ejercicio: 'Alto. Juego, rascadores altos y repisas.',
    pelaje: 'Semilargo y sedoso, sin subpelo. Cepillado semanal.',
    riesgos: [
      ['Sordera', 'Más frecuente en gatos blancos de ojos azules: pide revisar la audición.'],
      ['Miocardiopatía hipertrófica', 'Enfermedad del corazón: pide auscultación en cada control.'],
    ],
  }),
  maineCoon: gato({
    nombre: 'Maine Coon', alias: ['maine coon', 'mainecoon', 'maine'],
    grupo: 'Gato de pelo semilargo, raza grande',
    peso: { macho: [12, 15], hembra: [9, 12] }, fuente: purina('maine-coon'),
    // Royal Canin indica alimento de gatito para Maine Coon hasta los 15 meses.
    adultoMeses: 15,
    vida: '10 a 13 años',
    caracter: 'Gigante gentil: sociable, juguetón y tranquilo.',
    ejercicio: 'Moderado. Juego diario y rascadores grandes y firmes.',
    pelaje: 'Semilargo y abundante. Cepillado 2 o 3 veces por semana.',
    riesgos: [
      ['Miocardiopatía hipertrófica', 'Frecuente en la raza; existe prueba genética. Pide controles del corazón.'],
      ['Displasia de cadera', 'Mantén un peso adecuado; consulta si cojea o le cuesta saltar.'],
      ['Atrofia muscular espinal', 'Hereditaria; existe prueba genética.'],
    ],
    notaPeso: 'Es una raza de crecimiento lento: puede seguir ganando peso hasta los 3 o 4 años.',
  }),
  bengali: gato({
    nombre: 'Bengalí', alias: ['bengali', 'bengalí', 'bengal', 'bengala'],
    grupo: 'Gato de pelo corto, aspecto salvaje',
    peso: { macho: [10, 18], hembra: [6, 12] }, fuente: purina('bengal'),
    vida: '12 a 16 años',
    caracter: 'Muy activo, curioso e inteligente. Necesita estímulo constante.',
    ejercicio: 'Muy alto. Juego diario, circuitos y juguetes de caza.',
    pelaje: 'Corto y sedoso. Cepillado semanal.',
    riesgos: [
      ['Atrofia progresiva de retina (PRA-b)', 'Hereditaria; existe prueba genética.'],
      ['Miocardiopatía hipertrófica', 'Pide auscultación del corazón en los controles.'],
      ['Deficiencia de piruvato quinasa', 'Anemia hereditaria; existe prueba genética.'],
    ],
  }),
  ragdoll: gato({
    nombre: 'Ragdoll', alias: ['ragdoll', 'rag doll'],
    grupo: 'Gato de pelo semilargo, colorpoint',
    peso: igual([10, 15]), fuente: purina('ragdoll'),
    notaPeso: 'Purina da un solo rango para machos y hembras.',
    vida: '12 a 17 años',
    caracter: 'Muy dócil y cariñoso; se relaja cuando lo cargan.',
    ejercicio: 'Bajo a moderado. Juego suave diario.',
    pelaje: 'Semilargo y sedoso. Cepillado 2 veces por semana.',
    riesgos: [
      ['Miocardiopatía hipertrófica', 'Frecuente en la raza; existe prueba genética.'],
      ['Sobrepeso', 'Es tranquilo: mide la comida.'],
    ],
  }),
  britishShorthair: gato({
    nombre: 'British Shorthair (británico de pelo corto)', alias: ['british shorthair', 'british', 'britanico', 'británico', 'azul británico'],
    grupo: 'Gato de pelo corto',
    peso: { macho: [12, 18], hembra: [9, 15] }, fuente: purina('british-shorthair'),
    maduroMeses: 36,
    notaPeso: 'Purina indica que tarda al menos 3 años en terminar de desarrollarse.',
    vida: '12 a 17 años',
    caracter: 'Tranquilo, independiente y afectuoso sin ser demandante.',
    ejercicio: 'Bajo a moderado.',
    pelaje: 'Corto y muy denso. Cepillado semanal.',
    riesgos: [
      ['Sobrepeso', 'Tendencia a engordar: controla porciones y premios.'],
      ['Miocardiopatía hipertrófica', 'Pide auscultación del corazón en los controles.'],
      ['Enfermedad renal poliquística (PKD)', 'Existe prueba genética.'],
    ],
  }),
  azulRuso: gato({
    nombre: 'Azul ruso', alias: ['azul ruso', 'russian blue', 'ruso azul'],
    grupo: 'Gato de pelo corto',
    peso: igual([8, 15]), fuente: purina('russian-blue'),
    notaPeso: 'Purina da un solo rango para machos y hembras.',
    vida: '10 a 15 años',
    caracter: 'Reservado con extraños y muy apegado a su familia.',
    ejercicio: 'Moderado.',
    pelaje: 'Corto, doble y denso. Cepillado semanal.',
    riesgos: [
      ['Sobrepeso', 'Suele tener buen apetito: mide la comida.'],
      ['Problemas urinarios', 'Agua siempre disponible; consulta si va mucho a la arena o hace poco.'],
    ],
  }),
  exotico: gato({
    nombre: 'Exótico de pelo corto', alias: ['exotico', 'exótico', 'exotic', 'exotic shorthair'],
    grupo: 'Gato de pelo corto (tipo persa)',
    peso: { macho: [7, 14], hembra: [6, 10] }, fuente: purina('exotic-shorthair'),
    vida: '15 años o más',
    caracter: 'Tranquilo y cariñoso, algo más juguetón que el persa.',
    ejercicio: 'Bajo.',
    pelaje: 'Corto y denso. Cepillado semanal y limpieza de ojos.',
    riesgos: [
      ['Enfermedad renal poliquística (PKD)', 'Existe prueba genética.'],
      ['Síndrome braquicefálico', 'Cara chata: cuidado con el calor y el esfuerzo.'],
      ['Lagrimeo', 'Limpia el lagrimal a diario.'],
    ],
  }),
  esfinge: gato({
    nombre: 'Esfinge (Sphynx)', alias: ['esfinge', 'sphynx', 'sphinx', 'gato sin pelo'],
    grupo: 'Gato sin pelo',
    peso: { macho: [8, 12], hembra: [6, 9] }, fuente: purina('sphynx'),
    vida: '8 a 15 años',
    caracter: 'Muy sociable, activo y buscador de calor y compañía.',
    ejercicio: 'Moderado a alto.',
    pelaje: 'Sin pelo: baño frecuente, protección del frío y del sol.',
    riesgos: [
      ['Miocardiopatía hipertrófica', 'Frecuente en la raza: pide controles del corazón.'],
      ['Piel grasa y quemaduras de sol', 'Baños periódicos y evitar el sol directo.'],
      ['Frío', 'Pierde calor fácilmente: abrigo y camas tibias.'],
    ],
  }),
};

// Criollo o mestizo: no hay estándar, así que no se compara con un rango.
const NOTA_CRIOLLO = 'No hay un estándar de peso para un gato criollo o mestizo. Lo útil es seguir su propia curva y su condición corporal con el veterinario (se le deben sentir las costillas sin hacer presión).';
const criollo = (nombre, pelaje) => gato({
  nombre, alias: [], grupo: 'Sin raza definida',
  peso: null, notaPeso: NOTA_CRIOLLO,
  vida: '12 a 18 años',
  caracter: 'Cada gato es distinto. Los criollos suelen ser muy adaptables y resistentes.',
  ejercicio: 'Juego diario, rascadores y lugares altos.',
  pelaje,
  riesgos: [
    ['Sobrepeso', 'Es lo más común en gatos de casa: mide la comida.'],
    ['Enfermedad dental', 'Revisa la boca en cada control.'],
    ['Problemas urinarios', 'Agua siempre disponible; consulta si va mucho a la arena o hace poco.'],
    ['Parásitos', 'Mantén al día la desparasitación interna y externa.'],
  ],
});
export const CRIOLLOS_GATO = {
  criolloGatoCorto: criollo('Criollo o mestizo de pelo corto', 'Corto: cepillado semanal.'),
  criolloGatoLargo: criollo('Criollo o mestizo de pelo largo', 'Largo: cepillado varias veces por semana para evitar nudos.'),
};
// Si la ficha dice "criollo" o "mestizo", se usa el de pelo largo solo si lo dice.
export const criolloGatoDe = texto => /largo|angora/.test(texto) ? 'criolloGatoLargo' : 'criolloGatoCorto';

// Vacunas de gato que se sugieren al escribir (guías WSAVA y AAHA/AAFP; la rabia es obligatoria en Colombia).
export const VACUNAS_GATO = ['Triple felina (panleucopenia, rinotraqueítis y calicivirus)', 'Rabia', 'Leucemia felina (FeLV)'];
