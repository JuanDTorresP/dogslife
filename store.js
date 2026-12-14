// Capa de datos de DOGS LIFE (etapa A: varios hogares).
//
// Estructura en Firestore:
//   usuarios/{correo}                                → a qué hogar pertenece cada persona
//   hogares/{hogar}                                  → nombre del hogar
//   hogares/{hogar}/miembros/{correo}                → quién pertenece al hogar
//   hogares/{hogar}/mascotas/{mascota}               → ficha de cada mascota
//   hogares/{hogar}/mascotas/{mascota}/registros/{id}→ vacunas, desparasitaciones, mediciones y visitas
//   invitaciones/{correo}                            → invitaciones: crear hogar propio o unirse a uno
//   cupos/{correo}                                   → cuántas invitaciones ha hecho cada persona (máx. 5)
//   catalogo/{concentrado}                           → concentrados (común a todos los hogares)
//   tiendas/{tienda}                                 → tiendas (común a todos los hogares)
//
// La estructura anterior (perros/klaus, perros/limon) solo se LEE para copiarla.
// Esta versión nunca escribe ni borra nada en perros/.

import { firebaseConfig, correosPermitidos } from './firebase-config.js?v=19';

const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
export const PERROS_ANTERIORES = ['klaus', 'limon'];

/** Administradores de la app (minúsculas). Debe coincidir con firestore.rules. */
export const administradores = () =>
  [...new Set((Array.isArray(correosPermitidos) ? correosPermitidos : [])
    .map(c => String(c ?? '').trim().toLowerCase()).filter(c => c.includes('@')))];

/** Datos básicos de la sesión. El acceso real lo decide Firestore (usuarios/{correo}). */
export function evaluarSesion(u) {
  if (!u) return null;
  const email = String(u.email || '').trim().toLowerCase();
  const conGoogle = (u.providerData || []).some(p => p?.providerId === 'google.com');
  let motivo = null;
  if (!email) motivo = 'sin-correo';
  else if (!conGoogle) motivo = 'proveedor';
  else if (u.emailVerified !== true) motivo = 'no-verificado';
  return { nombre: u.displayName || email, email, uid: u.uid, valida: motivo === null, motivo,
    adminApp: administradores().includes(email) };
}

function ordenar(lista) {
  return [...lista].sort((a, b) =>
    (b.fecha || '').localeCompare(a.fecha || '') || (toMs(b.creado) - toMs(a.creado)));
}
function toMs(v) {
  if (!v) return 0;
  if (typeof v === 'number') return v;
  if (typeof v.toMillis === 'function') return v.toMillis();
  return 0;
}

