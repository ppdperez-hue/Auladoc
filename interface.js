'use strict';
let returnFocus;
// La fecha visible tiene formato local incluso en sistemas configurados en inglés.
// El control nativo sigue siendo el único campo serializado (ISO).
function localDates(root) {
  for (const picker of $$('input[type=date][name]', root)) {
    if (picker.closest('.date-input-row, .date-local')) continue;
    const box = document.createElement('div'),
      text = document.createElement('input');
    const label = picker.parentElement.querySelector('label');
    box.className = 'date-local';
    picker.before(box);
    box.append(text, picker);
    picker.classList.add('date-picker');
    text.inputMode = 'numeric';
    text.autocomplete = 'off';
    text.placeholder = 'DD/MM/AAAA';
    text.maxLength = 10;
    text.className = 'date-mask';
    text.required = picker.required;
    const title = label?.textContent.trim() || 'Fecha';
    text.setAttribute('aria-label', title + ' (día, mes y año)');
    picker.setAttribute('aria-label', 'Calendario · ' + title);
    function show() {
      text.value = formatDate(picker.value);
      text.setCustomValidity('');
    }
    function check() {
      const iso = dmyToISO(text.value);
      text.setCustomValidity(text.value && !iso ? 'Revisá la fecha. Usá día, mes y año.' : '');
      picker.value = iso || '';
    }
    show();
    picker.addEventListener('input', show);
    picker.addEventListener('change', show);
    text.addEventListener('input', () => {
      text.value = maskDate(text.value);
      check();
    });
    text.addEventListener('change', () => {
      check();
      if (text.reportValidity()) picker.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
}
function prepareForms(root) {
  localDates(root);
  let n = 0;
  for (const label of $$('label', root)) {
    if (label.htmlFor || label.querySelector('input,select,textarea')) continue;
    const el = label.parentElement.querySelector('input:not([type=checkbox]),textarea,select');
    if (el) {
      if (!el.id) el.id = root.id + 'Field' + ++n;
      label.htmlFor = el.id;
    }
  }
  for (const el of $$('input[type=file]', root)) el.setAttribute('aria-label', 'Seleccionar archivo');
  for (const form of $$('form', root)) {
    // Los manejadores heredados se asignan después de renderizar la vista.
    queueMicrotask(() => {
      const submit = form.onsubmit;
      if (!submit) return;
      form.onsubmit = (e) => {
        e.preventDefault();
        if (localStore.pending()) return;
        try {
          Promise.resolve(submit(e)).catch((err) => toast(err.message));
        } catch (err) {
          toast(err.message);
        }
      };
    });
  }
}
function closeDialog() {
  $('#modalRoot').replaceChildren();
}
new MutationObserver(() => {
  const active = !!$('#modalForm');
  $('.app').inert = active;
  const fab = $('.fab');
  if (fab) fab.inert = active;
  if (!active && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
}).observe($('#modalRoot'), { childList: true });
function modal(title, body, onSubmit) {
  $('#uiExtras .snackbar')?.remove();
  if (!$('#modalForm')) returnFocus = document.activeElement;
  $('#modalRoot').innerHTML =
    `<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="dialogTitle"><h2 id="dialogTitle">${title}</h2><form id="modalForm">${body}<div class="actions"><button type="button" class="btn ghost" id="closeModal">Cancelar</button><button class="btn primary">Guardar</button></div></form></div></div>`;
  prepareForms($('#modalRoot'));
  const form = $('#modalForm');
  for (const input of $$('input[name=date]', form))
    if (input.type === 'text') {
      input.maxLength = 10;
      input.addEventListener('input', () => (input.value = maskDate(input.value)));
    }
  const cancel=()=>{
    if(!form.dataset.busy&&(!form.dataset.modified||confirm('¿Cerrar sin guardar los cambios?')))closeDialog();
  };
  $('#closeModal').onclick = cancel;
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (form.dataset.busy) return;
    const data = new FormData(form);
    form.dataset.busy = 'true';
    try {
      await onSubmit(data);
    } catch (err) {
      toast(err.message);
    } finally {
      delete form.dataset.busy;
    }
  };
  form.onkeydown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
    }
    if (e.key === 'Tab') {
      const focusable = $$(
        'input:not([disabled]),select,textarea,button:not([disabled]),a[href]',
        form,
      ).filter((x) => x.getClientRects().length);
      const first = focusable[0],
        last = focusable.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };
  $('input,select,textarea,button', form)?.focus({ preventScroll: true });
}
function openSubjectById(sid) {
  const s = db().subjects.find((x) => x.id === sid);
  resetContext();
  ctx.subjectId = sid;
  ctx.institutionId = s.institutionId;
}
async function routeExtra(action, args, d) {
  const id = args[0],
    unit = d.units.find((x) => x.id === id),
    msg = d.messages.find((x) => x.id === id);
  switch (action) {
    case 'firstSubject':
      if (d.institutions.length !== 1 || d.subjects.length) return home(d);
      resetContext();
      ctx.institutionId = d.institutions[0].id;
      subjectForm();
      break;
    case 'firstRoster':
      if (d.subjects.length !== 1 || d.subjects[0].archived) return home(d);
      openSubjectById(d.subjects[0].id);
      studentsView();
      break;
    case 'draftSave':
      await rollDraft.save(d);
      break;
    case 'draftResume':
      rollDraft.resume(d);
      break;
    case 'draftView':
      rollDraft.preview(d);
      break;
    case 'draftDelete':
      await rollDraft.discard();
      break;
    case 'follow':
      management.show(id);
      break;
    case 'quality':
      quality.show(id);
      break;
    case 'followConfig':
      management.config(d.institutions.find(x=>x.id===id));
      break;
    case 'docReview':
    case 'docFollow':
      management[action==='docReview'?'review':'pendingWork'](d.subjects.find(x=>x.id===id),documentKinds[Number(args[1])]);
      break;
    case 'followRoster':
      management.people(d.subjects.find(x=>x.id===id));
      break;
    case 'followPerson':
      trajectoryView(id);
      break;
    case 'printBook':
      management.book(d,d.subjects.find(x=>x.id===id));
      break;
    case 'sealSchool':
    case 'sealCourse':
      saveScope(action==='sealSchool'?'institutions':'subjects',id,true);
      break;
    case 'sync':
      await profiles.syncView();
      return true;
    case 'privacy':
      await profiles.show();
      break;
    case 'privateExit':
      profiles.logout();
      break;
    case 'privateLock':
      profiles.lock();
      break;
    case 'privateNew':
      profiles.setup();
      break;
    case 'privatePassword':
      profiles.rotate();
      break;
    case 'privateOpen':
      profiles.switchTo(id || '');
      break;
    case 'rollView':
      reviewRoll(id, d);
      break;
    case 'rollHistory':
      if (!d.subjects.some(s => s.id === id)) return true;
      if (ctx.subjectId !== id) openSubjectById(id);
      attendanceView('history');
      break;
    case 'sittingAdd':
    case 'sittingEdit':
    case 'sittingCancel':
      sittingForm(id, args[1], action === 'sittingCancel');
      break;
    case 'campuses':
      campusesView();
      break;
    case 'campusNew':
      campusForm();
      break;
    case 'campusEdit':
      campusForm(id);
      break;
    case 'campusToggle':
      await toggleCampus(id);
      break;
    case 'cycles':
      cycleDialog();
      break;
    case 'replan':
      replan();
      break;
    case 'archiveSubject':
      await toggleArchive(id);
      break;
    case 'multiStatus':
      multiStatus();
      break;
    case 'mark':
      gradeMarkForm();
      break;
    case 'rubric':
      rubricDialog();
      break;
    case 'agendaRange':
      agendaRange();
      break;
    case 'moveSlot':
      moveSlotForm(id);
      break;
    case 'habitual':
      effectiveWeek = '';
      weeklyView();
      break;
    case 'exportWork':
      exportWork(id);
      break;
    case 'conditions':
      conditionsView();
      break;
    case 'trajectory':
      trajectoryView(id);
      break;
    case 'transfer':
      transferForm(id);
      break;
    case 'reconcile':
      reconcileView(id);
      break;
    case 'note':
      noteForm(d.students.find((x) => x.id === id));
      break;
    case 'attendanceReport':
      attendanceReport();
      break;
    case 'allPresent':
      if (confirm('¿Aplicar el estado a toda la lista visible?')) {
        for (const x of subjectStudents().filter(
          (x) => activeOn(x, ctx.attendanceDate) || ctx.attendanceDraft[x.id],
        ))
          ctx.attendanceDraft[x.id] = id;
        attendanceView('take');
      }
      break;
    case 'retention':
      retentionDialog();
      break;
    case 'scopeInstitution':
      saveScope('institutions', id);
      break;
    case 'scopeSubject':
      saveScope('subjects', id);
      break;
    case 'archive':
      await archiveView(id);
      break;
    case 'snapshot':
      await localStore.snapshot('Copia manual');
      await archiveView();
      toast('Copia local guardada');
      break;
    case 'seal':
      passwordDialog();
      break;
    case 'backup':
      $('#btnBackup').click();
      break;
    case 'restoreFile':
      $('#btnRestore').click();
      break;
    case 'cardFromDashboard':
      openSubjectById(id);
      studentCard(args[1]);
      break;
    case 'bookFromDashboard':
      openSubjectById(id);
      topicsView('history');
      break;
    case 'goSubject':
      openSubjectById(id);
      subjectView();
      break;
    case 'goPlan':
      openSubjectById(id);
      planView();
      break;
    case 'focusAlerts':
      allAlerts([id]);
      break;
    case 'dashboard':
      dashboard(id);
      break;
    case 'previewLocal':
      previewDocument();
      break;
    case 'library':
      libraryView();
      break;
    case 'cycle':
      duplicateCycle(d.subjects.find((x) => x.id === id));
      break;
    case 'plan':
      planView();
      break;
    case 'print':
      window.print();
      break;
    case 'unitNew':
      unitForm();
      break;
    case 'unitEdit':
      unitForm(unit);
      break;
    case 'unitDelete':
      required(
        !d.topics.some((t) => t.unitId === id) &&
          !(subject().documents || []).some((doc) => doc.unitId === id),
        'Desvinculá primero las clases y documentos de la unidad.',
      );
      if (confirm('¿Eliminar la unidad?')) {
        await mutate((x) => (x.units = x.units.filter((y) => y.id !== id)), 'Eliminar unidad');
        planView();
      }
      break;
    case 'messages':
      messagesView();
      break;
    case 'messageNew':
      messageForm(null, id);
      break;
    case 'messageEdit':
      messageForm(msg);
      break;
    case 'messageCopy':
      await navigator.clipboard.writeText(msg.title + '\n' + msg.body);
      toast('Mensaje copiado');
      break;
    case 'messageDelete':
      if (confirm('¿Eliminar el aviso?')) {
        await mutate((x) => (x.messages = x.messages.filter((y) => y.id !== id)), 'Eliminar aviso');
        messagesView();
      }
      break;
    case 'exceptions':
      calendarView();
      break;
    case 'exceptionEdit':
      openSubjectById(d.holidays.find((x) => x.id === id).subjectId);
      calendarView();
      $('button[data-action="editHoliday:' + id + '"]').click();
      break;
    case 'condition':
      conditionForm(id);
      break;
    case 'gradeEdit':
      gradeEdit(d.grades.find((x) => x.id === id));
      break;
    case 'gradeDelete':
      if (confirm('¿Eliminar la nota?')) {
        await mutate((x) => (x.grades = x.grades.filter((y) => y.id !== id)), 'Eliminar nota');
        studentCard(d.grades.find((x) => x.id === id).studentId);
      }
      break;
    case 'bulk':
      bulkStudents();
      break;
    case 'report':
      studentOutput(id);
      break;
    case 'studentFile':
      exportStudent(id);
      break;
    default:
      return false;
  }
  return true;
}
document.addEventListener(
  'click',
  (e) => {
    if (localStore.pending() && e.target.closest('button,a')) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  },
  true,
);
document.querySelector('#menuToggle').onclick = (e) => {
  const menu = $('.desktopNav');
  menu.classList.toggle('expanded');
  e.currentTarget.setAttribute('aria-expanded', String(menu.classList.contains('expanded')));
};
$('.desktopNav').addEventListener('click', () => {
  $('.desktopNav').classList.remove('expanded');
  $('#menuToggle').setAttribute('aria-expanded', 'false');
});
for(const event of ['input','change'])document.addEventListener(event,e=>{
 const form=e.target.closest('#modalForm,#appView form');
 if(form&&e.target.name&&e.target.type!=='password'&&e.target.type!=='search')form.dataset.modified='1';
},true);
profiles.start();
