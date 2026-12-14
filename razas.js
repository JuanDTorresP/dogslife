// Razas adicionales de DOGS LIFE (las más comunes en Colombia) y "Criollo o mestizo" por tamaño.
//
// Peso y altura de adulto: estándares FCI y AKC (UKC para el Pitbull, que FCI y AKC no reconocen).
// Las curvas de cachorro NO vienen de un estándar oficial: se calculan con el porcentaje del peso
// y la altura adultos que suele tener un perro de ese tamaño a cada edad. Son una guía aproximada.
// Gran Danés y Yorkshire siguen en app.js con sus curvas propias.

// Fracción del peso adulto según la edad (meses), por tamaño.
const CURVA_PESO = {
  toy:     { 2: 0.30, 3: 0.45, 4: 0.58, 5: 0.70, 6: 0.80, 7: 0.87, 8: 0.92, 10: 0.98, 12: 1 },
  pequeno: { 2: 0.27, 3: 0.41, 4: 0.54, 5: 0.66, 6: 0.76, 7: 0.84, 8: 0.90, 10: 0.97, 12: 1 },
  mediano: { 2: 0.22, 3: 0.34, 4: 0.46, 5: 0.57, 6: 0.67, 7: 0.75, 8: 0.82, 9: 0.87, 10: 0.92, 12: 0.98, 15: 1 },
  grande:  { 2: 0.17, 3: 0.27, 4: 0.38, 5: 0.48, 6: 0.58, 7: 0.66, 8: 0.73, 9: 0.79, 10: 0.84, 12: 0.92, 15: 0.98, 18: 1 },
  gigante: { 2: 0.12, 3: 0.19, 4: 0.28, 5: 0.37, 6: 0.46, 7: 0.54, 8: 0.61, 9: 0.67, 10: 0.73, 12: 0.82, 15: 0.92, 18: 0.98, 24: 1 },
};
// Fracción de la altura adulta (a la cruz) según la edad: la altura se alcanza antes que el peso.
const CURVA_ALTURA = {
  toy:     { 2: 0.55, 3: 0.66, 4: 0.76, 5: 0.84, 6: 0.90, 7: 0.94, 8: 0.97, 10: 0.99, 12: 1 },
  pequeno: { 2: 0.52, 3: 0.63, 4: 0.73, 5: 0.82, 6: 0.88, 7: 0.93, 8: 0.96, 10: 0.99, 12: 1 },
  mediano: { 2: 0.45, 3: 0.57, 4: 0.68, 5: 0.77, 6: 0.84, 7: 0.89, 8: 0.93, 9: 0.96, 10: 0.98, 12: 0.99, 15: 1 },
  grande:  { 2: 0.42, 3: 0.55, 4: 0.66, 5: 0.75, 6: 0.82, 7: 0.87, 8: 0.91, 9: 0.94, 10: 0.96, 12: 0.98, 15: 0.99, 18: 1 },
  gigante: { 2: 0.40, 3: 0.52, 4: 0.63, 5: 0.72, 6: 0.79, 7: 0.84, 8: 0.88, 9: 0.91, 10: 0.93, 12: 0.96, 15: 0.98, 18: 0.99, 24: 1 },
};
const TAMANO_TXT = { toy: 'Toy', pequeno: 'Pequeño', mediano: 'Mediano', grande: 'Grande', gigante: 'Gigante' };
const ADULTO = { toy: [10, 12, 9], pequeno: [10, 12, 9], mediano: [12, 15, 8], grande: [15, 18, 7], gigante: [18, 24, 6] };

const r1 = v => Math.round(v * 10) / 10;
function curva(fr, [min, max]) {
  const claves = Object.keys(fr).map(Number);
  const ultimo = Math.max(...claves);
  // En cachorros el rango se abre un poco más (hasta 15 %), y se cierra al llegar a adulto.
  const abre = f => 0.15 * (1 - f);
  return Object.fromEntries(claves.map(m => [m, m === ultimo
    ? [min, max]
    : [r1(min * fr[m] * (1 - abre(fr[m]))), r1(max * fr[m] * (1 + abre(fr[m])))]]));
}

