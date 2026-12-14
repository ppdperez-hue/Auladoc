import {test,expect,open,act,data,fixture,enter,field,submit,upload,download} from './base.js';
import {readFile} from 'node:fs/promises';
for(const key of ['auladoc_v05','auladoc_v061']){
 test('migración única, sin borrar '+key,async({page:p})=>{
  const d=fixture();d.foreign={preserved:true};d.subjects[0].plan=[{id:'u1',title:'Unidad RC1',contents:'Contenido',hours:4,status:'En desarrollo'}];
  if(key==='auladoc_v05')d.version=5;
  await open(p,d,key);expect(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)).toEqual(d);
  const first=await data(p);expect(first.units[0]).toMatchObject({content:'Contenido',status:'En curso'});expect(first.foreign.preserved).toBe(true);
  await p.evaluate(()=>localStorage.setItem('auladoc_v061','{}'));await p.reload();
  await expect(p.locator('body')).toHaveAttribute('data-ready','true');
  expect(await data(p)).toEqual(first);expect(await p.evaluate(()=>localStore.info().revision)).toBe(1)
 })
}
test('origen corrupto no se sobrescribe y admite recuperación confirmada',async({page:p})=>{
 await p.addInitScript(()=>localStorage.setItem('auladoc_v061','dato roto'));
 await p.goto('./');await expect(p.locator('#bootFailure')).toBeVisible();
 expect(await p.evaluate(()=>localStorage.getItem('auladoc_v061'))).toBe('dato roto');
 await upload(p,'bien.json',JSON.stringify({app:'AulaDoc',version:63,data:fixture()}));
 await field(p,'approved').check();await p.locator('#modalForm .primary').click();await expect(p.getByText('Escuela de prueba')).toBeVisible()
});
test('respaldo externo, cancelación, contraseña, datos dañados y vuelta atrás',async({page:p})=>{
 await open(p);
 const original=await data(p),dl=await download(p,()=>p.locator('#btnBackup').click());
 const raw=await readFile(await dl.path(),'utf8');expect(JSON.parse(raw).data).toEqual(original);
 for(const version of [5,61,63,70])expect(await p.evaluate(([raw,v])=>decodeBackup(JSON.stringify({...JSON.parse(raw),version:v})).students.length,[raw,version])).toBe(2);
 const invalid=fixture();invalid.students[0].subjectId='otra';
 await upload(p,'mal.json',JSON.stringify({app:'AulaDoc',version:63,data:invalid}));
 await expect(p.locator('.snackbar')).toContainText('No se restauró');expect(await data(p)).toEqual(original);
 await act(p,'archive');await act(p,'seal');await field(p,'pass').fill('clave-prueba-01');await field(p,'verify').fill('clave-prueba-01');
 const protectedFile=await download(p,()=>submit(p));const encrypted=await readFile(await protectedFile.path(),'utf8');
 expect(encrypted).not.toContain('Escuela');await upload(p,'test.json',encrypted);await field(p,'pass').fill('clave-erronea');await submit(p);
 await expect(p.locator('.snackbar')).toContainText('incorrecta');await field(p,'pass').fill('clave-prueba-01');await submit(p);
 await expect(field(p,'approved')).toBeVisible();await p.locator('#closeModal').click();
 const changed=fixture();changed.institutions[0].name='Nueva';await upload(p,'test.json',JSON.stringify({app:'AulaDoc',version:70,data:changed}));
 await field(p,'approved').check();await submit(p);await expect(p.getByText('Nueva',{exact:true})).toBeVisible();
 await act(p,'undoLocal');await field(p,'approved').check();await submit(p);expect(await data(p)).toEqual(original)
});
test('fallo transaccional no confirma cambios ni deja historial fantasma',async({page:p})=>{
 await open(p);const before=await data(p);
 const result=await p.evaluate(async()=>{
  const original=IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put=function(row){if(this.name==='state')throw new DOMException('Simulado','QuotaExceededError');return original.call(this,row)};
  try{await mutate(d=>d.institutions[0].name='Falso');return false}catch{return true}finally{IDBObjectStore.prototype.put=original}
 });
 expect(result).toBe(true);await expect(p.locator('#dataNotice')).toContainText('No se guardó');
 expect(await p.evaluate(async()=>(await localStore.read('history')).length)).toBe(1);
 await p.reload();await expect(p.locator('h1')).toBeVisible();expect(await data(p)).toEqual(before)
});
test('dos pestañas con la misma revisión no pisan datos',async({page:p,context})=>{
 await open(p);const other=await context.newPage();await open(other,null);
 const update=(page,name)=>page.evaluate(async n=>{try{await mutate(d=>d.institutions[0].name=n);return true}catch{return false}},name);
 const res=await Promise.all([update(p,'Uno'),update(other,'Dos')]);expect(res.filter(Boolean)).toHaveLength(1);
 await p.reload();await expect(p.locator('h1')).toBeVisible();expect((await data(p)).institutions[0].name).toBe(res[0]?'Uno':'Dos');await other.close()
});
test('papelera restaura alumno y dependencias sin pisar cambios de compañeros',async({page:p})=>{
 const d=fixture();d.grades=[{id:'g',subjectId:'s',studentId:'a',eval:'Parcial 1',value:9}];d.attendance=[{id:'r',date:'2025-03-03',subjectId:'s',attendance:{a:'T',b:'P'}}];
 await enter(p,d);await act(p,'students');await act(p,'deleteStudent:a');expect((await data(p)).grades).toEqual([]);
 await p.evaluate(()=>mutate(d=>d.attendance[0].attendance.b='A'));
 await act(p,'archive:trash');await p.locator('[data-recover]').click();await expect(p.locator('[data-recover]')).toHaveCount(0);
 const after=await data(p);expect(after.attendance[0].attendance).toEqual({a:'T',b:'A'});expect(after.grades).toEqual(d.grades);
 await act(p,'archive:history');await expect(p.getByText('Recuperación desde papelera')).toBeVisible()
});
test('papelera institucional, respaldo diario y manual',async({page:p})=>{
 const d=fixture();d.workSlots=[{id:'w',subjectId:'s',institutionId:'i',day:2,start:'12:00',end:'13:00'}];d.events=[{id:'e',targets:['s'],scope:'subjects',title:'Clase',date:'2025-04-01'}];await open(p,d);
 const first=await data(p);await act(p,'deleteInstitution:i');const now=await data(p);for(const k of ['events','workSlots','students','subjects','institutions'])expect(now[k]).toEqual([]);
 await act(p,'archive:trash');await p.locator('[data-recover]').click();await expect(p.locator('[data-recover]')).toHaveCount(0);expect(await data(p)).toEqual(first);
 await act(p,'archive:backups');await act(p,'snapshot');await expect(p.getByText('Copia manual',{exact:true})).toBeVisible();await expect(p.getByText('Cierre diario')).toHaveCount(1)
});
