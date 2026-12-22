# AulaDoc · Informe de consolidación v0.7.0 RC2

> **22/12/2026 · Edición docente privada, RC2.** [Primer uso, validación y límites](inicio-docente.md) · [Guía de uso](uso-22dic.md). El ensayo guiado y la versión pública siguen separados. Las evidencias anteriores corresponden al corte indicado en cada sección.

**Fecha de corte** · 16 de diciembre de 2026
**Resultado** · Candidata funcional para pruebas con datos ficticios en [dev-v070](https://github.com/ppdperez-hue/Auladoc/tree/dev-v070). La rama de producción conserva [v0.6.8.9](https://github.com/ppdperez-hue/Auladoc/commit/3d8107f8120794a9fa94e5fd35589602d024ce52). La copia de ensayo es privada y está separada de producción.

[Manual e instalación](manual.md) · [Pruebas físicas](pruebas-manuales.md) · [Matriz de 600 requisitos](registro-maestro.md) · [Arquitectura y reversión](arquitectura.md) · [Protección de datos](seguridad.md) · [Piloto institucional](sync-design.md)

## Ampliación del 16 de diciembre

El último cambio verificado de partida fue [695a774](https://github.com/ppdperez-hue/Auladoc/commit/695a7749dce2057bec9c60b5e52a29dbdaba662d). El [anexo al registro](ampliacion.md) conserva los 13 bloques de la ampliación, los acuerdos generales y las condiciones de cierre. Las 684 entradas se separan en 470 criterios propios, 142 referencias, 52 reglas y 20 prioridades. Se acreditan 17 de los 470 criterios adicionales (3,6 %). Hay 127 parciales, 299 pendientes, 16 controles físicos y 11 dependencias externas. La tabla de la sección 1 corresponde solo a la base original de 600 requisitos.

El nuevo [control defensivo](revision-seguridad.md) cubre advertencias de exportación sin cifrar, validación preliminar de copias y planillas, la política de contenido del rescate y la comprobación del [inventario](componentes.cdx.json). Se mantiene la versión local de SheetJS y no se agregan dependencias. No hay dictamen jurídico ni validación para datos personales reales.

Se probó la actualización desde 695a774 con respaldo previo, la recarga, la reversión y el regreso a la revisión de seguridad, con el servidor apagado. La base de ejemplo permaneció idéntica en Chromium, Firefox y WebKit. El HTML portátil recuperó la copia anterior y completó el recorrido de tablero, ficha, sede y mesa sin solicitudes HTTP en los tres motores. Se compararon 12 anchos de pantalla y se rechazaron cambios de una materia cerrada también con almacenamiento temporal. Estas observaciones corresponden a un entorno automatizado.

Quedan pendientes las [pruebas físicas y de usabilidad](pruebas-ampliacion.md). Las propuestas de escritorio modular, interfaz contextual, paletas y animaciones están registradas. No hay evidencia de que ya se puedan seleccionar, de cumplimiento global de WCAG 2.2 AA ni de nuevos resultados de consumo de energía. Se conservan las mediciones de rendimiento anteriores con sus revisiones de origen.

## 1. Decisión de entrega

Es posible probar el circuito docente completo con una base local de ejemplo, instalarlo en navegadores compatibles, apagar el servidor local, registrar cambios, consultar una ficha y recuperar una copia. Las cuentas temporales y los conflictos entre dos sesiones se ensayan en un proceso separado. Los datos de la PWA personal quedan en el dispositivo. Para pasar a uso real faltan las verificaciones físicas y de protección de datos descritas más abajo.

| Estado del registro | Cantidad |
| --- | ---: |
| Implementado y verificado en el alcance indicado | 533 |
| Implementado pendiente de prueba física | 11 |
| Pendiente de implementación o de completar la evidencia | 32 |
| Bloqueado por una dependencia externa | 19 |
| Postergado justificadamente | 5 |
| No aplicable | 0 |
| **Total** | **600** |

Esta clasificación de ingeniería combina lectura de código, ejecución de recorridos, comprobaciones de archivos y documentos técnicos. Incluye decisiones de diseño, evaluación de alternativas y procedimientos. Las 533 filas verificadas incluyen controles de distinto alcance y no representan una tasa de aptitud para publicar. Las otras 67 indican trabajo o validación pendiente. Los antecedentes H01 a H05 se conservan fuera del total.

## 2. Punto de partida y recuperación

- Se comparó el [código de producción con la rama tomada como base](https://github.com/ppdperez-hue/Auladoc/compare/3d8107f8120794a9fa94e5fd35589602d024ce52...4a649a5abe2d6609511e818ccc935b4a34b60d78). Desarrollo tenía 19 commits adicionales, 13 archivos con diferencias y ningún commit pendiente de la base estable. Se contrastaron las funciones del HTML monolítico con su separación inicial en archivos. Las diferencias centrales estaban en el guardado y las vistas de notas y asistencia.
- Se revisaron el historial disponible de AulaDoc y Gestor Docente, los antecedentes de alertas, agenda, archivos por materia y actualizaciones, el informe y el ZIP **AulaDoc-v0.7.0-RC1-portable**. La RC1 del 30/11 partía de v0.6.5. Se recuperaron sus aportes sin sustituir las mejoras posteriores. No se pudo certificar acceso a cada conversación histórica completa.
- Se conservaron las fechas locales, edición de excepciones, carga consecutiva, historial y búsqueda de alumnos. Se incorporaron el plan por unidades, alertas configurables, pegado de padrón, tablero, impresión, auditoría local, biblioteca y navegación adaptable de los antecedentes. Los borradores de evaluación online HTML permanecen fuera del producto activo.
- La versión de partida dependía de un script Excel remoto, almacenaba el documento principal en localStorage y agregaba instantáneas experimentales. Se preservan sus datos y la lectura del archivo anterior. Una versión estable de código no reemplaza una copia de los datos de cada usuario.

## 3. Cambios efectivos por fase

| Fase | Entrega implementada | Límites relevantes |
| --- | --- | --- |
| 1. Base | Evolución de los archivos existentes. Separación funcional, validadores, cola de escrituras por operación, errores visibles y entorno Playwright reproducible. | Se conservan funciones globales y manejadores heredados. |
| 2. PWA | Manifiesto, iconos, recursos esenciales locales, Excel sin conexión, búsqueda de actualizaciones, bloqueo durante carga, copia previa y selector de versión. | Faltan instalación nativa, reinicio del sistema y comportamiento con caché restringida en equipos reales. |
| 3. Datos | IndexedDB como fuente principal, versión de esquema, índices y transacciones. Copia completa o parcial, cifrado opcional, restauración validada, papelera y registro de cambios. | Las copias del mismo navegador pueden perderse con el perfil. El historial local es modificable. |
| 4. Gestión académica | Padrón y movimientos, estados P/A/J/T, grillas, notas y rúbricas, recuperatorios, ficha individual, condiciones justificadas, informes, plan y libro vinculados. Asistente XLSX/CSV y JSON con controles de identidad. | Reglas orientativas. Falta validarlas por institución, ampliar los formatos especiales y registrar varias sesiones en la misma fecha. |
| 5. Trabajo docente | Agenda por día, semana y mes, excepciones, ICS, cargos y rangos, tareas, tablero, biblioteca de enlaces, comunicaciones preparadas, reapertura, duplicación y cierre por año con respaldo. | Sin envío automático, archivos adjuntos locales ni notificaciones garantizadas con la app cerrada. |
| 6. Diseño y velocidad | Navegación lateral y móvil, contraste, foco, teclado, fechas, impresión y edición por páginas de 40 × 20. Índices de búsqueda en informes. | Sin validación humana de percepción, lector de pantalla o equipos con poco almacenamiento. |
| 7. Sincronización | Diseño de datos, permisos, análisis de opciones y prueba de reintentos, versiones, eliminaciones y conflictos. | Sin conexión remota ni cola persistente entre dispositivos. |
| 8. Instituciones | Servicio de práctica independiente, cuentas de un uso, sesiones temporales y permisos por rol. Se verificó el aislamiento de información estudiantil en el ejemplo. | SQLite efímero y una sola evaluación ficticia por inscripción. Sin padrón institucional real, alta de usuarios o portal desplegado. |
| 9. Validación | Pruebas automáticas y manuales documentadas, controles de versiones y reversión. | La rama de uso habitual queda fuera de los cambios. Publicación de v1.0 pendiente. |

## 4. Resultados reproducibles

| Revisión | Resultado y evidencia |
| --- | --- |
| Desarrollo previo | Una ejecución anterior falló durante la instalación del navegador. En la [ejecución 49204927030](https://github.com/ppdperez-hue/Auladoc/actions/runs/49204927030) también se identificó la interrupción de la recarga sin conexión. |
| [d541a77](https://github.com/ppdperez-hue/Auladoc/commit/d541a77c08a3a585befd8fa8aa40dcde0dd66e3e) | 112 casos locales superados. La [ejecución remota](https://github.com/ppdperez-hue/Auladoc/actions/runs/49208172648) falló al iniciar Firefox en el contenedor. Se corrigió el directorio de usuario sin omitir ese motor. |
| [e5f4b2c](https://github.com/ppdperez-hue/Auladoc/commit/e5f4b2cf11b7f4a6d75b0c5516ba1acec6e63616) | [120 de 120](https://github.com/ppdperez-hue/Auladoc/actions/runs/49208639505) en cuatro perfiles. |
| [fccb6cc](https://github.com/ppdperez-hue/Auladoc/commit/fccb6cc5c1bb5c3b6dfdb30e12cc37c10fd916e8) | [164 de 164](https://github.com/ppdperez-hue/Auladoc/actions/runs/49210298593). Se reproducen también localmente. |
| [7015315](https://github.com/ppdperez-hue/Auladoc/commit/70153150f0adc4d3365e573d7323d4a576ee89db) | [196 pruebas de navegador y 10 de Node aprobadas](https://github.com/ppdperez-hue/Auladoc/actions/runs/49257972260). Primera línea de referencia del piloto y la aplicación dividida en módulos. |
| Documentación y cobertura adicional | Se agregaron cuatro recorridos de catálogo que pasaron inicialmente en Chromium. Esa revisión incluía 53 escenarios de navegador en cuatro perfiles y 10 controles de Node. |
| [d3fda44](https://github.com/ppdperez-hue/Auladoc/commit/d3fda44444520470026372f98bf3d48a97b2b624) | [227 de 232 en navegadores](https://github.com/ppdperez-hue/Auladoc/actions/runs/49271512817). El aviso de exportación quedaba oculto y en WebKit la guía podía sustituir el botón durante la pulsación. |
| [cc09201](https://github.com/ppdperez-hue/Auladoc/commit/cc09201f0b49292f8cc80577f0e396b8de5528af) | [232 pruebas de navegador y 10 unitarias aprobadas](https://github.com/ppdperez-hue/Auladoc/actions/runs/49351191960). Se conserva el aviso del formulario abierto y se actualiza el estado sin reemplazar el control. |
| [9852f8d](https://github.com/ppdperez-hue/Auladoc/commit/9852f8d9e2de1c73af8a047123da4886cda0ef55) | [284 pruebas de navegador y 11 unitarias aprobadas](https://github.com/ppdperez-hue/Auladoc/actions/runs/49354447129). En el ensayo físico se detectó la compresión del tablero en vertical. |
| [4ed9eba](https://github.com/ppdperez-hue/Auladoc/commit/4ed9ebab4b5ca121d48dc782383292d030c77684) · Tablero en celular | [292 pruebas de navegador y 11 unitarias aprobadas](https://github.com/ppdperez-hue/Auladoc/actions/runs/49449570639). La comprobación física sigue abierta. |
| [a94a920](https://github.com/ppdperez-hue/Auladoc/commit/a94a920c28c81d8011713655663366c3a337cc4a) · Reapertura | [300 pruebas de navegador y 11 unitarias aprobadas](https://github.com/ppdperez-hue/Auladoc/actions/runs/49553519567). 44 pruebas específicas de PWA y ensayo aprobadas localmente en cuatro perfiles. En tres motores se verificó además la transición desde 4ed9eba, con respaldo previo, reversión y vuelta a la nueva versión sin servidor. Los datos sintéticos coincidieron en cada etapa. |
| [d496c27](https://github.com/ppdperez-hue/Auladoc/commit/d496c27440ddad6bad53c65bf41664ab05b09f4a) · Grillas y formularios | [312 pruebas de navegador y 11 unitarias aprobadas](https://github.com/ppdperez-hue/Auladoc/actions/runs/49554561353). |
| [d1d8daa](https://github.com/ppdperez-hue/Auladoc/commit/d1d8daae7f4374cc59dc751b29c508a8a6c87feb) · Seguimiento y datos | [348 pruebas de navegador y 11 unitarias aprobadas](https://github.com/ppdperez-hue/Auladoc/actions/runs/49556420836). |
| [f83efba](https://github.com/ppdperez-hue/Auladoc/commit/f83efbae65980e4aae9059e8c54204505f17b661) · Horarios y archivos | [372 pruebas de navegador y 11 unitarias aprobadas](https://github.com/ppdperez-hue/Auladoc/actions/runs/49558465764). |
| [84bd18f](https://github.com/ppdperez-hue/Auladoc/commit/84bd18f5c3b1e7d5b5cbeef9c740ff243b4c8b8f) · Cierre y restauración | [388 pruebas de navegador y 11 unitarias aprobadas](https://github.com/ppdperez-hue/Auladoc/actions/runs/49690598774). |
| [ad9a5e5](https://github.com/ppdperez-hue/Auladoc/commit/ad9a5e56211f38d721307aff11b509628a742acf) · Sedes, mesas, JSON e históricos | [435 de 436 en navegadores y 11 unitarias aprobadas](https://github.com/ppdperez-hue/Auladoc/actions/runs/49692429746). Falló el control del foco al retroceder en Firefox. |
| [695a774](https://github.com/ppdperez-hue/Auladoc/commit/695a7749dce2057bec9c60b5e52a29dbdaba662d) · Foco y piloto | [452 pruebas de navegador y 12 unitarias aprobadas](https://github.com/ppdperez-hue/Auladoc/actions/runs/49694465265). |
| [5f966dc](https://github.com/ppdperez-hue/Auladoc/commit/5f966dc8f1c6c57ba217221c12e24da17cb4c1f3) · Archivos e inventario | [Ejecución de protección, regresión y controles del inventario](https://github.com/ppdperez-hue/Auladoc/actions/runs/49772118554). |
| Registro ampliado | [Resultados por revisión de dev-v070](https://github.com/ppdperez-hue/Auladoc/actions?query=branch%3Adev-v070). La comprobación del registro se ejecuta junto con la batería, con un control adicional de identificadores y recuentos. |

Las cifras de distintas revisiones son acumulativas en cobertura y no deben sumarse. Los perfiles son Chromium, Firefox, WebKit y Chromium táctil de 360 × 800. Se usó configuración regional española de Argentina y zona horaria de Mendoza. Ver [configuración](../playwright.config.js), [workflow](../.github/workflows/test.yml) y [controles estáticos](../scripts/check.mjs). El workflow usa Node 22, contenedor Playwright fijado, instalación a partir del lock y cero reintentos.

### Pruebas complementarias del 15/12

- En la prueba local de cinco ciclos, dos inicios de Firefox excedieron los cinco segundos destinados a esperar la migración. La captura mostraba la pantalla de inicio. Se reservan hasta 15 segundos solo para esa primera carga de gran volumen. Se comparan además las 1.000 matrículas y 60.000 marcas con el original. En cuatro repeticiones los tiempos medidos desde la preparación del navegador hasta la apertura fueron de 2.486 a 8.061 ms. La espera normal sigue en cinco segundos.
- El fallo de foco de Firefox fue intermitente. En una prueba adicional se reprodujo una pérdida de visibilidad al pasar de 900 a 320 px en los tres motores. Se reposiciona la celda al cambiar el ancho y al completar el desplazamiento del navegador. La prueba conserva la nota del borrador y revisa ambos cambios de orientación.
- En el simulador aislado se prueba la reanudación de cambios cifrados, la separación entre docentes, la respuesta perdida, la retirada de nota, los conflictos simultáneos y el rechazo de un lote alterado. El simulador sigue excluido de la PWA.

### Revisión visual del 15/12

Se reprodujeron cortes de fechas, del título Comunicaciones y de palabras como Recuperatorio en 320 a 390 px. La grilla reserva columnas enteras y mantiene el foco delante de la columna fija. Se corrigió un ciclo de redimensionamiento en WebKit. La prueba [layout](../tests/layout.spec.js) recorre 57 vistas y formularios a 320 y 1280 px en cuatro perfiles, y mide cortes de palabras en ocho vistas a cinco anchos y con texto al 200 % en 320 px. Se verificó el guardado después de mover y girar la grilla. Falta validar interacción en teléfonos reales.

La revisión adicional en Chromium de 54 vistas a 320, 360, 390, 768 y 1280 px, más 320 px con texto al 200 %, terminó sin los desbordes buscados. En esas 54 vistas a 360 px axe-core no informó infracciones de las reglas automáticas seleccionadas de WCAG 2.0 y 2.1 A y AA. Falta probar con lector de pantalla y teclado físico.

### Clics y compatibilidad

Se comparó la cantidad de clics desde cada historial con la [revisión anterior al cambio](https://github.com/ppdperez-hue/Auladoc/commit/4ed9ebab4b5ca121d48dc782383292d030c77684) a 360 × 800 en Chromium, Firefox y WebKit. Se detuvo el conteo al ver el formulario con la fecha correcta. Se excluyeron las pulsaciones para escribir la fecha y el guardado final. Desde el libro hasta la lista del 07/04/2025 se pasó de cinco clics a dos. Desde la lista hasta el libro del 08/04/2025 se pasó de tres a dos. Los datos coincidieron con el punto de partida.

La edición portátil del 15/12 abrió una copia ficticia generada con AulaDoc-Tablero-RC2.html en los tres motores. Se probaron doce anchos, acceso a ficha, recarga y ausencia de solicitudes HTTP. También se ensayó la carga de asistencia y calificaciones en un celular simulado y el modo temporal sin IndexedDB. Mantener una copia JSON aparte.

### Qué problemas se comprobaron

La prueba con redirecciones del servidor de `index.html` a la portada y de `rescate.html` a `rescate` reprodujo el fallo en la segunda carga de Chromium y WebKit aunque el control de archivos daba positivo. Ahora se reconstituyen únicamente las respuestas redirigidas a las rutas previstas, incluso al volver a una caché anterior. El ensayo agrega la entrada alternativa `acceso.html` en el mismo origen. En Firefox, una pestaña redirigida sin controlador propio ocultaba el botón de actualización. Se comprueba la versión activa del registro. Se mantienen la confirmación, el bloqueo con formularios abiertos y el respaldo local. Queda por confirmar la reapertura desde el icono de un teléfono físico.

| Riesgo o defecto | Prueba y resultado |
| --- | --- |
| Encabezados y valores partidos en el tablero | Se reprodujo el caso «Mate · 2026» a 388 px, con una columna de 27 px aunque la página cabía completa. El resumen ahora presenta fichas si la zona de contenido mide menos de 59 rem. La [prueba del tablero](../tests/dashboard.spec.js) mide los renglones ocupados por cada palabra, verifica los accesos y distingue el cero de la ausencia de datos. El comparativo se controla desde 320 px. Se incorporó el tablero al control de accesibilidad de [quality.spec.js](../tests/quality.spec.js). |
| Mezclar la lista de una fecha con la de otra | Al cambiar entre dos clases se precarga la lista correcta. La edición no crea una tercera clase. [Pruebas académicas](../tests/academic.spec.js). |
| 233 asistencias buenas y siete errores | Se recreó la distribución en un XLSX ficticio de 24 alumnos y 10 fechas. La vista informó 233 nuevos, siete errores y coordenada B2. Al confirmar quedó la base sin cambios. Tras corregir, ingresaron 240, se mantuvo T en la ficha y la segunda importación omitió 240 duplicados. No se usó la planilla original. [Intercambio](../tests/exchange.spec.js). |
| Vacío, cero y cálculo de faltas | Se comprobó ausencia de registros, cero numérico, coma decimal, J y T independientes y el límite de 75 % con coincidencia en resumen, ficha y salida de datos. |
| Sobrescribir datos al pegar o importar | Se validan dimensiones, notas, identidades y contradicciones. Una fila inválida bloquea el lote. Se preserva el borrador al cambiar de página y buscar. [Seguimiento](../tests/followup.spec.js) y [ciclos](../tests/cycles.spec.js). |
| Datos históricos | Se ejecutaron copias locales del HTML estable y de RC1 en un origen aislado. Sus propias funciones generaron respaldos 63 y 70 con datos ficticios. Se comprobó la lectura, la conservación del texto original, campos de cada colección de ejemplo y el contenido de la unidad RC1. [Almacenamiento](../tests/storage.spec.js). |
| Corrupción, cuota y pestañas | Se probaron origen corrupto, cuota simulada, rechazo de contraseña equivocada, copia previa, recuperación de alumno e institución y conflicto de revisiones. No se confirmó el cambio abortado. |
| Inicio sin red y actualización | Se detuvo el servidor y se comprobó que una URL sin caché fallaba. Se probaron arranque con ruta y parámetros, escritura, Excel, bloqueo de actualización y elección de recursos anteriores. En WebKit se quita la simulación de red antes de recargar porque aborta la navegación antes del worker. El servidor permanece apagado. [PWA](../tests/pwa.spec.js). |
| Menús, foco y pantallas angostas | Se corrigió el selector de foco al incorporar unidad en Archivos. Se ejercitaron navegación por teclado, Escape y retorno del foco. Se inspeccionaron 33 vistas en 320, 360, 768 y 1280 píxeles sin desplazamiento horizontal del documento. Las grillas pueden desplazarse dentro de su contenedor. [Calidad](../tests/quality.spec.js). |
| Horario y calendario | Cruce real frente a bloques contiguos, años, cuatrimestres diferentes y suspensión. Persistencia de filtros, calendario de excepciones, tarea vencida, resumen por mes y exportaciones. [Trabajo semanal](../tests/workload.spec.js). |
| Informes | Se abrió el XLSX de salida con openpyxl y se comprobaron las ocho hojas y sus rangos de filtro, identificador 00123, T y cero. Se corrigió una hoja vacía adicional al imprimir. El PDF individual de ejemplo quedó en una página A4 y se comprobó su texto. Falta verificar Excel de escritorio e impresora reales. |
| Acceso de estudiantes y conflictos | Se verificaron respuestas limitadas, cambio rechazado por falta de permiso, código no reutilizable, revocación, reintento tras pérdida del acuse y resolución explícita entre sesiones. [Piloto](../tests/pilot.spec.js) y [lógica](../unit/core.test.mjs). |

### Rendimiento y accesibilidad

Con el mismo padrón ficticio de 200 alumnos y 60 listas se midió la llamada de renderizado hasta forzar el cálculo de dimensiones en Chromium de escritorio. En la base original se montaban 12.000 controles y se obtuvieron 2.413, 2.039 y 1.626 ms. Con paginación se montaron 800 y se obtuvieron 142, 128 y 128 ms. La mediana de este ensayo bajó de 2.039 a 128 ms. Son tres muestras locales por versión, no una garantía para un teléfono. Se compararon además las 12.000 marcas después de guardar tres cambios en distintas páginas.

Se ejecutó axe-core con reglas WCAG A y AA sobre pantallas principales y se realizó un recorrido ampliado en Chromium móvil emulado. Se revisaron capturas de escritorio y celular. No se detectaron infracciones en las verificaciones automáticas seleccionadas. Las pruebas con teclado físico, lector, brillo, orientación y texto ampliado siguen siendo necesarias.

## 5. Continuación del trabajo sobre la RC2

Se revisaron los cambios ya persistidos en la rama y las fallas de la última ejecución. La verificación local de las nuevas funciones se hizo con alumnos ficticios en Chromium, Firefox, WebKit y Chromium móvil simulado. Para reproducirla, ejecutar `npm test` en el entorno indicado en el README. Cada revisión debe superar además su propia ejecución remota.

| Requisitos | Cómo se comprobó |
| --- | --- |
| 149 y 357 | `academic.spec.js` compara ficha, estadísticas y datos de exportación. Se conserva el resultado anterior del recuperatorio, se agrupan avisos por evaluación y se admite calcular desde la fecha de alta. `core.test.mjs` contrasta el margen de faltas con la enumeración de asistencias futuras posibles. |
| 157 y 303 | `followup.spec.js` prueba teclado, selección por esquinas, ceros y campos vacíos. `exchange.spec.js` prueba direcciones Excel en filas y matrices, bloqueo antes de guardar y corrección en la vista previa. Se mantiene el caso de 233 válidas y siete errores. |
| 215 y 245 | `calendar-range.spec.js` comprueba un receso por materia, el bloqueo sobre registros previos, la edición y eliminación, el fin exclusivo de ICS y la lectura real de los Excel de agenda y planificación. Simula una unidad de 8 horas con un faltante de 1,5 horas a la fecha de corte. |
| 340, 341 y 378 | `dashboard.spec.js` comprueba los ocho indicadores y sus filtros, el salto a una ficha, ciclos archivados, diferencias porcentuales y lectura del Excel comparativo. Se omite la diferencia de calificación si las escalas difieren. |
| 231 y 238 | [Horarios](../tests/reschedule.spec.js) comprueba una fecha de reemplazo, impedimentos por datos previos y superposiciones, vigencia entre años, domingo, anulación, reconstrucción de la agenda y relectura de JSON y Excel. |
| 288 | [Vista local](../tests/preview.spec.js) prueba documentos con el servidor apagado, descarte de archivos inválidos y contenido del respaldo sin cambios. |
| 555 | `quality.spec.js` y `pwa.spec.js` prueban el menú y la solicitud de instalación simulada. El resultado del diálogo nativo requiere el dispositivo. |

La revisión del 15/12 incorporó los traslados y la trayectoria docente, la comparación de listas y libro por fecha, la protección de grupos en papelera y los semáforos y cohortes del tablero. Se probaron 101 eliminaciones sucesivas, cancelación por conflicto, cambio de padrón con fecha efectiva, escalas 10 y 100, casos de homonimia y relectura de Excel. Ver [trayectoria](../tests/trajectory.spec.js), [papelera](../tests/storage.spec.js) e [indicadores](../tests/indicators.spec.js).

El historial y los datos permanecen locales. Continúan pendientes las sesiones múltiples por fecha, la sincronización real, las cuentas institucionales y la validación física. Las evaluaciones en línea permanecen pausadas.

### Prueba física y protección del historial

La devolución de uso físico fue satisfactoria hasta el punto ensayado. El [registro](pruebas-manuales.md#registro-de-uso-físico) diferencia esa devolución de las pruebas automatizadas y de los controles individuales de instalación y reapertura.

En una base ficticia con una cursada cerrada, se reprodujeron dos modificaciones indirectas. Una copia parcial incorporó una nota y una suspensión general cambió el libro automático. [Los casos de regresión](../tests/archive-guard.spec.js) comparan el estado, los índices, la papelera, las copias y el historial antes y después del rechazo. También comprueban la reapertura con motivo, el cambio destinado a un curso activo y la restauración completa confirmada con copia previa. La escritura reutiliza la comparación que genera el historial.

### Segunda revisión del 15/12 · Sedes, exámenes y datos históricos

- [Sedes y aulas](../tests/campuses.spec.js) verifica la asociación explícita por institución, la conservación de nombres al cierre, la desactivación y la restauración de la sede vinculada a una materia.
- [Mesas](../tests/sittings.spec.js) cubre la fecha efectiva del examen, los datos de acta, el cero, las ausencias, la corrección, la anulación, los duplicados y la separación del informe entregable al estudiante. Se mantiene pausado el proyecto de evaluación en línea.
- [Intercambio JSON](../tests/module-json.spec.js) verifica el rechazo del lote ante una nota o marca contradictoria, las identidades ambiguas y los vínculos del libro. El archivo de notas o asistencia incluye únicamente las referencias de identidad necesarias, sin contactos ni actuaciones docentes.
- [Carga de cinco ciclos](../tests/history-volume.spec.js) recorre 1.000 inscripciones, 300 listas y 60.000 marcas. Compara toda la base tras restaurar y reiniciar, comprueba matrícula por cohorte y conserva el cambio más reciente frente a un borrador antiguo.

**Medición local**. Se comparó la base f83efba con esta revisión en Chromium de escritorio, 1360 × 800, sin trabajador de caché. Se usó el mismo conjunto sintético de cinco años, una pasada de calentamiento por versión y tres alternadas. Se contó cada lectura completa del JSON de más de 800.000 caracteres. Para la memoria se comparó el espacio usado por JavaScript antes y después de abrir la materia y la grilla de 800 controles, solicitando recolección de memoria en ambos extremos.

| Indicador | f83efba | Segunda revisión |
| --- | ---: | ---: |
| Lecturas completas al reabrir | 3 | 1 |
| Lecturas al entrar en una materia | 4 | 1 |
| Lecturas al abrir la grilla de asistencia | 5 | 1 |
| Incremento de memoria de JavaScript en la grilla, mediana | 3.657 KiB | 417 KiB |
| Mostrar materia hasta calcular sus dimensiones, mediana | 205 ms | 82 ms |
| Mostrar grilla hasta calcular sus dimensiones, mediana | 830 ms | 811 ms |

Los tiempos variaron con la carga de la máquina. El dato de memoria mide el incremento del montón de JavaScript de esa navegación, sin incluir el resto del proceso, el motor de diseño o el sistema operativo. El rendimiento del teléfono requiere una medición propia.

## 6. Condiciones para avanzar

1. Probar los pasos del [protocolo físico](pruebas-manuales.md) con una copia ficticia. Registrar equipo, versión del navegador y resultado. Una pérdida, fuga de datos o fallo de recuperación impide promover la revisión.
2. Cerrar los pendientes del [registro](registro-maestro.md) según su riesgo. Priorizar integridad de históricos y cierres, datos de varios años, prorrateos, conciliación entre libro y lista, variantes de importación y protección de publicación.
3. Validar reglamentos, modelos de impresión y tratamiento de datos con cada institución. Mantener separados los documentos externos y los datos destinados al estudiante.
4. Para conectar PC y celular se necesitan identidad, permisos en servidor, cola persistente, política de retención y un simulacro de pérdida del dispositivo. Seguir con el piloto aislado hasta completar esas condiciones.
5. Una vez autorizado el paso a estable, seguir [publicación y reversión](arquitectura.md). La actualización de la rama de desarrollo no cambia el sitio público.
