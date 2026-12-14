"use strict";
const unitStates=['Pendiente','En curso','Completada'];
function progressOf(d,s){
 const units=d.units.filter(x=>x.subjectId===s.id),classes=d.topics.filter(x=>x.subjectId===s.id);
 const total=rows=>rounded(rows.reduce((n,x)=>n+(x.hours||0),0));
 return {units,classes,planned:total(units),actual:total(classes),done:units.filter(x=>x.status==='Completada').length}
}
function planView(){
 const d=db(),s=subject(),p=progressOf(d,s),estimated=countScheduledClasses(s.start,s.end,s.weekdays,excludedDates(s,d));
 setView(`${btn('← Materia','backSubject')}<div class="section-head"><h2>Planificación</h2><div class="actions">${btn('Nueva unidad','unitNew','primary')}${btn('Libro de temas','topics')}${btn('Imprimir / PDF','print')}</div></div><p>${esc(s.name)} · ${p.done} de ${p.units.length} unidades completadas · ${p.classes.length} clases registradas de ${estimated} estimadas</p><div class="notice">${p.actual} h cátedra registradas de ${p.planned} previstas. Las clases sin horas informadas no suman horas.</div>
 ${p.units.map(u=>{
 const hours=p.classes.filter(x=>x.unitId===u.id).reduce((n,x)=>n+(x.hours||0),0);
 return `<div class="card item"><div class="grow"><h3>${esc(u.title)}</h3><p>${esc(u.content)}</p><b>${esc(u.status)}</b> · ${rounded(hours)} / ${u.hours} h cátedra · ${formatDate(u.due)||'Sin fecha'} ${u.due&&u.due<today()&&u.status!=='Completada'?'<span class="alert-chip alert-warn">Revisar plazo</span>':''}</div><div class="actions">${btn('Editar','unitEdit:'+u.id)}${btn('Eliminar','unitDelete:'+u.id,'danger')}</div></div>`
 }).join('')||'<div class="card">Creá la primera unidad para vincularla con tus clases.</div>'}`)
}
function unitForm(x){
 modal(x?'Editar unidad':'Nueva unidad',`<div class="field"><label>Unidad</label><input name="title" value="${esc(x?.title||'')}" required></div><div class="field"><label>Contenidos y objetivos</label><textarea name="content">${esc(x?.content||'')}</textarea></div><div class="field"><label>Horas cátedra previstas</label><input type="number" min="0" step="0.25" name="hours" value="${x?.hours??1}" required></div><div class="field"><label>Fecha objetivo</label><input type="date" name="due" value="${x?.due||''}"></div><div class="field"><label>Estado</label><select name="status">${unitStates.map(v=>`<option ${x?.status===v?'selected':''}>${v}</option>`).join('')}</select></div>`,async f=>{
  const a=Object.fromEntries(f);a.title=a.title.trim();a.hours=Number(a.hours);
  await mutate(d=>{if(x)Object.assign(d.units.find(y=>y.id===x.id),a);else d.units.push({id:uid('unit'),subjectId:ctx.subjectId,...a})},'Planificación');closeDialog();planView()
 })
}
function topicFields(t,units){
 return `<div class="row wrap"><div class="field"><label>Fecha</label><input name="date" type="date" value="${t?.date||today()}" required></div><div class="field"><label>N.º clase</label><input name="number" type="number" min="1" required value="${t?.number??''}"></div></div>
 <div class="field"><label>Unidad</label><select name="unitId"><option value="">Sin vincular</option>${units.map(u=>`<option value="${u.id}" ${u.id===t?.unitId?'selected':''}>${esc(u.title)}</option>`).join('')}</select></div><div class="field"><label>Horas cátedra dictadas</label><input type="number" name="hours" min="0" step="0.25" value="${t?.hours??''}"></div>
 <div class="field"><label>Contenido</label><textarea name="content" required>${esc(t?.content||'')}</textarea></div><div class="field"><label>Actividades / observaciones</label><textarea name="activities">${esc(t?.activities||'')}</textarea></div>`
}
async function saveTopic(f,t){
 const d=db(),s=subject(),a=Object.fromEntries(f);
 a.content=a.content.trim();a.number=Number(a.number);a.hours=a.hours===''?null:Number(a.hours);
 required(a.content&&a.number>0,'Completá el contenido y número');
 required(!excludedDates(s,d).includes(a.date),'Fecha sin cursado según calendario');
 required(!d.topics.some(y=>y.id!==t?.id&&y.subjectId===s.id&&(y.date===a.date||y.number===a.number)),'Ya existe esa fecha o número de clase');
 if(t)Object.assign(d.topics.find(y=>y.id===t.id),a);else d.topics.push({id:uid('top'),subjectId:s.id,...a});
 await commit(d,'Libro de temas');closeDialog();topicsView('history')
}
function topicsView(tab='new'){
 const units=moduleRows('units');
 setView(`${btn('← Materia','backSubject')}<h2>Libro de temas</h2>${exchangeBar('topics')}<div class="tabs">${tabButton('Nueva clase','topicsNew',tab==='new')}${tabButton('Historial','topicsHistory',tab==='history')}${btn('Planificación','plan')}${btn('Imprimir','print')}</div>${tab==='new'?'<div class="card"><form id="topicForm">'+topicFields(null,units)+'<button class="btn primary">Guardar</button></form></div>':topicsHistoryHtml()}`);
 if(tab==='new')$('#topicForm').onsubmit=e=>{e.preventDefault();saveTopic(new FormData(e.currentTarget)).catch(e=>toast(e.message))}
}
function messagesView(){
 const students=subjectStudents();
 setView(btn('← Materia','backSubject')+'<div class="section-head"><h2>Comunicaciones</h2>'+btn('Nuevo aviso','messageNew','primary')+'</div><p class="notice">Los avisos son locales. Los que marques como visibles aparecerán en los próximos informes de sus destinatarios. No se envía correo.</p>'+
 (moduleRows('messages').map(m=>`<div class="card item"><div class="grow"><b>${esc(m.title)}</b><div class="meta">${esc(m.studentId?students.find(s=>s.id===m.studentId)?.name:'Toda la materia')} · ${m.visible?'Incluir en informe':'Borrador'}</div><p>${esc(m.body)}</p></div><div class="actions">${btn('Copiar','messageCopy:'+m.id)}${btn('Editar','messageEdit:'+m.id)}${btn('Eliminar','messageDelete:'+m.id,'danger')}</div></div>`).join('')||'<p>Sin avisos.</p>'))
}
function messageForm(m,id){
 modal(m?'Editar aviso':'Nuevo aviso',`<div class="field"><label>Destinatario</label><select name="studentId"><option value="">Toda la materia</option>${subjectStudents().map(s=>`<option value="${s.id}" ${(id||m?.studentId)===s.id?'selected':''}>${esc(s.name)} · ${esc(s.legajo||s.dni||'')}</option>`).join('')}</select></div><div class="field"><label>Asunto</label><input name="title" required value="${esc(m?.title||'')}"></div><div class="field"><label>Mensaje</label><textarea name="body" required>${esc(m?.body||'')}</textarea></div><label class="check"><input type="checkbox" name="visible" ${m?.visible?'checked':''}> Incluir en el informe del destinatario</label>`,async f=>{
  const a={...Object.fromEntries(f),visible:f.has('visible')};
  if(!a.studentId&&a.visible&&!confirm('Se incluirá en los informes de toda la materia. ¿Continuar?'))return;
  await mutate(d=>{if(m)Object.assign(d.messages.find(x=>x.id===m.id),a);else d.messages.push({id:uid('msg'),subjectId:ctx.subjectId,...a})},'Comunicaciones');
  closeDialog();messagesView()
 })
}
function dashboard(inst='',year=''){
 const d=db(),years=[...new Set(d.subjects.map(s=>s.start.slice(0,4)))].sort().reverse();
 const subs=d.subjects.filter(s=>(!inst||s.institutionId===inst)&&(!year||s.start.startsWith(year)));
 let enrolled=0,alerts=0,done=0;
 const rows=subs.map(s=>{
  const m=metrics(d,s),p=progressOf(d,s);
  enrolled+=m.students.length;alerts+=m.alerts.length;done+=p.classes.length;
  return `<tr><th scope="row">${esc(s.name)} · ${s.start.slice(0,4)}<div class="meta">${esc(d.institutions.find(x=>x.id===s.institutionId).name)}</div></th><td>${m.students.length}</td><td>${m.records.length} / ${m.estimated}</td><td>${p.done} / ${p.units.length}</td><td>${p.actual} / ${p.planned}</td><td><span class="alert-chip ${m.alerts.some(a=>a.level==='danger')?'alert-danger':m.alerts.length?'alert-warn':'alert-info'}">${m.alerts.length}</span></td><td>${btn('Abrir','goSubject:'+s.id)}</td></tr>`
 }).join('');
 setView(`${btn('← Inicio','home')}<div class="section-head"><h2>Tablero académico</h2>${btn('Imprimir / PDF','print')}</div><div class="row wrap"><div class="field"><label>Institución</label><select id="org"><option value="">Todas</option>${d.institutions.map(x=>`<option value="${x.id}" ${x.id===inst?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div><div class="field"><label>Ciclo lectivo</label><select id="cycle"><option value="">Todos</option>${years.map(y=>`<option ${y===year?'selected':''}>${y}</option>`).join('')}</select></div></div><div class="kpis">${[[subs.length,'materias'],[enrolled,'inscripciones'],[done,'clases en el libro'],[alerts,'alertas']].map(([v,l])=>`<div class="kpi"><b>${v}</b><small>${l}</small></div>`).join('')}</div><div class="ad-grid-scroll"><table class="ad-grid"><thead><tr><th>Materia</th><th>Alumnos</th><th>Listas / clases previstas</th><th>Unidades completas / total</th><th>Horas dictadas / previstas</th><th>Alertas</th><th>Acceso</th></tr></thead><tbody>${rows}</tbody></table></div><p class="meta">Una persona inscripta en dos materias cuenta dos veces. El ciclo es el año de inicio de la materia.</p>`);
 $('#org').onchange=$('#cycle').onchange=()=>dashboard($('#org').value,$('#cycle').value)
}
function duplicateCycle(s){
 modal('Nueva cursada de '+esc(s.name),`<p>Se duplicarán la configuración, las evaluaciones y los enlaces. Las unidades comenzarán pendientes. No se copian alumnos, notas, asistencias, avisos ni horarios.</p><div class="field"><label>Nombre de la materia</label><input name="name" value="${esc(s.name)}" required></div><div class="field"><label>Inicio</label><input type="date" name="start" required></div><div class="field"><label>Fin</label><input type="date" name="end" required></div>`,async f=>{
  const a=Object.fromEntries(f);a.name=a.name.trim();
  required(a.start<=a.end&&a.name,'Revisá nombre y fechas');
  const copy={id:uid('sub'),institutionId:s.institutionId,type:s.type,regime:s.regime,semester:s.semester,weekdays:s.weekdays,minAttendance:s.minAttendance,alertRules:s.alertRules,evaluations:s.evaluations,documents:(s.documents||[]).map(x=>({...x,id:uid('doc')})),...a};
  await mutate(d=>{
   required(!d.subjects.some(x=>x.institutionId===copy.institutionId&&x.name===copy.name&&x.start===copy.start),'Ya existe esa cursada');
   d.subjects.push(copy);
   for(const u of d.units.filter(x=>x.subjectId===s.id))d.units.push({...u,id:uid('unit'),subjectId:copy.id,due:'',status:'Pendiente'})
  },'Apertura de ciclo');closeDialog();institutionView()
 })
}
function libraryView(){
 const d=db(),items=d.subjects.flatMap(s=>(s.documents||[]).map(doc=>({s,doc,org:d.institutions.find(x=>x.id===s.institutionId).name})));
 setView(btn('← Inicio','home')+'<h2>Biblioteca</h2><div class="field"><label>Buscar título, categoría, institución o materia</label><input type="search" id="findDoc"></div><div class="card">'+
 (items.map(({s,doc,org})=>`<div class="item libraryRow"><div class="grow"><b>${esc(doc.title)}</b><div class="meta">${esc([org,s.name,s.start.slice(0,4),doc.category].join(' · '))}</div></div>${safeDocumentUrl(doc.url)?`<a href="${esc(safeDocumentUrl(doc.url))}" target="_blank" rel="noopener noreferrer" class="btn ghost">Abrir enlace</a>`:''}${btn('Materia','goSubject:'+s.id)}</div>`).join('')||'Cargá enlaces en Archivos de cada materia.')+'</div>');
 $('#findDoc').oninput=e=>$$('.libraryRow').forEach(r=>r.hidden=!headerNorm(r.textContent).includes(headerNorm(e.target.value)))
}
function agendaHtml(){
 const d=db(),now=today(),items=[];
 const add=(date,time,title,detail,action)=>items.push({date,time:time||'',title,detail,action});
 for(const e of d.events.filter(e=>e.date>=now))add(e.date,e.time,e.title,(e.cancel?'Sin cursado · ':'')+e.type,'eventEdit:'+e.id);
 for(const t of d.tasks.filter(t=>!t.done&&t.due))add(t.due,'',t.title,t.due<now?'Tarea vencida':'Tarea · '+t.priority,'taskEdit:'+t.id);
 for(const h of d.holidays.filter(h=>h.date>=now))add(h.date,'',h.reason,'Excepción · '+d.subjects.find(s=>s.id===h.subjectId)?.name,'goSubject:'+h.subjectId);
 for(const u of d.units.filter(u=>u.status!=='Completada'&&u.due))add(u.due,'',u.title,'Planificación · '+d.subjects.find(s=>s.id===u.subjectId)?.name,'goPlan:'+u.subjectId);
 for(let i=0;i<7;i++){
  const dt=new Date(now+'T12:00:00Z');dt.setUTCDate(dt.getUTCDate()+i);
  const date=dt.toISOString().slice(0,10),year=dt.getUTCFullYear(),term=dt.getUTCMonth()<6?1:2;
  for(const x of d.workSlots.filter(x=>x.day===(dt.getUTCDay()||7))){
   const p=slotPeriod(x,d),s=d.subjects.find(s=>s.id===x.subjectId);
   if(!periodVisible(p,year,term)||p.start&&date<p.start||p.end&&date>p.end||s&&excludedDates(s,d).includes(date))continue;
   add(date,x.start,s?.name||x.label,'Horario hasta '+x.end,'weekly')
  }
 }
 items.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 return `<section class="card agenda"><div class="section-head"><h2>Agenda</h2>${btn('+ Evento','eventNew')}</div>${items.length?items.map((e,i)=>`${i===6?'<details><summary>Ver el resto de la agenda</summary>':''}<div class="item"><div class="grow"><b>${esc(e.title)}</b><div class="meta">${esc(e.detail)}</div></div><button type="button" class="btn ghost" data-action="${e.action}">${e.date===now?'Hoy':formatDate(e.date)} ${esc(e.time)}</button></div>`).join('')+(items.length>6?'</details>':''):'Sin eventos, tareas con fecha ni horarios próximos.'}</section>`
}
function removeSubjects(d,ids,institutionId){
 const deleted=new Set(ids);
 for(const k of ['students','grades','topics','attendance','holidays','units','messages','workSlots'])
  d[k]=d[k].filter(x=>!deleted.has(x.subjectId)&&!(institutionId&&x.institutionId===institutionId));
 d.subjects=d.subjects.filter(x=>!deleted.has(x.id));
 d.events=d.events.filter(e=>{
  if(e.scope==='all')return true;
  const had=e.targets.length;
  e.targets=e.targets.filter(id=>e.scope==='subjects'?!deleted.has(id):id!==institutionId);
  return !had||e.targets.length>0
 })
}
function cascadeDeleteInstitution(id){return mutate(d=>{
 removeSubjects(d,d.subjects.filter(s=>s.institutionId===id).map(s=>s.id),id);d.institutions=d.institutions.filter(x=>x.id!==id)
},'Eliminar institución')}
function cascadeDeleteSubject(id){return mutate(d=>removeSubjects(d,[id]),'Eliminar materia')}
function cascadeDeleteStudent(id){return mutate(d=>{
 for(const k of ['grades','messages'])d[k]=d[k].filter(x=>x.studentId!==id);
 d.students=d.students.filter(x=>x.id!==id);d.attendance.forEach(r=>delete r.attendance[id])
},'Eliminar alumno')}
