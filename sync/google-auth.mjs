// Integración inyectable. No se carga el SDK ni se inicia una sesión desde la PWA.
export function googleAuth({ auth, sdk, onState, lock = () => {}, remember = false }) {
  const {
    GoogleAuthProvider,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult,
    signOut,
    setPersistence,
  } = sdk;
  let disposed = false,
    prior = auth.currentUser?.uid ?? null;
  const live = () => {
    if (disposed) throw Error('Control de sesión cerrado');
  };
  const subscribe = sdk.onIdTokenChanged ?? sdk.onAuthStateChanged;
  const unsubscribe = subscribe(
    auth,
    (user) => {
      if (disposed) return;
      const uid = user?.uid ?? null;
      if (uid !== prior || !uid) lock();
      prior = uid;
      onState({ uid, signedIn: !!uid });
    },
    () => {
      if (!disposed) {
        lock();
        prior = null;
        onState({ uid: null, signedIn: false, error: true });
      }
    },
  );
  return {
    async initialize() {
      live();
      const persistence = remember ? sdk.browserLocalPersistence : sdk.browserSessionPersistence;
      if (!persistence) throw Error('Persistencia no disponible');
      await setPersistence(auth, persistence);
      live();
      return getRedirectResult(auth);
    },
    async login({ redirect = false } = {}) {
      live();
      lock();
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      return redirect ? signInWithRedirect(auth, provider) : signInWithPopup(auth, provider);
    },
    async logout() {
      live();
      lock();
      await signOut(auth);
    },
    dispose() {
      if (!disposed) {
        disposed = true;
        lock();
        unsubscribe();
      }
    },
  };
}
