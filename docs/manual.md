# AulaDoc v0.7.0 RC2 · Manual docente

## 1. Instalación y primera apertura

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

## 3. Alumnos, ficha y condiciones

Entrá en **Alumnos → Agregar** para escribir apellido, nombre, DNI, legajo, contacto y observaciones. El legajo puede quedar vacío. Para homónimos usá identificadores distintos. Guardá el DNI como texto en las planillas para preservar ceros iniciales. Registrá fecha de inscripción, división, comisión y situación. Para una baja conservá el historial usando la situación correspondiente. Podés marcar varios alumnos y elegir **Modificar seleccionados**.

Buscá por nombre o identificador. Ordená por apellido, nombre, legajo o DNI, y filtrá por situación. La ficha reúne datos personales, lista por fecha, notas, promedio, alertas, recuperatorios, requisitos, observaciones e intervenciones. Las notas con cambios conservan valores previos. La información ausente se presenta como **Sin registros** o **Sin notas**.

En **Condiciones** revisá la sugerencia y sus requisitos. Registrá la decisión docente en la ficha. Cuando modifiques una condición registrada, justificá la corrección. Revisá la normativa institucional vigente antes de usar ese dato en un acta. Una alerta es una ayuda para revisar el caso.

Para compartir una copia individual, elegí **Informe para estudiante**, revisá el destinatario, las calificaciones y los avisos marcados como visibles. Descargá el HTML individual o imprimí esa vista como PDF. Nunca compartas el respaldo, la ficha docente completa, el tablero o el Excel del curso con un alumno. El archivo descargado se puede reenviar y no se revoca automáticamente.

## 4. Asistencia

1. Abrí **Asistencia → Tomar lista**. Verificá fecha y padrón antes de marcar. La lista nueva propone presentes. Para una fecha atrasada, seleccioná el día. Si ya existe, se precargan sus estados. En Historial podés corregirla.
2. Marcá P, A, J o T. Usá las acciones masivas si corresponde. Revisá los casos individuales antes de guardar. Una fecha futura o suspendida se bloquea. Fuera de los días habituales se pide confirmar la excepción.
3. En **Grilla editable** corregí varias clases existentes. Los cambios continúan entre páginas y búsquedas hasta guardar. Cambiar de módulo sin guardar descarta el borrador. **Informe por fechas** permite elegir alumno y rango. Los cuatrimestres propuestos son orientativos. Ajustá las fechas a la institución.

| Estado | Crédito inicial | Ajuste |
| --- | --- | --- |
| P · Presente | 1 | Completo |
| A · Ausente | 0 | Sin crédito |
| J · Justificada | 0 | En Reglas podés elegir 0, 0,5 o 1 |
| T · Tardanza | 1 | Conserva la letra T y admite 0, 0,5 o 1 |

El porcentaje usa el crédito acumulado dividido por los estados efectivamente cargados. Una asistencia vacía queda pendiente. Con P, A, J y T una vez cada uno y créditos iniciales, el resultado es 50 %. Si J y T valen media presencia, también da 50 %. La última falta se estima con el calendario completo menos las ausencias equivalentes acumuladas. La cifra puede cambiar con el calendario, las excepciones, las altas tardías y las reglas. No determina por sí sola la regularidad.

## 5. Calificaciones

Configurá primero la escala. El máximo queda protegido una vez cargadas notas. En **Configurar evaluaciones** definí nombre, tipo, peso, obligatoriedad, si es trabajo práctico, relación con la evaluación original y criterios de rúbrica. Se admiten evaluaciones personalizadas.

- **Guardar y seguir cargando** conserva el flujo. **Guardar y volver** sale de la carga. Para corregir una nota, usá la ficha o la grilla.
- **Resultado sin nota** registra situaciones como ausente, pendiente o un nivel cualitativo. El cero numérico es una calificación real. La rúbrica permite introducir valores por criterio y revisar la nota antes de guardar.
- El promedio ponderado usa los pesos de evaluaciones con nota y peso positivo. Un recuperatorio se agrupa con su original según la regla elegida. Se usa la mejor nota o la última recuperación con nota según el orden configurado. El promedio simple de la planilla incluye las notas numéricas registradas. Comparalos teniendo en cuenta esa diferencia.
- En una grilla, pegá un rectángulo desde la planilla dentro de las filas y columnas visibles. Enter baja, Mayús + Enter sube y Alt + flechas desplaza el foco. Un bloque inválido se rechaza entero. Los espacios vacíos conservan el valor guardado. Se muestran hasta 40 filas por 20 columnas. Guardá antes de salir.

## 6. Planificación y libro de temas

Creá unidades con objetivos y contenidos, fecha prevista, horas cátedra, actividades, evaluaciones y estado. Al cargar una clase en el libro, indicá fecha, número, contenido, actividades, modalidad, recursos, unidad y horas efectivas. El historial permite editar y consultar suspensiones. Las horas sin informar no suman tiempo. Verificá el avance real antes de marcar la unidad completada.

Si se suspendió una fecha objetivo, elegí **Reprogramar por suspensión**. Revisá la próxima fecha hábil de cursada y las unidades seleccionadas. Las unidades completadas se conservan. Si falta tiempo al final del período, corregí la planificación manualmente. Para una copia, imprimí el libro o exportá el Excel de planificación.

## 7. Trabajo semanal y seguimiento

