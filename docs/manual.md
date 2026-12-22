# AulaDoc v0.7.0 RC2 · Manual docente

> **22/12/2026 · Edición docente privada, RC2.** [Primer uso, validación y límites](inicio-docente.md) · [Guía de uso](uso-22dic.md). El ensayo guiado y la versión pública siguen separados. Las evidencias anteriores corresponden al corte indicado en cada sección.

## 1. Instalación y primera apertura

**Acceso privado desde PC o celular.** Abrí el enlace privado de Mi aula en el navegador habitual, elegí **Crear perfil privado** y guardá tu código. [Guía de primera apertura, copias y listas](inicio-docente.md). El siguiente procedimiento es para ejecutar el código en un servidor local de desarrollo.

Esta candidata se prueba con nombres inventados. El [sitio de uso habitual](https://ppdperez-hue.github.io/Auladoc/) mantiene la edición estable. Si querés evaluar la nueva versión, usá una dirección separada. Compartir la misma dirección web entre una prueba y producción puede dar acceso a la misma base incluso si cambia la carpeta.

**En PC**

1. Descargá el [ZIP de dev-v070](https://github.com/ppdperez-hue/Auladoc/archive/refs/heads/dev-v070.zip), extraelo y ubicá la carpeta que contiene `package.json`. Instalá [Node.js](https://nodejs.org/) 22 actualizado si la PC no lo tiene.
2. En Windows podés escribir `cmd` en la barra de dirección de esa carpeta. En la terminal ejecutá `node scripts/serve.mjs`. Mantené la ventana abierta durante la primera carga.
3. Entrá en [http://127.0.0.1:4173/Auladoc/](http://127.0.0.1:4173/Auladoc/). Evitá el doble clic en el HTML. Guardá la dirección exacta como favorito.
4. En Chrome o Edge, buscá **Instalar AulaDoc**. Si aparece **Instalación**, abrila para ver el estado y las opciones del navegador. Aceptá el diálogo del sistema si está disponible. Una pestaña también sirve para las pruebas.
5. Esperá el aviso de disponibilidad sin conexión dentro de **Instalación**. Recargá una vez. Probá cerrar la terminal con Ctrl+C, volver a abrir la app y guardar un dato inventado. Al reiniciar el servidor usá la misma carpeta, dirección y puerto.

**En celular**

Necesitás una dirección HTTPS de pruebas o el acceso por USB de la [guía física](pruebas-manuales.md). El enlace de GitHub descarga el código. La dirección 127.0.0.1 del teléfono apunta al propio teléfono. En Android, abrí la dirección de prueba con Chrome y elegí Instalar aplicación o Agregar a pantalla principal. En iPhone o iPad, usá Safari → Compartir → Agregar a inicio. Comprobá otra vez la disponibilidad sin conexión desde la aplicación instalada. El entorno móvil real queda por validar.

**Para actualizar** iniciá el servidor con la nueva carpeta y el mismo puerto. La app busca cambios al arrancar y al volver a la pestaña. También podés elegir **Buscar actualización**. Guardá los formularios, cerrá otras pestañas y volvé al inicio. Descargá un JSON y pulsá **Actualizar AulaDoc** cuando aparezca. Se crea una copia local antes de activar la actualización solicitada. Una descarga incompleta exige volver a intentarlo con red. Si una revisión falla, entrá a **Recuperar versión** o agregá `rescate.html` a la dirección de la carpeta. Si todavía están las dos versiones en caché, elegí **Volver a la anterior**. El cambio de archivos afecta todas las pestañas del mismo alcance. Los datos se recuperan por separado.

## 2. Configurar una cursada

- En **Inicio** elegí **Nueva institución**. Cargá nombre, sede, nivel, color y sedes adicionales. Podés tener materias de distintos niveles en instituciones separadas.
- Entrá en la institución y creá una materia. Escribí las fechas como DD/MM/AAAA o con sus ocho cifras. Para el régimen cuatrimestral indicá el período. Marcá los días y el porcentaje de asistencia.
- En **Organización y horario habitual** completá carrera, año, división, comisión, sede, modalidad y minutos por hora cátedra. Si indicás las dos horas del bloque, la aplicación genera el horario de cada día marcado. Agregá bloques distintos desde **Horario semanal**.
- En **Reglas** configurá créditos de asistencia, nota de atención, nota crítica, mínimo de aprobación y promoción, ausencias consecutivas, trabajos prácticos y cantidad mínima de evaluaciones. La casilla de plantilla institucional permite reutilizar las reglas en nuevas materias. Las cursadas existentes se conservan.
- Para registrar **feriados, recesos y suspensiones** entrá a Calendario. Usá el calendario de la materia para excepciones puntuales y el general para afectar varios espacios. Revisá la casilla de suspensión antes de guardar. Una fecha con clase o lista exige corregir la inconsistencia antes de suspender.

Para cargar varios días en un solo evento usá **Calendario → Nuevo evento → Receso**. Indicá fecha inicial y **Hasta inclusive**. Dejá la hora vacía, elegí las instituciones o materias y verificá **Suspende cursado**. Se admiten hasta 366 días por evento. Si una fecha del intervalo ya tiene clase o lista, revisá el calendario y acotá el intervalo. Los datos cargados se conservan. Al acortar o borrar el receso, se habilitan los días que no estén suspendidos por otro motivo. El archivo ICS incluye el último día.

### Sedes y aulas satélites

Entrá en una institución y elegí **Sedes y aulas → Agregar sede o aula**. Elegí el tipo y un nombre propio de esa institución. La dirección es opcional. En la materia, abrí **Organización y horario habitual → Sede registrada**. Podés conservar el texto libre de versiones anteriores sin vincularlo al padrón. Las coincidencias de nombre por sí solas no generan vínculos.

Al editar el nombre de una sede se actualizan las materias abiertas que la usan. Las cerradas conservan el nombre del cierre. **Desactivar** retira la sede del alta de nuevas materias y conserva las vinculaciones anteriores. Podés reactivarla en el mismo padrón. Cuando dupliques una cursada, revisá la sede si estaba inactiva.

## 3. Alumnos, ficha y condiciones

Entrá en **Alumnos → Agregar** para escribir apellido, nombre, DNI, legajo, contacto y observaciones. El legajo puede quedar vacío. Para homónimos usá identificadores distintos. Guardá el DNI como texto en las planillas para preservar ceros iniciales. Registrá fecha de inscripción, división, comisión y situación. Para una baja conservá el historial usando la situación correspondiente. Podés marcar varios alumnos y elegir **Modificar seleccionados**.

Buscá por nombre o identificador. Ordená por apellido, nombre, legajo o DNI, y filtrá por situación. La ficha reúne datos personales, lista por fecha, notas, promedio, alertas, recuperatorios, requisitos, observaciones e intervenciones. Las notas con cambios conservan valores previos. La información ausente se presenta como **Sin registros** o **Sin notas**.

En **Condiciones** revisá la sugerencia y sus requisitos. Registrá la decisión docente en la ficha. Cuando modifiques una condición registrada, justificá la corrección. Revisá la normativa institucional vigente antes de usar ese dato en un acta. Una alerta es una ayuda para revisar el caso.

Para compartir una copia individual, elegí **Informe para estudiante**, revisá el destinatario, las calificaciones y los avisos marcados como visibles. Descargá el HTML individual o imprimí esa vista como PDF. Nunca compartas el respaldo, la ficha docente completa, el tablero o el Excel del curso con un alumno. El archivo descargado se puede reenviar y no se revoca automáticamente.

### Trayectoria y cambio de comisión

En **Alumnos → Ficha → Ver trayectoria** se muestran las cursadas de la misma institución, incluidas las archivadas. Se exige nombre coincidente y DNI coincidente, o el mismo legajo cuando ambos registros carecen de DNI. Se conservan los ceros iniciales. Si falta la identificación o hay una contradicción, se limita la vista a la inscripción actual. Las barras muestran asistencia y promedio en la escala de cada materia. Abrí **Evaluaciones y recuperatorios** para ver notas y correcciones. La fecha de carga puede diferir de la del examen. La vista de trayectoria es privada y queda fuera del informe individual.

Para pasar a otra división o comisión, creá antes la otra cursada en la misma institución, con igual materia, carrera, curso, año de inicio, régimen y cuatrimestre. Indicá comisiones o divisiones distintas. Desde la ficha activa tocá **Cambiar de comisión**. Revisá el destino, indicá la fecha efectiva dentro de ambas cursadas y el motivo. Marcá la confirmación y seleccioná **Confirmar traslado**. Una asistencia ya tomada en origen desde la fecha elegida, un movimiento posterior o un duplicado en destino bloquean la operación.

La inscripción de origen pasa a **Traslado**. Las listas anteriores y sus notas permanecen allí. En destino aparece una inscripción nueva con identidad y contacto. Verificá las dos fichas antes de cargar notas. Las observaciones, condiciones y notas no se copian.

### Mesas de examen

En **Alumnos → Ficha individual → Mesas de examen**, tocá **Registrar examen**. Indicá el día en que se rindió, la mesa o llamado y el resultado. Podés anotar el acta o folio. Para una nota numérica elegí **Calificado**. Se admite el cero y la coma decimal. Para registrar una ausencia elegí **Ausente** y dejá la nota sin valor. Usá Calendario para fechas futuras.

Para dos llamados en la misma fecha usá nombres distintos. **Corregir** y **Anular** piden motivo y conservan el antecedente. Se mantiene la escala vigente al registrar ese examen. Una cursada archivada requiere reapertura antes de editar. Las mesas quedan en la ficha y la trayectoria docentes, separadas de las calificaciones del período. Si corresponde computar un final en el promedio, cargalo una sola vez en Calificaciones.

El informe individual destinado al estudiante omite las actas y los antecedentes internos. Para conservarlos, usá la copia completa o el respaldo de la materia. No se envían preguntas ni se reciben respuestas por internet.

## 4. Asistencia

**Volver a la lista después de cerrar AulaDoc**

En Inicio tocá **Ver última lista**. El acceso indica escuela, materia y fecha. Si acabás de corregir una lista atrasada, se abre esa clase. Sin una referencia previa (por ejemplo, al restaurar una copia) se ofrece la fecha de clase más reciente. Si varias listas cambiaron juntas, se elige la de fecha más reciente entre las modificadas.

La consulta muestra presente, ausente, tardanza, justificada o sin registro por alumno. Permite buscar por apellido o nombre y filtrar por estado. Las marcas se mantienen al consultar. Para modificarlas en una cursada abierta, elegí **Editar esta lista** y guardá la corrección.

Para otra fecha, elegí **Historial de asistencia** de esa materia y **Ver lista**. Al volver a iniciar, **Retomar consulta** recuerda otra lista revisada mientras no haya cambiado la revisión de la base. El inicio evita exhibir nombres de alumnos. Si el navegador impide guardar preferencias, el historial sigue disponible.

**Tomar lista**

1. Abrí **Asistencia → Tomar lista**. Verificá fecha y padrón antes de marcar. La lista nueva propone presentes. Para una fecha atrasada, seleccioná el día. Si ya existe, se precargan sus estados. En Historial podés corregirla.
2. Marcá P, A, J o T. Usá las acciones masivas si corresponde. Revisá los casos individuales antes de guardar. Una fecha futura o suspendida se bloquea. Fuera de los días habituales se pide confirmar la excepción.
3. En **Grilla editable** corregí varias clases existentes. Los cambios continúan entre páginas y búsquedas hasta guardar. Cambiar de módulo sin guardar descarta el borrador. **Informe por fechas** permite elegir alumno y rango. Los cuatrimestres propuestos son orientativos. Ajustá las fechas a la institución.

| Estado | Crédito inicial | Ajuste |
| --- | --- | --- |
| P · Presente | 1 | Completo |
| A · Ausente | 0 | Sin crédito |
| J · Justificada | 0 | En Reglas podés elegir 0, 0,5 o 1 |
| T · Tardanza | 1 | Conserva la letra T y admite 0, 0,5 o 1 |

El porcentaje usa el crédito acumulado dividido por los estados efectivamente cargados. Una asistencia vacía queda pendiente. Con P, A, J y T una vez cada uno y créditos iniciales, el resultado es 50 %. Si J y T valen media presencia, también da 50 %. El margen para nuevas faltas resta las ausencias equivalentes al máximo del calendario. Se toma la parte entera del resultado y se limita a las clases previstas sin marca del alumno. La cifra puede cambiar con el calendario, las excepciones, las altas tardías y las reglas. No determina por sí sola la regularidad.

En **Materia → Reglas → Cálculo de asistencia y faltas** podés mantener **Cursada completa** o elegir **Desde la inscripción individual**. Con esta última opción la fecha de inscripción fija el primer día computable. Si falta, rige el inicio de la materia. Los estados anteriores siguen en la lista histórica y la ficha muestra cuántos quedaron fuera del cálculo. El resumen, la ficha y el Excel usan la misma base. Por ejemplo, con tres clases computables, mínimo del 50 %, una J que vale 1 y una T que vale 0,5, el alumno registra 75 % y puede faltar a la clase restante. Verificá el criterio con tu institución.

## 5. Calificaciones

Configurá primero la escala. El máximo queda protegido una vez cargadas notas. En **Configurar evaluaciones** definí nombre, tipo, peso, obligatoriedad, si es trabajo práctico, relación con la evaluación original y criterios de rúbrica. Se admiten evaluaciones personalizadas.

- Al girar el celular, la grilla vuelve a mostrar el campo en el que estabas escribiendo. Usá las flechas de la grilla para moverte por columnas. En PC podés usar **Alt + flechas**. Guardá los cambios antes de salir.
- **Guardar y seguir cargando** conserva el flujo. **Guardar y volver** sale de la carga. Para corregir una nota, usá la ficha o la grilla.
- **Resultado sin nota** registra situaciones como ausente, pendiente o un nivel cualitativo. El cero numérico es una calificación real. La rúbrica permite introducir valores por criterio y revisar la nota antes de guardar.
- El promedio ponderado usa los pesos de evaluaciones con nota y peso positivo. Un recuperatorio se agrupa con su original según la regla elegida. Se usa la mejor nota o la última recuperación con nota según el orden configurado. El promedio simple de la planilla incluye las notas numéricas registradas. Comparalos teniendo en cuenta esa diferencia. Las alertas de nota baja usan la nota efectiva del grupo. La ficha mantiene cada intento y su valor original.
- En una grilla, pegá un rectángulo desde la planilla dentro de las filas y columnas visibles. Enter baja, Mayús + Enter sube y Alt + flechas desplaza el foco. Un bloque inválido se rechaza entero. Los espacios vacíos conservan el valor guardado. Se muestran hasta 40 filas por 20 columnas. Guardá antes de salir.

**Leer la grilla desde el celular**. Cuando hay más columnas que espacio, usá las flechas sobre la tabla o deslizá dentro de ella. El indicador muestra las columnas visibles de la página. Los nombres y encabezados siguen a la vista. Podés girar el teléfono sin perder lo que escribiste. Al terminar, pulsá **Guardar cambios** antes de salir.

**Copiar una grilla de notas o asistencia.** Tocá **Seleccionar bloque**, marcá la primera esquina y la opuesta y usá **Copiar bloque**. En PC también podés seleccionar con Mayús y flechas y copiar con Ctrl+C o Cmd+C. Si el navegador restringe el portapapeles, copiá el texto seleccionado que aparece debajo del botón. Se copian los valores visibles, incluidos ceros y huecos. Se omiten las cabeceras y los nombres. Cambiar la página o filtrar cancela la selección. Copiar conserva los cambios en borrador hasta pulsar **Guardar cambios**.

## 6. Planificación y libro de temas

Creá unidades con objetivos y contenidos, fecha prevista, horas cátedra, actividades, evaluaciones y estado. Al cargar una clase en el libro, indicá fecha, número, contenido, actividades, modalidad, recursos, unidad y horas efectivas. El historial permite editar y consultar suspensiones. Las horas sin informar no suman tiempo. Verificá el avance real antes de marcar la unidad completada.

Con **Inicio previsto** y **Fecha objetivo**, AulaDoc reparte las horas de la unidad por igual entre los días de cursada del intervalo, descontando suspensiones. Compara las horas previstas al cierre de ayer con las registradas hasta hoy en clases vinculadas. Con 8 horas en cuatro encuentros y dos ya transcurridos, espera 4 horas. Si cargaste 2,5, el aviso indica una diferencia de 1,5. Revisá primero si falta vincular clases o cargar horas. Sin inicio, el control de horas se hace al vencer el plazo. Una unidad completada deja de generar el aviso. El Excel incluye los valores y la diferencia.

Si se suspendió una fecha objetivo, elegí **Reprogramar por suspensión**. Revisá la próxima fecha hábil de cursada y las unidades seleccionadas. Las unidades completadas se conservan. Si falta tiempo al final del período, corregí la planificación manualmente. Para una copia, imprimí el libro o exportá el Excel de planificación.

En **Historial** de asistencia o de libro, **Revisar libro y listas** compara las fechas de la materia. **Completar libro** abre una clase con la fecha de la lista. **Preparar lista** abre la toma de asistencia para el día de la clase. Revisá cada marca antes de guardar. La consulta por sí sola no registra presencias ni contenidos. Los días suspendidos sin actividad no generan diferencias. Un conflicto con una suspensión se revisa en el calendario. La RC2 admite una sola jornada por día y materia.

## 7. Trabajo semanal y seguimiento

### Semáforos y seguimiento de cohortes

Abrí **Materia → Reglas → Semáforos del tablero**. Completá los dos límites de cada indicador que quieras usar. Dejá el par vacío para desactivarlo. Inscripciones, asistencia, promedio y avance usan mínimos. Condiciones sin confirmar, bajas y alertas usan máximos. Con mínimos de asistencia de 80 y 70, un 80 queda en rango, un 70 genera atención y un 69 se considera crítico. El promedio se expresa como porcentaje de la escala. Las etiquetas se guardan en el Excel del tablero. Estos indicadores no deciden la condición del alumno.

En **Tablero académico**, filtrá una institución y una carrera. Abrí **Seguimiento por cohorte de ingreso** y elegí dos ciclos. Se considera ingreso el primer año en los padrones disponibles. Varias materias de un estudiante cuentan una sola vez. El cálculo incluye las materias archivadas y excluye identificaciones contradictorias o ausentes. Si los padrones históricos están incompletos, también lo estará el análisis. Una persona sin reinscripción observada pudo egresar o cambiar de carrera. **Excel de la cohorte** contiene indicadores agrupados, sin datos de identificación personal.

| Acceso | Uso |
| --- | --- |
| Horario semanal | Filtrá ciclo y cuatrimestre. Agregá materias, consulta, bedelía u otros cargos. Indicá días, vigencia y horarios. Revisá superposiciones. Una fecha de referencia muestra la semana efectiva con excepciones. |
| Calendario general | Creá, editá o eliminá eventos y asignales alcance. Consultá día, semana o mes. Descargá el ICS de un evento para llevarlo a otro calendario. Verificá sus alarmas en destino. |
| Tareas | Indicá responsable, materia o institución, prioridad, vencimiento y recordatorio. Filtrá pendientes o vencidas. Podés reabrir una tarea completada. |
| Archivos y Biblioteca | Agregá un enlace de programa, DCP, bibliografía u otro material, y opcionalmente una unidad. Buscalo en Biblioteca. La copia conserva el enlace y sus datos. El archivo de destino requiere sus propios permisos y conexión. |
| Comunicaciones | Elegí destinatario individual o curso, plantilla, canal, motivo y fecha. Copiá el borrador. Marcá manualmente el envío después de hacerlo. Los avisos visibles para el alumno pueden aparecer en el informe individual. |
| Tablero y Alertas | Filtrá por institución, carrera, ciclo y materia. Las inscripciones pueden contar varias veces a la misma persona. Revisá ausencias, riesgo, requisitos, tareas, planificación y bajas. Guardá una revisión de alertas para compararla después. |

En **Tablero**, tocá cualquiera de los ocho indicadores para ver los casos que componen el total. Desde el detalle podés abrir la ficha, la institución, la materia o el libro. El detalle de tareas muestra responsables y vencimientos.

En **Resumen por materia**, las pantallas angostas muestran una ficha por cursada. **Abrir** lleva a la materia y **Detalle** muestra sus alertas. Cuando hay espacio, los mismos datos aparecen en una tabla de ocho columnas. Al girar la pantalla se conservan los filtros. Si todavía no tomaste lista ni cargaste notas, se lee **Sin registros** y **Sin notas**. Un porcentaje o una nota de cero se muestran con el número.

En el celular, **Comparar períodos** muestra el nombre del indicador encima de los valores A, B y B − A. Si vas a imprimir el tablero, desplegá las secciones adicionales que quieras incluir antes de elegir **Imprimir / PDF**.

En **Comparar períodos**, elegí A y B. Se conservan la institución y carrera filtradas. Podés comparar ciclos de inicio, materias declaradas cuatrimestrales o cursos concretos, incluso archivados. Las materias anuales se incluyen en su ciclo completo. Cada inscripción con datos tiene igual peso. El informe calcula B menos A. Si la asistencia pasa de 70 % a 80 %, la diferencia es +10 puntos porcentuales. Un guion indica que falta información o que las escalas de notas difieren. Un cero sí cuenta. **Excel comparativo** guarda resultados y criterios sin nombres de alumnos. Los totales permiten comparar cursos, sin inferir que dos inscripciones sean la misma persona.

Los recordatorios se consultan dentro de la aplicación. El funcionamiento con la app cerrada depende de un calendario externo y del dispositivo.

### Mover una clase o un turno por única vez

1. Abrí el horario habitual y elegí **Reprogramar** en el bloque. Para un cargo anual que se extienda al año siguiente, indicá el ciclo de inicio y ambas fechas de vigencia.
2. Indicá el día original, la nueva fecha, la hora de inicio y fin y el motivo. Podés partir de una clase suspendida. El destino tiene que estar habilitado y libre. Si hay una lista o una clase cargada en alguna de esas fechas, la aplicación protege ese registro e impide el cambio.
3. Elegí **Guardar cambio**. Consultá la semana efectiva, la agenda y la hoja **Reprogramaciones** del Excel de horarios. La semana habitual y las demás fechas se conservan. Revisá aparte la planificación, el libro y las listas.
4. Para deshacerlo, abrí **Revisar cambio** en la semana efectiva o **Reprogramar** en el bloque original. En el historial usá **Anular cambio**. Si el día original estaba suspendido, sigue suspendido.

### Consultar un archivo del dispositivo

En **Biblioteca** o en **Archivos** de una materia, elegí **Ver archivo local**. Se admiten TXT, MD y CSV en UTF-8 de hasta 512 KB e imágenes PNG o JPEG de hasta 4 MB. El texto se muestra tal como está escrito. Podés leerlo sin conexión. Al cerrar, para volver a verlo tendrás que elegir el archivo otra vez. Conservá el original por separado. La vista no sube el archivo, no lo adjunta a la materia ni lo incorpora al respaldo. Para PDF y Word usá el lector habitual del dispositivo.

## 8. Importar y exportar

1. Descargá la **Plantilla** del módulo. También podés pegar un padrón con una fila por alumno y columnas separadas por tabulador en el orden nombre completo, legajo, DNI y correo. Usá comas entre apellido y nombres para evitar ambigüedades.
2. En **Importar Excel / CSV** seleccioná un archivo de confianza de hasta 5 MB. Elegí hoja y fila de encabezados. Revisá las letras y ejemplos de columnas. Para asistencia matricial usá DNI y fechas por columna. Para calificaciones, una columna por evaluación. También se admiten registros individuales.
3. Confirmá la identificación y el año de las fechas incompletas. Conservá la equivalencia T si querés distinguir las tardanzas. Revisá el resumen de nuevos, repetidos, actualizaciones y errores. Corregí en la vista previa o en el original. Si indicás actualizar por DNI o legajo, se vuelve a pedir confirmación. Nunca infieras la identidad de un homónimo por posición de fila.
4. Una nota o asistencia contradictoria requiere revisar el registro existente. Si hay errores, el lote entero queda sin aplicar. Una referencia como **Celda Excel C7** identifica la columna C y la fila 7 originales aunque la hoja empiece más abajo o tenga filas vacías. En la vista de corrección revisá la referencia junto a cada campo. En los bloques pegados se muestra el número de registro. Confirmá solo con cero errores. Comprobá una ficha y los totales del resumen.
5. **Exportar informes** genera planillas de trabajo. Los informes generales permiten seleccionar módulos y alcance. Si no hay materias o Excel está indisponible, el formulario conserva la selección y muestra el motivo hasta que se cierre. Horarios, agenda, tareas, tablero y planificación tienen su propia descarga. Para guardar PDF elegí Imprimir y el destino PDF del sistema. Para trasladar todos los datos operativos usá un JSON completo. Una planilla de trabajo puede omitir vínculos o metadatos internos.

### Transferir un módulo en JSON

**Exportar JSON** y **Importar JSON** operan sobre el módulo de la materia. Para notas y asistencia, el padrón de destino debe estar cargado. Se controla que nombre, DNI y legajo no se contradigan y que dos personas de origen no terminen asignadas a la misma inscripción. Un conflicto de identidad, una asistencia distinta o una nota distinta detienen el lote completo e indican el registro. Revisá el origen y las grillas. Los valores idénticos se omiten.

El libro conserva actividades, horas, recursos y modalidad. Si había una unidad vinculada debe existir en destino con el mismo identificador compatible o con nombre único. Importar el padrón agrega datos personales, sin trasladar la trayectoria completa. Usá **Respaldar materia** o una copia completa para recuperar el histórico. Los JSON contienen datos identificatorios y requieren resguardo.

## 9. Respaldos y recuperación

- **Respaldo** solicita una contraseña en el perfil privado. En el espacio sin cifrar ofrece un JSON completo legible con confirmación. En **Respaldos locales → Descargar con contraseña** usá una frase de al menos 12 caracteres. Guardala aparte. No existe recuperación de clave. Protegé también las descargas antiguas.
- **Crear copia local** guarda una instantánea en el mismo navegador. **Política de copias** conserva entre 1 y 90 días de actividad, 14 inicialmente. Se actualiza al guardar cambios. Se conservan hasta 10 instantáneas manuales y 10 anteriores a restauraciones, además del estado inicial y la revisión anterior.
- **Respaldar institución** y **Respaldar materia** generan JSON parciales. Para protegerlos, elegí **Respaldo cifrado** en la institución o materia. Al restaurarlos se agregan registros nuevos y se conservan los existentes. Si un identificador corresponde a otro alumno o materia, revisá la copia antes de seguir.
- En **Restaurar** elegí el archivo, ingresá la contraseña si corresponde, compará las cantidades y confirmá. Una copia completa reemplaza la base operativa. Con **Recuperar último cambio** revisá la versión inmediata anterior antes de aceptarla. Guardá antes una copia externa del estado vigente.
- **Papelera** conserva los 100 grupos ordinarios más recientes. Las eliminaciones de alumnos, notas, listas y mensajes individuales quedan además protegidas de esa limpieza. Tocá **Solo protegidos** para encontrarlas. La protección es local y no recupera grupos ya depurados en versiones anteriores. Recuperá el grupo completo para mantener relaciones. Los conflictos con ediciones posteriores se bloquean. **Historial de cambios** conserva un resumen local. El JSON completo incluye los datos de trabajo y sus historiales internos. Las instantáneas, la papelera y el historial técnico de IndexedDB quedan en el dispositivo.
- Si aparece un aviso de otra pestaña, preservá cualquier texto sin guardar y recargá. Si hay un error de almacenamiento o una base dañada, evitá borrar el navegador. Descargá el original y revisá los respaldos. Si la versión del esquema es más nueva, usá la versión compatible.

**Antes de cambiar de PC o celular**, descargá la copia protegida, abrila en un perfil de prueba y compará alumnos, fechas, notas y documentos. Cada equipo trabaja por separado. Para esta candidata seguí usando datos ficticios.

## 10. Cierre de año

Una materia cerrada conserva sus registros. Si una copia parcial cambia una cursada archivada, la operación se detiene completa. Para corregir el histórico, reabrí esa cursada, revisá el motivo y repetí la operación. Ante un feriado o receso que afecte una clase de una materia cerrada, elegí solo las materias abiertas que correspondan. La restauración completa confirmada sí reemplaza la base, incluidos los ciclos cerrados.

Descargá una copia completa y el informe de cierre. En la institución abrí **Ciclos lectivos**, seleccioná año de inicio y materias, explicá el motivo y confirmá. La app toma una copia local previa. Para reabrir, repetí el flujo con la opción de reapertura. También hay un archivo individual por materia. **Nueva cursada** reutiliza configuración, evaluaciones, unidades, enlaces y, si lo elegís, horarios. Revisá fechas y vigencias. Las unidades empiezan pendientes, sin arrastrar alumnos, notas, listas ni comunicaciones.

## Antes de descargar o abrir un archivo

**Respaldo** en el espacio original genera una copia completa legible. En el perfil privado pide una contraseña propia para el archivo. El aviso de JSON sin cifrar permite cancelar la descarga. Para guardar una copia completa con contraseña, usá **Respaldos locales → Descargar con contraseña**. Guardá la contraseña por separado. El archivo protegido no cifra lo que ya está en el navegador. Las copias parciales sin contraseña y los archivos para planillas siguen siendo legibles.

Si el respaldo figura como incompleto, conservá el archivo y buscá otra copia verificada. Si se informa contraseña incorrecta o archivo alterado, revisá la contraseña y el origen de la copia. No elimines la base actual. Comprobá cualquier restauración completa en un perfil separado y vacío.

Para importar, elegí CSV de texto o un XLSX estándar de hasta 5 MB. Si el libro es muy complejo o supera los límites, guardá una copia de la hoja necesaria en XLSX o CSV. Cambiar la extensión no convierte el archivo. Los límites internos son 1.024 entradas y 50 MiB declarados para el conjunto de archivos del XLSX.
