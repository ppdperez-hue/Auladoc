import { initializeApp, deleteApp } from './firebase-app.js';
import * as identity from './firebase-auth.js';
import * as lite from './firebase-firestore-lite.js';
import { googleAuth } from './google-auth.mjs';
import { createAdapter } from './transaction.mjs';

// Solo configuración web pública. No se aceptan URL ni puntos de conexión personalizados.
export function publicConfig({ projectId, apiKey, appId }) {
  if (
    !/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId) ||
    !/^AIza[\w-]{35}$/.test(apiKey) ||
    !/^1:\d{4,20}:web:[a-f0-9]{10,50}$/.test(appId)
  )
    throw Error('Revisá los tres campos de la aplicación web de Firebase.');
  return { projectId, apiKey, appId, authDomain: projectId + '.firebaseapp.com' };
}

// Adaptador de Persistence acotado a esta instancia del SDK fijado. La única copia
// duradera de la sesión queda dentro del perfil AES-GCM. Ninguna persistencia web por defecto.
export async function connect(config, stored, notify) {
  const options = publicConfig(config);
  let active = true,
    session = stored || null;
  class EncryptedProfile {
    static type = 'LOCAL';
    type = 'LOCAL';
    async _isAvailable() {
      return true;
    }
    async _get(k) {
      return active && k.startsWith('firebase:authUser:') ? structuredClone(session) : null;
    }
    async _set(k, v) {
      if (active && k.startsWith('firebase:authUser:')) session = structuredClone(v);
    }
    async _remove(k) {
      if (k.startsWith('firebase:authUser:')) session = null;
    }
    _addListener() {}
    _removeListener() {}
  }
  const app = initializeApp(options, 'ad-' + crypto.randomUUID());
  const auth = identity.initializeAuth(app, { persistence: EncryptedProfile });
  const db = lite.getFirestore(app);
  // El servidor de pruebas sustituye solo este punto en su copia temporal.
  const popup = (a, p) => identity.signInWithPopup(a, p, identity.browserPopupRedirectResolver);
  const authHandle = googleAuth({
    auth,
    sdk: { ...identity, signInWithPopup: popup },
    onState: () => {
      if (active) notify();
    },
  });
  const live = (uid) =>
    active && uid && auth.currentUser?.uid === uid && auth.currentUser.emailVerified;
  return {
    ready: () => auth.authStateReady(),
    async login() {
      await authHandle.login();
    },
    async logout() {
      session = null;
      await authHandle.logout();
    },
    user: () => (active ? auth.currentUser : null),
    session: () =>
      active && session?.uid === auth.currentUser?.uid ? structuredClone(session) : null,
    adapter() {
      const uid = auth.currentUser?.uid;
      if (!live(uid)) throw Error('Ingresá con Google y verificá tu cuenta.');
      const transport = {
        get currentUser() {
          return live(uid) ? auth.currentUser : null;
        },
      };
      const sdk = { ...lite, getDocFromServer: lite.getDoc, getDocsFromServer: lite.getDocs };
      const a = createAdapter({ sdk, db, auth: transport });
      return { ...a, live: () => !!live(uid) };
    },
    close() {
      active = false;
      session = null;
      authHandle.dispose();
      deleteApp(app).catch(() => {});
    },
  };
}