| Acceso | Uso |
| --- | --- |
| Horario semanal | Filtrá ciclo y cuatrimestre. Agregá materias, consulta, bedelía u otros cargos. Indicá días, vigencia y horarios. Revisá superposiciones. Una fecha de referencia muestra la semana efectiva con excepciones. |
| Calendario general | Creá, editá o eliminá eventos y asignales alcance. Consultá día, semana o mes. Descargá el ICS de un evento para llevarlo a otro calendario. Verificá sus alarmas en destino. |
| Tareas | Indicá responsable, materia o institución, prioridad, vencimiento y recordatorio. Filtrá pendientes o vencidas. Podés reabrir una tarea completada. |
| Archivos y Biblioteca | Agregá un enlace de programa, DCP, bibliografía u otro material, y opcionalmente una unidad. Buscalo en Biblioteca. La copia conserva el enlace y sus datos. El archivo de destino requiere sus propios permisos y conexión. |
| Comunicaciones | Elegí destinatario individual o curso, plantilla, canal, motivo y fecha. Copiá el borrador. Marcá manualmente el envío después de hacerlo. Los avisos visibles para el alumno pueden aparecer en el informe individual. |
| Tablero y Alertas | Filtrá por institución, carrera, ciclo y materia. Las inscripciones pueden contar varias veces a la misma persona. Revisá ausencias, riesgo, requisitos, tareas, planificación y bajas. Guardá una revisión de alertas para compararla después. |

Los recordatorios se consultan dentro de la aplicación. El funcionamiento con la app cerrada depende de un calendario externo y del dispositivo.

## 8. Importar y exportar

1. Descargá la **Plantilla** del módulo. También podés pegar un padrón con una fila por alumno y columnas separadas por tabulador en el orden nombre completo, legajo, DNI y correo. Usá comas entre apellido y nombres para evitar ambigüedades.
2. En **Importar Excel / CSV** seleccioná un archivo de confianza de hasta 5 MB. Elegí hoja y fila de encabezados. Revisá las letras y ejemplos de columnas. Para asistencia matricial usá DNI y fechas por columna. Para calificaciones, una columna por evaluación. También se admiten registros individuales.
3. Confirmá la identificación y el año de las fechas incompletas. Conservá la equivalencia T si querés distinguir las tardanzas. Revisá el resumen de nuevos, repetidos, actualizaciones y errores. Corregí en la vista previa o en el original. Si indicás actualizar por DNI o legajo, se vuelve a pedir confirmación. Nunca infieras la identidad de un homónimo por posición de fila.
4. Una nota o asistencia contradictoria requiere revisar el registro existente. Si hay errores, el lote entero queda sin aplicar. Confirmá solo con cero errores. Comprobá una ficha y los totales del resumen.
5. **Exportar informes** genera planillas de trabajo. Los informes generales permiten seleccionar módulos y alcance. Si no hay materias o Excel está indisponible, el formulario conserva la selección y muestra el motivo hasta que se cierre. Horarios, agenda, tareas, tablero y planificación tienen su propia descarga. Para guardar PDF elegí Imprimir y el destino PDF del sistema. Para trasladar todos los datos operativos usá un JSON completo. Una planilla de trabajo puede omitir vínculos o metadatos internos.

## 9. Respaldos y recuperación

- **Backup** descarga un JSON completo en claro. En **Respaldos locales → Descargar con contraseña** usá una frase de al menos 12 caracteres. Guardala aparte. No existe recuperación de clave. Protegé también las descargas antiguas.
- **Crear copia local** guarda una instantánea en el mismo navegador. **Política de copias** conserva entre 1 y 90 días de actividad, 14 inicialmente. Se actualiza al guardar cambios. Se conservan hasta 10 instantáneas manuales y 10 anteriores a restauraciones, además del estado inicial y la revisión anterior.
- **Respaldar institución** y **Respaldar materia** generan JSON parciales. Al restaurarlos se agregan registros nuevos y se conservan los existentes. Si un identificador corresponde a otro alumno o materia, revisá la copia antes de seguir.
- En **Restaurar** elegí el archivo, ingresá la contraseña si corresponde, compará las cantidades y confirmá. Una copia completa reemplaza la base operativa. Con **Recuperar último cambio** revisá la versión inmediata anterior antes de aceptarla. Guardá antes una copia externa del estado vigente.
- **Papelera** conserva hasta 100 grupos. Recuperá el grupo completo para mantener relaciones. Los conflictos con ediciones posteriores se bloquean. **Historial de cambios** conserva un resumen local. El JSON completo incluye los datos de trabajo y sus historiales internos. Las instantáneas, la papelera y el historial técnico de IndexedDB quedan en el dispositivo.
- Si aparece un aviso de otra pestaña, preservá cualquier texto sin guardar y recargá. Si hay un error de almacenamiento o una base dañada, evitá borrar el navegador. Descargá el original y revisá los respaldos. Si la versión del esquema es más nueva, usá la versión compatible.

**Antes de cambiar de PC o celular**, descargá la copia protegida, abrila en un perfil de prueba y compará alumnos, fechas, notas y documentos. Cada equipo trabaja por separado. Para esta candidata seguí usando datos ficticios.

## 10. Cierre de año

Descargá una copia completa y el informe de cierre. En la institución abrí **Ciclos lectivos**, seleccioná año de inicio y materias, explicá el motivo y confirmá. La app toma una copia local previa. Para reabrir, repetí el flujo con la opción de reapertura. También hay un archivo individual por materia. **Nueva cursada** reutiliza configuración, evaluaciones, unidades, enlaces y, si lo elegís, horarios. Revisá fechas y vigencias. Las unidades empiezan pendientes, sin arrastrar alumnos, notas, listas ni comunicaciones.