const CONSEJOS = {
  cachorro: {
    toy: ['3 o 4 comidas pequeñas al día para prevenir la hipoglucemia.', 'Cuidado con caídas desde sofás o brazos.', 'Acostúmbralo desde ya al cepillado de dientes.'],
    pequeno: ['3 o 4 comidas al día con alimento para cachorro de raza pequeña.', 'Socialización temprana con personas y otros perros.', 'Acostúmbralo desde ya al cepillado de dientes.'],
    mediano: ['3 comidas al día con alimento para cachorro.', 'Socialización y educación básica desde temprano.', 'Ejercicio en juego libre; evita caminatas muy largas mientras crece.'],
    grande: ['Alimento para cachorro de raza grande, sin suplementos de calcio salvo indicación veterinaria.', 'Crecer despacio es mejor que crecer rápido: vigila que no se pase del rango.', 'Evita saltos, escaleras y ejercicio de impacto mientras crece.'],
    gigante: ['Alimento para cachorro de raza gigante, sin suplementos de calcio salvo indicación veterinaria.', 'Crecer despacio es mejor que crecer rápido.', 'Ejercicio suave y en superficies blandas.'],
  },
  adulto: {
    toy: ['Cepillado dental frecuente.', 'Arnés en lugar de collar.', 'Controla el peso: pocos gramos de más pesan mucho en un perro pequeño.'],
    pequeno: ['Cepillado dental frecuente.', 'Controla las porciones y los premios para evitar el sobrepeso.'],
    mediano: ['Mantén la condición corporal entre 4 y 5 de 9.', 'Ejercicio diario según la energía de la raza.'],
    grande: ['Mantén la condición corporal entre 4 y 5 de 9: el sobrepeso castiga las articulaciones.', 'Reparte la comida en 2 tomas.'],
    gigante: ['Mantén la condición corporal entre 4 y 5 de 9.', 'Dos o tres comidas al día por el riesgo de torsión gástrica.'],
  },
  senior: {
    toy: ['Chequeos cada 6 meses, con atención a dientes y corazón.'],
    pequeno: ['Chequeos cada 6 meses, con atención a dientes, corazón y articulaciones.'],
    mediano: ['Chequeos cada 6 meses; atención a la movilidad y al peso.'],
    grande: ['Chequeos cada 6 meses; atención a la movilidad, el corazón y bultos nuevos.'],
    gigante: ['En razas gigantes la etapa senior llega pronto: chequeos cada 6 meses.'],
  },
};

function raza({ clase, peso, altura, adulto, etapas = {}, ...resto }) {
  const [adultoMeses, maduroMeses, seniorAnios] = adulto || ADULTO[clase];
  return {
    tamano: TAMANO_TXT[clase],
    adultoMeses, maduroMeses, seniorAnios,
    peso, altura,
    crecimiento: { macho: curva(CURVA_PESO[clase], peso.macho), hembra: curva(CURVA_PESO[clase], peso.hembra) },
    crecimientoAltura: { macho: curva(CURVA_ALTURA[clase], altura.macho), hembra: curva(CURVA_ALTURA[clase], altura.hembra) },
    etapas: {
      cachorro: [...(etapas.cachorro || []), ...CONSEJOS.cachorro[clase]],
      adulto: [...(etapas.adulto || []), ...CONSEJOS.adulto[clase]],
      senior: [...(etapas.senior || []), ...CONSEJOS.senior[clase]],
    },
    curvaGenerica: true,
    ...resto,
  };
}
const igual = r => ({ macho: r, hembra: r });