export async function crearStore() {
  const [appMod, authMod, fs] = await Promise.all([
    import(FB + 'firebase-app.js'),
    import(FB + 'firebase-auth.js'),
    import(FB + 'firebase-firestore.js'),
  ]);
  const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(firebaseConfig);
  const auth = authMod.getAuth(app);
  let db;
  try {
    db = fs.initializeFirestore(app, {
      localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }),
    });
  } catch {
    db = fs.getFirestore(app);
  }
  authMod.getRedirectResult(auth).catch(() => {});

  let hogar = null;
  const mascota = id => fs.doc(db, 'hogares', hogar, 'mascotas', id);
  const registros = id => fs.collection(db, 'hogares', hogar, 'mascotas', id, 'registros');

  return {
    auth: {
      observar: cb => authMod.onAuthStateChanged(auth, u => cb(evaluarSesion(u))),
      async entrar() {
        const prov = new authMod.GoogleAuthProvider();
        prov.setCustomParameters({ prompt: 'select_account' });
        try {
          await authMod.signInWithPopup(auth, prov);
        } catch (e) {
          if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e?.code)) {
            await authMod.signInWithRedirect(auth, prov);
          } else throw e;
        }
      },
      salir: () => authMod.signOut(auth),
    },

    /** Hogar de la persona (o null si no tiene). */
    async buscarHogar(email) {
      const s = await fs.getDoc(fs.doc(db, 'usuarios', email));
      hogar = s.exists() ? s.data().hogar || null : null;
      return hogar;
    },
    usarHogar(id) { hogar = id; },

    /** Invitación de este correo (o null). tipo: 'propio' (crear su hogar) u 'hogar' (unirse a uno). */
    async miInvitacion(email) {
      try {
        const s = await fs.getDoc(fs.doc(db, 'invitaciones', email));
        return s.exists() ? { tipo: 'propio', ...s.data() } : null;
      } catch { return null; }
    },
    /** La persona invitada se une al hogar de quien la invitó. */
    async unirmeAHogar({ email, hogar: h }) {
      const b = fs.writeBatch(db);
      b.set(fs.doc(db, 'hogares', h, 'miembros', email), { rol: 'miembro', agregado: fs.serverTimestamp() });
      b.set(fs.doc(db, 'usuarios', email), { hogar: h, creado: fs.serverTimestamp() });
      await b.commit();
      hogar = h;
      return h;
    },
    /**
     * La persona invitada crea su propio hogar vacío. El identificador del hogar es su
     * identificador de Google en Firebase, así nunca puede tocar un hogar ajeno.
     */
    async crearHogarPropio({ nombre, email, uid }) {
      const b = fs.writeBatch(db);
      b.set(fs.doc(db, 'hogares', uid), { nombre, dueno: email, creado: fs.serverTimestamp() });
      b.set(fs.doc(db, 'hogares', uid, 'miembros', email), { rol: 'administrador', agregado: fs.serverTimestamp() });
      b.set(fs.doc(db, 'usuarios', email), { hogar: uid, creado: fs.serverTimestamp() });
      await b.commit();
      hogar = uid;
      return uid;
    },
    // Invitaciones: los administradores ven todas; los demás, solo las que hicieron.
    observarInvitaciones(email, todas, cb, err) {
      const ref = todas ? fs.collection(db, 'invitaciones')
        : fs.query(fs.collection(db, 'invitaciones'), fs.where('invitadoPor', '==', email));
      return fs.onSnapshot(ref, s => cb(s.docs.map(d => ({ correo: d.id, tipo: 'propio', ...d.data() }))), err);
    },
    observarCupo(email, cb, err) {
      return fs.onSnapshot(fs.doc(db, 'cupos', email), s => cb(s.exists() ? s.data().usadas || 0 : 0), err);
    },
    /** Invita un correo. Quien no es administrador gasta 1 de su cupo en el mismo lote. */
    async invitar({ correo, yo, admin, usadas, tipo, hogar: h, nombreHogar }) {
      const b = fs.writeBatch(db);
      b.set(fs.doc(db, 'invitaciones', correo), {
        invitadoPor: yo, creado: fs.serverTimestamp(), tipo,
        ...(tipo === 'hogar' ? { hogar: h, nombreHogar: String(nombreHogar || 'Hogar').slice(0, 60) } : {}),
      });
      if (!admin) b.set(fs.doc(db, 'cupos', yo), { usadas: usadas + 1, ultima: correo });
      await b.commit();
    },
    quitarInvitacion: correo => fs.deleteDoc(fs.doc(db, 'invitaciones', correo)),

    observarHogar(cb, err) {
      return fs.onSnapshot(fs.doc(db, 'hogares', hogar), s => cb(s.exists() ? s.data() : {}), err);
    },
    guardarHogar: campos => fs.setDoc(fs.doc(db, 'hogares', hogar), campos, { merge: true }),
    observarMiembros(cb, err) {
      return fs.onSnapshot(fs.collection(db, 'hogares', hogar, 'miembros'),
        s => cb(s.docs.map(d => ({ correo: d.id, ...d.data() }))), err);
    },

    // Mascotas: cada documento es la ficha completa.
    observarMascotas(cb, err) {
      return fs.onSnapshot(fs.collection(db, 'hogares', hogar, 'mascotas'),
        s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), err);
    },
    async crearMascota(campos) {
      const ref = fs.doc(fs.collection(db, 'hogares', hogar, 'mascotas'));
      await fs.setDoc(ref, { ...campos, creado: fs.serverTimestamp(), actualizado: fs.serverTimestamp() });
      return ref.id;
    },
    guardarPerfil: (id, campos) =>
      fs.setDoc(mascota(id), { ...campos, actualizado: fs.serverTimestamp() }, { merge: true }),

    observarRegistros(id, cb, err) {
      return fs.onSnapshot(registros(id), s => cb(ordenar(s.docs.map(d => ({ id: d.id, ...d.data() })))), err);
    },
    agregarRegistro: (id, reg) => fs.addDoc(registros(id), { ...reg, creado: fs.serverTimestamp() }),
    actualizarRegistro: (id, rid, campos) => fs.updateDoc(fs.doc(registros(id), rid), campos),
    borrarRegistro: (id, rid) => fs.deleteDoc(fs.doc(registros(id), rid)),

    // Catálogo y tiendas (comunes)
    observarCatalogo(cb, err) {
      return fs.onSnapshot(fs.collection(db, 'catalogo'), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), err);
    },
    guardarConcentrado: (id, campos) => id
      ? fs.setDoc(fs.doc(db, 'catalogo', id), { ...campos, actualizado: fs.serverTimestamp() }, { merge: true })
      : fs.addDoc(fs.collection(db, 'catalogo'), { ...campos, actualizado: fs.serverTimestamp() }),
    observarTiendas(cb, err) {
      return fs.onSnapshot(fs.collection(db, 'tiendas'), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), err);
    },
    guardarTienda: (id, campos) => id
      ? fs.setDoc(fs.doc(db, 'tiendas', id), { ...campos, actualizado: fs.serverTimestamp() }, { merge: true })
      : fs.addDoc(fs.collection(db, 'tiendas'), { ...campos, actualizado: fs.serverTimestamp() }),

    /** Cuenta los registros de la estructura anterior y de la nueva, por mascota y tipo. */
    async compararConteos() {
      const out = {};
      for (const id of PERROS_ANTERIORES) {
        const [viejo, nuevo] = await Promise.all([
          fs.getDocs(fs.collection(db, 'perros', id, 'registros')),
          fs.getDocs(registros(id)).catch(() => ({ docs: [] })),
        ]);
        const contar = docs => docs.reduce((m, d) => { const t = d.data().tipo || '?'; m[t] = (m[t] || 0) + 1; return m; }, {});
        const idsNuevos = new Set(nuevo.docs.map(d => d.id));
        out[id] = {
          viejo: contar(viejo.docs), nuevo: contar(nuevo.docs),
          faltan: viejo.docs.filter(d => !idsNuevos.has(d.id)).length,
        };
      }
      return out;
    },

    /**
     * Crea el hogar y copia a Klaus y Limón desde perros/ (solo lectura).
     * Usa los mismos identificadores, así que repetirla no duplica nada.
     */
    async migrar({ hogarId, nombreHogar, correos, catalogo, tiendas, avance }) {
      hogar = hogarId;
      const lote = () => fs.writeBatch(db);
      // 1. Hogar, miembros y usuarios
      let b = lote();
      b.set(fs.doc(db, 'hogares', hogarId), { nombre: nombreHogar, creado: fs.serverTimestamp() }, { merge: true });
      for (const c of correos) {
        b.set(fs.doc(db, 'hogares', hogarId, 'miembros', c), { rol: 'administrador', agregado: fs.serverTimestamp() });
        b.set(fs.doc(db, 'usuarios', c), { hogar: hogarId });
      }
      await b.commit();
      avance?.('Hogar creado');
      // 2. Fichas y registros
      for (const id of PERROS_ANTERIORES) {
        const ficha = await fs.getDoc(fs.doc(db, 'perros', id));
        const datos = ficha.exists() ? ficha.data() : {};
        await fs.setDoc(mascota(id), { especie: 'perro', ...datos, migradoDe: `perros/${id}`, migrado: fs.serverTimestamp() }, { merge: true });
        const regs = await fs.getDocs(fs.collection(db, 'perros', id, 'registros'));
        for (let i = 0; i < regs.docs.length; i += 400) {
          b = lote();
          for (const d of regs.docs.slice(i, i + 400)) b.set(fs.doc(registros(id), d.id), d.data());
          await b.commit();
        }
        avance?.(`${datos.nombre || id}: ${regs.size} registros copiados`);
      }
      // 3. Catálogo y tiendas iniciales (no sobrescribe lo que ya exista)
      b = lote();
      const existentesC = new Set((await fs.getDocs(fs.collection(db, 'catalogo'))).docs.map(d => d.id));
      for (const c of catalogo) if (!existentesC.has(c.id)) { const { id, ...resto } = c; b.set(fs.doc(db, 'catalogo', id), resto); }
      const existentesT = new Set((await fs.getDocs(fs.collection(db, 'tiendas'))).docs.map(d => d.id));
      for (const t of tiendas) if (!existentesT.has(t.id)) { const { id, ...resto } = t; b.set(fs.doc(db, 'tiendas', id), resto); }
      await b.commit();
      avance?.('Catálogo y tiendas cargados');
    },
  };
}
