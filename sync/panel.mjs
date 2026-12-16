// Experimental UI. Caller supplies authenticated, account-scoped state.
export function mountSyncPanel(root,actions) {
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const section=el('section');section.setAttribute('aria-label','Sincronización');
 const title=el('h2','Sincronización entre dispositivos');
 const status=el('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const counts=el('p'), error=el('p');error.setAttribute('role','alert');
 const login=el('button','Ingresar con Google'), logout=el('button','Cerrar sesión'), retry=el('button','Sincronizar ahora'), conflicts=el('button','Revisar conflictos');
 let busy=false,state={};
 function render(s){state=s;status.textContent=!s.signedIn?'Sin sesión':!s.online?'Sin conexión · cambios conservados localmente':s.syncing?'Sincronizando…':'Con conexión';counts.textContent='Pendientes: '+(s.pending??0)+' · Conflictos: '+(s.conflicts??0);error.textContent=s.error?'No se pudo sincronizar. Los cambios pendientes se conservan.':'';login.hidden=!!s.signedIn;logout.hidden=!s.signedIn;retry.disabled=busy||!s.signedIn||!s.online||!!s.syncing;conflicts.disabled=busy||!s.signedIn||!s.conflicts;login.disabled=logout.disabled=busy;}
 for(const [button,action] of [[login,'login'],[logout,'logout'],[retry,'retry'],[conflicts,'conflicts']]){button.type='button';button.addEventListener('click',async()=>{if(busy)return;busy=true;render(state);try{await actions[action]();}catch{render({...state,error:true});}finally{busy=false;render(state);}});}
 section.append(title,status,counts,error,login,logout,retry,conflicts);root.append(section);render({});return {render,dispose:()=>section.remove()};
}