export const RAZAS_EXTRA = {
  labrador: raza({
    nombre: 'Labrador Retriever', clase: 'grande',
    alias: ['labrador', 'labrador retriever', 'lab retriever'],
    grupo: 'FCI grupo 8: perros cobradores',
    peso: { macho: [29, 36], hembra: [25, 32] }, altura: { macho: [56, 62], hembra: [54, 60] },
    vida: '11 a 13 años',
    caracter: 'Amable, sociable y muy fácil de entrenar. Le encanta la comida y el agua.',
    ejercicio: 'Alto. Paseos largos, juego de buscar y natación.',
    pelaje: 'Corto y doble, muda bastante. Cepillado 1 o 2 veces por semana.',
    riesgos: [
      ['Obesidad', 'Muy común en la raza: mide la comida y cuenta los premios.'],
      ['Displasia de cadera y codo', 'Un crecimiento controlado y un peso adecuado ayudan.'],
      ['Otitis', 'Revisa y seca las orejas, sobre todo después de nadar.'],
      ['Atrofia progresiva de retina', 'Pérdida de visión gradual; existe prueba genética.'],
    ],
  }),
  golden: raza({
    nombre: 'Golden Retriever', clase: 'grande',
    alias: ['golden', 'golden retriever', 'cobrador dorado'],
    grupo: 'FCI grupo 8: perros cobradores',
    peso: { macho: [29, 34], hembra: [25, 29] }, altura: { macho: [56, 61], hembra: [51, 56] },
    vida: '10 a 12 años',
    caracter: 'Cariñoso, paciente y muy familiar. Muy fácil de entrenar.',
    ejercicio: 'Alto. Paseos largos, juego y natación.',
    pelaje: 'Largo y doble, muda bastante. Cepillado 2 o 3 veces por semana.',
    riesgos: [
      ['Displasia de cadera y codo', 'Un crecimiento controlado y un peso adecuado ayudan.'],
      ['Cáncer (hemangiosarcoma, linfoma)', 'Más frecuente que en otras razas: consulta por bultos, cansancio o encías pálidas.'],
      ['Dermatitis y otitis', 'Revisa piel y orejas con frecuencia.'],
      ['Hipotiroidismo', 'Cansancio, aumento de peso o problemas de piel sin otra causa.'],
    ],
  }),
  pastorAleman: raza({
    nombre: 'Pastor Alemán', clase: 'grande',
    alias: ['pastor aleman', 'ovejero aleman', 'german shepherd', 'pastor alemán'],
    grupo: 'FCI grupo 1: perros de pastoreo',
    peso: { macho: [30, 40], hembra: [22, 32] }, altura: { macho: [60, 65], hembra: [55, 60] },
    vida: '9 a 13 años',
    caracter: 'Leal, inteligente y protector. Necesita trabajo mental y educación constante.',
    ejercicio: 'Alto. Paseos largos, entrenamiento y juego.',
    pelaje: 'Doble, muda mucho. Cepillado varias veces por semana.',
    riesgos: [
      ['Displasia de cadera y codo', 'Muy frecuente en la raza. Crecimiento controlado y peso adecuado.'],
      ['Mielopatía degenerativa', 'Debilidad progresiva de las patas traseras en perros mayores.'],
      ['Dilatación y torsión gástrica', 'Emergencia: abdomen hinchado y arcadas sin vomitar. Reparte la comida en 2 tomas.'],
      ['Insuficiencia pancreática exocrina', 'Diarrea y pérdida de peso aunque coma bien.'],
    ],
  }),
  bulldogFrances: raza({
    nombre: 'Bulldog Francés', clase: 'pequeno',
    alias: ['bulldog frances', 'bulldog francés', 'french bulldog', 'frenchie', 'bull frances'],
    grupo: 'FCI grupo 9: perros de compañía',
    peso: { macho: [9, 14], hembra: [8, 13] }, altura: { macho: [27, 35], hembra: [24, 32] },
    vida: '10 a 12 años',
    caracter: 'Alegre, juguetón y muy apegado a su familia.',
    ejercicio: 'Bajo a moderado. Paseos cortos en horas frescas.',
    pelaje: 'Corto. Limpia los pliegues de la cara varias veces por semana.',
    riesgos: [
      ['Síndrome braquicefálico', 'Ronquidos fuertes o ahogo. Evita el calor y el ejercicio intenso.'],
      ['Golpe de calor', 'Se recalienta con facilidad: agua, sombra y paseos en horas frescas.'],
      ['Problemas de columna', 'Hernias de disco y vértebras malformadas. Evita saltos.'],
      ['Dermatitis de pliegues y alergias', 'Mantén los pliegues limpios y secos.'],
    ],
  }),
  shihTzu: raza({
    nombre: 'Shih Tzu', clase: 'pequeno',
    alias: ['shih tzu', 'shitzu', 'shih-tzu', 'shi tzu'],
    grupo: 'FCI grupo 9: perros de compañía',
    peso: igual([4.5, 8]), altura: igual([20, 27]),
    notaAltura: 'La FCI fija un máximo de 27 cm.',
    vida: '10 a 16 años',
    caracter: 'Cariñoso, tranquilo y sociable. Ideal para apartamento.',
    ejercicio: 'Bajo. Paseos cortos y juego en casa.',
    pelaje: 'Largo y abundante. Cepillado diario o corte corto; limpia los ojos a diario.',
    riesgos: [
      ['Síndrome braquicefálico', 'Ronquidos o ahogo. Evita el calor y el ejercicio intenso.'],
      ['Problemas en los ojos', 'Úlceras de córnea y lagrimeo. Consulta si entrecierra un ojo.'],
      ['Enfermedad dental', 'Cepillado varias veces por semana.'],
      ['Luxación de rótula', 'Saltitos o cojera intermitente en una pata trasera.'],
    ],
  }),
  poodleToy: raza({
    nombre: 'Poodle (French Poodle) toy', clase: 'toy',
    alias: ['poodle toy', 'french poodle toy', 'caniche toy'],
    grupo: 'FCI grupo 9: perros de compañía',
    peso: igual([2, 4]), altura: igual([24, 28]),
    notaPeso: 'La FCI no fija peso para el caniche toy; es un valor habitual de referencia.',
    vida: '12 a 15 años',
    caracter: 'Muy inteligente, alegre y apegado. Aprende rápido.',
    ejercicio: 'Moderado. Paseos cortos y juegos de inteligencia.',
    pelaje: 'Rizado, casi no muda. Peluquería cada 4 a 6 semanas.',
    riesgos: [
      ['Luxación de rótula', 'Saltitos o cojera intermitente en una pata trasera.'],
      ['Enfermedad dental', 'Cepillado varias veces por semana.'],
      ['Atrofia progresiva de retina', 'Pérdida de visión gradual; existe prueba genética.'],
      ['Legg-Calvé-Perthes', 'Cojera trasera progresiva en cachorros.'],
    ],
  }),
  poodleMini: raza({
    nombre: 'Poodle (French Poodle) miniatura', clase: 'pequeno',
    alias: ['poodle miniatura', 'poodle mini', 'french poodle', 'poodle', 'caniche'],
    grupo: 'FCI grupo 9: perros de compañía',
    peso: igual([5, 8]), altura: igual([28, 35]),
    notaPeso: 'La FCI no fija peso para el caniche miniatura; es un valor habitual de referencia.',
    vida: '12 a 15 años',
    caracter: 'Muy inteligente, alegre y apegado. Aprende rápido.',
    ejercicio: 'Moderado. Paseos diarios y juegos de inteligencia.',
    pelaje: 'Rizado, casi no muda. Peluquería cada 4 a 6 semanas.',
    riesgos: [
      ['Luxación de rótula', 'Saltitos o cojera intermitente en una pata trasera.'],
      ['Enfermedad dental', 'Cepillado varias veces por semana.'],
      ['Atrofia progresiva de retina', 'Pérdida de visión gradual; existe prueba genética.'],
      ['Epilepsia', 'Convulsiones: consulta al veterinario si aparecen.'],
    ],
  }),
  poodleEstandar: raza({
    nombre: 'Poodle (French Poodle) estándar', clase: 'grande',
    alias: ['poodle estandar', 'poodle standard', 'caniche grande', 'poodle gigante'],
    grupo: 'FCI grupo 9: perros de compañía',
    peso: { macho: [27, 32], hembra: [18, 23] }, altura: igual([45, 60]),
    vida: '12 a 15 años',
    caracter: 'Inteligente, activo y elegante. Muy entrenable.',
    ejercicio: 'Alto. Paseos largos, natación y juegos de inteligencia.',
    pelaje: 'Rizado, casi no muda. Peluquería cada 4 a 6 semanas.',
    riesgos: [
      ['Dilatación y torsión gástrica', 'Emergencia: abdomen hinchado y arcadas sin vomitar.'],
      ['Enfermedad de Addison', 'Decaimiento, vómitos o debilidad que van y vienen.'],
      ['Displasia de cadera', 'Peso adecuado y ejercicio controlado mientras crece.'],
    ],
  }),
  schnauzerMini: raza({
    nombre: 'Schnauzer miniatura', clase: 'pequeno',
    alias: ['schnauzer', 'schnauzer miniatura', 'schnauzer mini', 'miniature schnauzer'],
    grupo: 'FCI grupo 2: pinscher y schnauzer',
    peso: igual([4.5, 8]), altura: igual([30, 35]),
    vida: '12 a 15 años',
    caracter: 'Alerta, valiente y familiar. Buen guardián, puede ser ladrador.',
    ejercicio: 'Moderado. Paseos diarios y juego.',
    pelaje: 'Duro, casi no muda. Peluquería o stripping cada 6 a 8 semanas.',
    riesgos: [
      ['Pancreatitis', 'Vómito y dolor abdominal después de comidas grasosas. Evita la comida de la mesa.'],
      ['Grasa alta en sangre (hiperlipidemia)', 'Pide un examen de sangre en los chequeos.'],
      ['Cálculos urinarios', 'Sangre en la orina u orinar con esfuerzo.'],
      ['Diabetes', 'Toma y orina mucho más de lo normal.'],
    ],
  }),
  beagle: raza({
    nombre: 'Beagle', clase: 'mediano',
    alias: ['beagle'],
    grupo: 'FCI grupo 6: sabuesos',
    peso: { macho: [10, 14], hembra: [9, 13] }, altura: igual([33, 40]),
    notaPeso: 'La FCI fija la altura (33 a 40 cm); el peso es la referencia habitual de AKC.',
    vida: '10 a 15 años',
    caracter: 'Alegre, curioso y sociable. Sigue su olfato: el llamado puede costarle.',
    ejercicio: 'Alto. Paseos largos con correa y juegos de olfato.',
    pelaje: 'Corto. Cepillado semanal; revisar orejas.',
    riesgos: [
      ['Obesidad', 'Come todo lo que encuentra: mide la comida.'],
      ['Otitis', 'Orejas largas: revísalas y límpialas con frecuencia.'],
      ['Epilepsia', 'Convulsiones: consulta al veterinario si aparecen.'],
      ['Hipotiroidismo', 'Cansancio, aumento de peso o problemas de piel sin otra causa.'],
    ],
  }),
  pug: raza({
    nombre: 'Pug (Carlino)', clase: 'pequeno',
    alias: ['pug', 'carlino', 'doguillo'],
    grupo: 'FCI grupo 9: perros de compañía',
    peso: igual([6.3, 8.1]), altura: igual([25, 33]),
    notaAltura: 'La FCI no fija altura; es un valor habitual de referencia.',
    vida: '13 a 15 años',
    caracter: 'Cariñoso, tranquilo y divertido. Muy apegado.',
    ejercicio: 'Bajo. Paseos cortos en horas frescas.',
    pelaje: 'Corto, muda bastante. Limpia los pliegues de la cara varias veces por semana.',
    riesgos: [
      ['Síndrome braquicefálico', 'Ronquidos fuertes o ahogo. Evita el calor y el ejercicio intenso.'],
      ['Golpe de calor', 'Se recalienta con facilidad: agua, sombra y paseos en horas frescas.'],
      ['Úlceras en los ojos', 'Ojos saltones y expuestos. Consulta si entrecierra un ojo.'],
      ['Obesidad', 'Empeora la respiración: controla las porciones.'],
    ],
  }),
  chihuahua: raza({
    nombre: 'Chihuahua', clase: 'toy',
    alias: ['chihuahua', 'chihuahueño'],
    grupo: 'FCI grupo 9: perros de compañía',
    peso: igual([1.5, 3]), altura: igual([15, 23]),
    notaPeso: 'La FCI pide entre 1,5 y 3 kg (ideal de 1,5 a 2,5 kg).',
    notaAltura: 'El estándar no fija altura; es un valor habitual de referencia.',
    vida: '12 a 20 años',
    caracter: 'Valiente, alerta y muy apegado a una persona.',
    ejercicio: 'Bajo. Paseos cortos y juego en casa.',
    pelaje: 'Corto o largo. Sensible al frío.',
    riesgos: [
      ['Hipoglucemia en cachorros', 'Debilidad o temblores: comidas frecuentes y consulta urgente si aparecen.'],
      ['Enfermedad dental', 'Muy frecuente: cepillado varias veces por semana.'],
      ['Luxación de rótula', 'Saltitos o cojera intermitente en una pata trasera.'],
      ['Colapso traqueal', 'Tos como “graznido de ganso”. Usa arnés en vez de collar.'],
    ],
  }),
  pinscherMini: raza({
    nombre: 'Pinscher miniatura', clase: 'pequeno',
    alias: ['pinscher', 'pinscher miniatura', 'mini pinscher', 'zwergpinscher'],
    grupo: 'FCI grupo 2: pinscher y schnauzer',
    peso: igual([4, 6]), altura: igual([25, 30]),
    vida: '12 a 16 años',
    caracter: 'Enérgico, curioso y valiente. Buen guardián.',
    ejercicio: 'Moderado a alto para su tamaño. Paseos y juego diario.',
    pelaje: 'Corto. Poco cuidado; sensible al frío.',
    riesgos: [
      ['Luxación de rótula', 'Saltitos o cojera intermitente en una pata trasera.'],
      ['Legg-Calvé-Perthes', 'Cojera trasera progresiva en cachorros.'],
      ['Enfermedad dental', 'Cepillado varias veces por semana.'],
    ],
  }),
  husky: raza({
    nombre: 'Husky Siberiano', clase: 'mediano',
    alias: ['husky', 'husky siberiano', 'siberian husky'],
    grupo: 'FCI grupo 5: spitz y tipo primitivo',
    peso: { macho: [20.5, 28], hembra: [15.5, 23] }, altura: { macho: [53.5, 60], hembra: [50.5, 56] },
    vida: '12 a 14 años',
    caracter: 'Amigable, independiente y muy activo. Puede escaparse.',
    ejercicio: 'Muy alto. Paseos largos o correr a diario, en horas frescas.',
    pelaje: 'Doble y denso, muda mucho. Cepillado varias veces por semana. No se rapa.',
    riesgos: [
      ['Golpe de calor', 'Pelaje pensado para el frío: sombra, agua y ejercicio en horas frescas.'],
      ['Problemas en los ojos', 'Cataratas y atrofia de retina. Revisión de ojos en los chequeos.'],
      ['Hipotiroidismo', 'Cansancio, aumento de peso o problemas de piel sin otra causa.'],
      ['Dermatosis por zinc', 'Costras alrededor de ojos y boca.'],
    ],
  }),
  borderCollie: raza({
    nombre: 'Border Collie', clase: 'mediano',
    alias: ['border collie', 'border'],
    grupo: 'FCI grupo 1: perros de pastoreo',
    peso: { macho: [14, 20], hembra: [12, 19] }, altura: { macho: [48, 56], hembra: [46, 53] },
    notaAltura: 'La FCI da como ideal 53 cm en machos y algo menos en hembras.',
    vida: '12 a 15 años',
    caracter: 'Muy inteligente, trabajador y sensible. Necesita tareas.',
    ejercicio: 'Muy alto. Ejercicio físico y mental todos los días.',
    pelaje: 'Medio o corto, doble. Cepillado 1 o 2 veces por semana.',
    riesgos: [
      ['Displasia de cadera', 'Peso adecuado y ejercicio controlado mientras crece.'],
      ['Anomalía del ojo del collie', 'Existe prueba genética; revisión de ojos en cachorro.'],
      ['Epilepsia', 'Convulsiones: consulta al veterinario si aparecen.'],
      ['Sensibilidad a algunos medicamentos (MDR1)', 'Avisa al veterinario que es Border Collie antes de desparasitar.'],
    ],
  }),
  rottweiler: raza({
    nombre: 'Rottweiler', clase: 'grande',
    alias: ['rottweiler', 'rotweiler', 'rottwailer'],
    grupo: 'FCI grupo 2: molosos',
    peso: { macho: [50, 60], hembra: [35, 48] }, altura: { macho: [61, 68], hembra: [56, 63] },
    notaPeso: 'La FCI da como referencia 50 kg en machos y 42 kg en hembras.',
    vida: '9 a 10 años',
    caracter: 'Seguro, protector y leal. Necesita educación firme y socialización temprana.',
    ejercicio: 'Moderado a alto. Paseos diarios y entrenamiento.',
    pelaje: 'Corto. Cepillado semanal.',
    riesgos: [
      ['Displasia de cadera y codo', 'Crecimiento controlado y peso adecuado.'],
      ['Osteosarcoma', 'Una cojera que no mejora en pocos días merece consulta.'],
      ['Estenosis subaórtica', 'Soplo en el corazón: pide auscultación en los chequeos.'],
      ['Dilatación y torsión gástrica', 'Emergencia: abdomen hinchado y arcadas sin vomitar.'],
    ],
  }),
  pitbull: raza({
    nombre: 'Pitbull (American Pit Bull Terrier)', clase: 'mediano',
    alias: ['pitbull', 'pit bull', 'american pit bull', 'american staffordshire', 'amstaff'],
    grupo: 'No reconocido por FCI ni AKC; datos del estándar UKC',
    peso: { macho: [16, 27], hembra: [14, 23] }, altura: { macho: [46, 53], hembra: [43, 50] },
    notaPeso: 'Pitbull no es raza FCI ni AKC. Los valores son del estándar UKC.',
    vida: '12 a 14 años',
    caracter: 'Cariñoso con su familia, enérgico y fuerte. Necesita socialización temprana.',
    ejercicio: 'Alto. Paseos largos, juego y entrenamiento.',
    pelaje: 'Corto. Cepillado semanal.',
    riesgos: [
      ['Alergias de piel', 'Picazón, enrojecimiento o caída de pelo.'],
      ['Displasia de cadera', 'Peso adecuado y ejercicio controlado mientras crece.'],
      ['Ruptura de ligamento cruzado', 'Cojera repentina de una pata trasera.'],
    ],
  }),
  cocker: raza({
    nombre: 'Cocker Spaniel', clase: 'mediano',
    alias: ['cocker', 'cocker spaniel', 'cocker ingles', 'cocker americano'],
    grupo: 'FCI grupo 8: perros levantadores de caza',
    peso: { macho: [12, 15], hembra: [11, 14] }, altura: { macho: [38, 41], hembra: [36, 39] },
    notaPeso: 'Valores del Cocker inglés (FCI). El Cocker americano es algo más pequeño (9 a 13 kg).',
    vida: '12 a 15 años',
    caracter: 'Alegre, cariñoso y activo.',
    ejercicio: 'Moderado a alto. Paseos diarios y juego.',
    pelaje: 'Sedoso, con flecos. Cepillado varias veces por semana y peluquería periódica.',
    riesgos: [
      ['Otitis', 'Muy frecuente por sus orejas largas: revísalas y límpialas cada semana.'],
      ['Problemas en los ojos', 'Cataratas, glaucoma y atrofia de retina.'],
      ['Anemia hemolítica inmunomediada', 'Encías pálidas, cansancio: consulta urgente.'],
    ],
  }),
  dachshund: raza({
    nombre: 'Dachshund (perro salchicha) estándar', clase: 'pequeno',
    alias: ['dachshund', 'salchicha', 'perro salchicha', 'teckel', 'dachshund estandar'],
    grupo: 'FCI grupo 4: teckels',
    peso: igual([7, 14]), altura: igual([20, 27]),
    notaPeso: 'Referencia de AKC para el tamaño estándar. La FCI mide el perímetro del tórax en vez del peso.',
    notaAltura: 'El estándar no fija altura; es un valor habitual de referencia.',
    vida: '12 a 16 años',
    caracter: 'Curioso, valiente y terco. Buen guardián.',
    ejercicio: 'Moderado. Paseos diarios, sin saltos.',
    pelaje: 'Corto, largo o duro según la variedad.',
    riesgos: [
      ['Hernia de disco', 'Muy frecuente. Evita saltos y escaleras; usa rampa. Dolor o patas débiles: consulta urgente.'],
      ['Obesidad', 'Empeora la espalda: controla las porciones.'],
      ['Enfermedad dental', 'Cepillado varias veces por semana.'],
    ],
  }),
  dachshundMini: raza({
    nombre: 'Dachshund (perro salchicha) miniatura', clase: 'toy',
    alias: ['salchicha mini', 'dachshund mini', 'dachshund miniatura', 'teckel enano', 'salchicha miniatura'],
    grupo: 'FCI grupo 4: teckels',
    peso: igual([3.5, 5]), altura: igual([13, 18]),
    notaPeso: 'Referencia de AKC: hasta 5 kg de adulto.',
    vida: '12 a 16 años',
    caracter: 'Curioso, valiente y terco.',
    ejercicio: 'Moderado. Paseos diarios, sin saltos.',
    pelaje: 'Corto, largo o duro según la variedad.',
    riesgos: [
      ['Hernia de disco', 'Muy frecuente. Evita saltos y escaleras; usa rampa. Dolor o patas débiles: consulta urgente.'],
      ['Obesidad', 'Empeora la espalda: controla las porciones.'],
      ['Enfermedad dental', 'Cepillado varias veces por semana.'],
    ],
  }),
  maltes: raza({
    nombre: 'Maltés', clase: 'toy',
    alias: ['maltes', 'maltés', 'bichon maltes', 'maltese'],
    grupo: 'FCI grupo 9: perros de compañía',
    peso: igual([3, 4]), altura: { macho: [21, 25], hembra: [20, 23] },
    vida: '12 a 15 años',
    caracter: 'Cariñoso, juguetón y muy apegado.',
    ejercicio: 'Bajo. Paseos cortos y juego en casa.',
    pelaje: 'Largo y blanco, sin subpelo. Cepillado diario; limpia las manchas de lágrimas.',
    riesgos: [
      ['Enfermedad dental', 'Muy frecuente: cepillado varias veces por semana.'],
      ['Luxación de rótula', 'Saltitos o cojera intermitente en una pata trasera.'],
      ['Colapso traqueal', 'Tos como “graznido de ganso”. Usa arnés en vez de collar.'],
      ['Shunt portosistémico', 'Crecimiento lento o comportamiento extraño después de comer.'],
    ],
  }),
  pomerania: raza({
    nombre: 'Pomerania', clase: 'toy',
    alias: ['pomerania', 'pomeranian', 'pomerano', 'spitz enano', 'lulu de pomerania', 'pomer'],
    grupo: 'FCI grupo 5: spitz',
    peso: igual([1.5, 3.5]), altura: igual([18, 24]),
    notaPeso: 'La FCI fija la altura (20 cm ± 2); el peso es la referencia habitual de AKC.',
    vida: '12 a 16 años',
    caracter: 'Vivaz, curioso y alerta. Puede ser ladrador.',
    ejercicio: 'Bajo a moderado. Paseos cortos y juego.',
    pelaje: 'Doble y esponjoso. Cepillado varias veces por semana. No se rapa.',
    riesgos: [
      ['Colapso traqueal', 'Tos como “graznido de ganso”. Usa arnés en vez de collar.'],
      ['Luxación de rótula', 'Saltitos o cojera intermitente en una pata trasera.'],
      ['Alopecia X', 'Pérdida de pelo sin picazón en el cuerpo.'],
      ['Enfermedad dental', 'Cepillado varias veces por semana.'],
    ],
  }),
  boxer: raza({
    nombre: 'Bóxer', clase: 'grande',
    alias: ['boxer', 'bóxer'],
    grupo: 'FCI grupo 2: molosos',
    peso: { macho: [30, 36], hembra: [25, 29] }, altura: { macho: [57, 63], hembra: [53, 59] },
    vida: '10 a 12 años',
    caracter: 'Juguetón, alegre y protector. Muy bueno con niños.',
    ejercicio: 'Alto. Paseos largos y juego, en horas frescas.',
    pelaje: 'Corto. Cepillado semanal.',
    riesgos: [
      ['Miocardiopatía arritmogénica', 'Desmayos o cansancio: pide controles del corazón.'],
      ['Cáncer (tumores de piel)', 'Revisa bultos nuevos y consúltalos.'],
      ['Golpe de calor', 'Hocico corto: sombra, agua y ejercicio en horas frescas.'],
      ['Dilatación y torsión gástrica', 'Emergencia: abdomen hinchado y arcadas sin vomitar.'],
    ],
  }),
};

