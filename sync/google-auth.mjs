// Firebase modular SDK is injected; no project or billing configured.
export function googleAuth({auth,sdk,onState}) {
 const {GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult,onAuthStateChanged,signOut,setPersistence,browserLocalPersistence}=sdk;
 let disposed=false;
 const unsubscribe=onAuthStateChanged(auth,user=>{if(!disposed)onState({uid:user?.uid??null,signedIn:!!user});});
 return {
 async initialize(){await setPersistence(auth,browserLocalPersistence);return getRedirectResult(auth);},
 async login({redirect=false}={}){const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});return redirect?signInWithRedirect(auth,provider):signInWithPopup(auth,provider);},
 async logout(){await signOut(auth);},
 dispose(){disposed=true;unsubscribe();}
 };
}