// Criollo o mestizo: rangos amplios por tamaño (no hay estándar).
const NOTA_CRIOLLO = 'No hay estándar para un criollo o mestizo: el rango es amplio a propósito. Lo más útil es seguir su propia curva y la condición corporal con el veterinario.';
const criollo = (clase, nombre, peso, altura) => raza({
  nombre, clase, alias: [],
  grupo: 'Sin raza definida',
  peso: igual(peso), altura: igual(altura),
  notaPeso: NOTA_CRIOLLO,
  vida: clase === 'gigante' ? '8 a 11 años' : clase === 'grande' ? '10 a 13 años' : '12 a 16 años',
  caracter: 'Cada perro es distinto. Muchos criollos son muy adaptables y resistentes.',
  ejercicio: 'Según su energía: como mínimo, paseos diarios.',
  pelaje: 'Según el tipo de pelo: cepillado semanal o más si es largo.',
  riesgos: [
    ['Sobrepeso', 'Es lo más común: mide la comida y revisa que se le sientan las costillas.'],
    ['Enfermedad dental', 'Cepillado varias veces por semana.'],
    ['Parásitos', 'Mantén al día la desparasitación interna y externa.'],
  ],
});
export const CRIOLLOS = {
  criolloPequeno: criollo('pequeno', 'Criollo o mestizo pequeño (hasta 10 kg)', [4, 10], [20, 38]),
  criolloMediano: criollo('mediano', 'Criollo o mestizo mediano (10 a 25 kg)', [10, 25], [38, 55]),
  criolloGrande: criollo('grande', 'Criollo o mestizo grande (25 a 45 kg)', [25, 45], [55, 70]),
  criolloGigante: criollo('gigante', 'Criollo o mestizo gigante (más de 45 kg)', [45, 80], [70, 85]),
};
// Si la ficha dice "criollo" o "mestizo", se usa el tamaño elegido en la ficha.
export const ALIAS_CRIOLLO = ['criollo', 'criolla', 'mestizo', 'mestiza', 'sin raza', 'cruce', 'chandoso', 'zaguate'];
export const CRIOLLO_POR_TAMANO = { pequeno: 'criolloPequeno', mediano: 'criolloMediano', grande: 'criolloGrande', gigante: 'criolloGigante' };
