# AulaDoc · Informe de desarrollo y verificación del 21/12/2026

> **22/12/2026 · Sin pruebas.** [Recuperación de la cola y resolución conjunta de conflictos](continuidad-22dic.md). Los recuentos y evidencias anteriores conservan su fecha de corte.

[Manual y recuperación](manual-sync.md) · [Registro de los 29 apartados](registro-sincronizacion.md) · [Plan maestro](registro-maestro.md) · [Ampliación](ampliacion.md) · [Inventario del laboratorio](sync-lab.cdx.json)

## Decisión

La consulta de asistencia está disponible en el ensayo privado de la rama general. La réplica de datos funciona en el **laboratorio local** con perfiles de prueba. El proceso de envío y recepción se verificó con el SDK oficial y Firestore emulado. No se habilitó una cuenta Google de usuario final, un proyecto Firebase externo ni la sincronización de información real. No corresponde publicar una versión estable ni instalar una variante sincronizada en equipos del docente.

El trabajo se realizó sin contratar servicios, registrar tarjetas ni habilitar facturación. Se mantuvo la evaluación online en pausa. El ensayo de asistencia continúa restringido a su propietario. La protección del sitio no restringe el acceso al repositorio público. No guardar allí información académica ni credenciales.

## Origen de la revisión

La base común fue [0a306fb](https://github.com/ppdperez-hue/Auladoc/commit/0a306fb65d040b9eb58efe258d26a6897139f382). La revisión inicial encontró [doce commits y once archivos](https://github.com/ppdperez-hue/Auladoc/compare/0a306fb65d040b9eb58efe258d26a6897139f382...08a01c9a9319812fe7af56c2be3232dc687355e6) en dev-sync. Se contrastaron 1521dc4, 19abb2a, 4897409, edc0254, 04b7f18, 9a45103, ce92135, bdfbc12, a91357d, 20e376b, 89c944d y 08a01c9. La aplicación local seguía en v0.7.0 RC2. Producción se conservó en v0.6.8.9, [3d8107f](https://github.com/ppdperez-hue/Auladoc/commit/3d8107f8120794a9fa94e5fd35589602d024ce52).

Al inicio, el núcleo, el conversor y la transacción tenían comprobaciones sintéticas. La cola experimental registraba el dato y el envío en **AulaDocSyncExperimental**, sin conexión con la escritura académica de **AulaDocLocal**. Las reglas, el panel, el proveedor de identidad y la operación conjunta entre dispositivos carecían de una prueba integral.

El [trabajo inicial 153666645529](https://github.com/ppdperez-hue/Auladoc/actions/runs/49866967551/job/153666645529) ejecutó cinco pruebas con Node 22. Pasaron las cinco, sin fallos ni omisiones. Ese flujo no medía cobertura. Se reprodujo el estado inicial localmente con la instrumentación de Node 24.24.0. Los tres módulos cargados alcanzaron 100 % de líneas, 94,74 % de ramas y 100 % de funciones. La medición excluía la cola, la interfaz y la implementación del proveedor.

## Historial y archivos

| Rama y cambio | Alcance comprobado |
|---|---|
| [dev-v070 · fa335b7](https://github.com/ppdperez-hue/Auladoc/commit/fa335b726167a2900ff9937cda6f878f80a659dd) | Acceso a la última asistencia, historial por fecha, consulta de estados, integración con Inicio, guía de ensayo, caché, pruebas y manual. Se desplegó la versión 8 del ensayo privado. |
| [dev-sync · 4d0f2fd](https://github.com/ppdperez-hue/Auladoc/commit/4d0f2fdd6838651bac180dac9cdc56f0ff17791a) | Protocolo 2, formatos binarios, cola anterior, reglas, recibos históricos y primeros ensayos con SDK. |
| [dev-sync · 58ec4eb](https://github.com/ppdperez-hue/Auladoc/commit/58ec4ebd071ecfb0185722d80c1ec8d6196fd696) | Conexión transaccional con storage.js, versión de sw.js, enlace de perfiles, motor de réplica, límites, controlador Google, panel y servidor local de pruebas. |
| [dev-sync · dd01ead](https://github.com/ppdperez-hue/Auladoc/commit/dd01eadb729bd321878b2fc0d9c79e594723f377) | Flujo de GitHub con lectura del repositorio, acciones fijadas por commit, dos versiones de Node, Playwright y emulador local verificado por SHA-256. |

Cada enlace muestra el cambio completo y sus archivos. No hubo fusión de ramas. El [piloto institucional en memoria](sync-design.md) sigue separado del ensayo de sincronización personal.

## Pruebas que pasaron

| Entorno | Cantidad | Evidencia |
|---|---:|---|
| dev-v070 · GitHub Actions | 490 | [14 unitarias y 476 de navegador](https://github.com/ppdperez-hue/Auladoc/actions/runs/50786919405). Chromium, Firefox, WebKit y móvil simulado. |
| dev-sync · regresión general local | 478 | 14 unitarias y 464 de navegador con npm test. Aplicación, restauración, IndexedDB, PWA, grillas, calendario, exportación y regresión funcional. |
| dev-sync · protocolo y controladores | 12 | [Node 22 en GitHub](https://github.com/ppdperez-hue/Auladoc/actions/runs/50791421955/job/156742336538). Cifrado funcional, formato, identidad simulada, cuotas y operaciones concurrentes. |
| dev-sync · réplica | 56 | [14 escenarios en cuatro perfiles](https://github.com/ppdperez-hue/Auladoc/actions/runs/50791421955/job/156742336164). Incluye accesibilidad automatizada con axe, persistencia, doce colecciones y conflictos. |
| dev-sync · reinicios | 3 | Mismo trabajo. Cierre del proceso de navegador con acuse en tránsito. El perfil persistente recuperó la operación exacta y una sola revisión en cada motor. |
| dev-sync · SDK y emulador | 8 | Mismo trabajo. Cinco pruebas de reglas y transacciones más tres recorridos con SDK web y dos perfiles por motor. |
| Compatibilidad provisional | 116 | En una carpeta temporal, 100 comprobaciones de asistencia, almacenamiento, guía y PWA, más 16 de réplica. Se preservaron los dos accesos de storage.js y se recalculó el manifiesto de caché con la lista de dev-v070. |

El [flujo de sincronización](https://github.com/ppdperez-hue/Auladoc/actions/runs/50791421955) verificó 79 casos, sin fallos. Las ejecuciones intermedias [de siete](https://github.com/ppdperez-hue/Auladoc/actions/runs/50788511106) y [doce pruebas](https://github.com/ppdperez-hue/Auladoc/actions/runs/50791352325) están incluidas en la evolución de esa suite. No se suman las repeticiones como funcionalidades.

La cobertura local final de Node fue 97,82 % de líneas, 91,96 % de ramas y 95,59 % de funciones en los módulos instrumentados por las 12 pruebas unitarias. Se incorporaron más módulos respecto de la línea base. La cifra no representa cobertura de toda la aplicación. No se midió cobertura de líneas en Playwright, reglas o hardware.

En el primer ensayo de compatibilidad, cuatro comprobaciones del origen de la PWA fallaron al ejecutar el servidor en un puerto distinto al 4173 fijado en la prueba. Se ajustó la expectativa del puerto **únicamente en la copia temporal** al valor del servidor aislado y se repitieron los 100 casos. No se desactivó la comprobación de origen. La ejecución normal de cada rama pasó con su puerto habitual.

## Qué se probó con datos ficticios

- Dos perfiles recibieron una lista con tardanza y justificación. El escritorio guardó una nota 0 sin conexión. Después de reconectar, el otro perfil recibió el cero y luego su corrección a 8 sin duplicados.
- Se verificaron 12 colecciones con sedes, evaluaciones y referencias documentales anidadas. Un cambio de horas de una unidad produjo una sola operación. La descarga paginada de 32 registros entregó 25 y después 7, sin otra descarga de registros en la siguiente consulta.
- Ante un fallo al escribir estado, proyección, historial o cola, se comparó el contenido anterior de esos almacenes y los respaldos. Ninguno quedó parcialmente actualizado. Las notas se conservaron.
- Se comprobaron cierres, confirmaciones tardías, cambios independientes, versiones que cambiaban mientras se decidía, edición contra baja y dos altas de la misma lista y evaluación con identificadores distintos. Se eligieron versiones diferentes para nota y lista. Los dos perfiles coincidieron sin duplicar la clase.
- El panel se verificó con teclado, apertura, pausa, reanudación, bloqueo, reconexión optativa y comprobaciones automáticas de accesibilidad. Un ancho de 360 píxeles simulado no sustituye Android, tablet, lector de pantalla o pruebas de uso docente.

## Arquitectura y decisiones

**Activación.** La conexión a IndexedDB se ofrece solo en un origen de laboratorio marcado expresamente en 127.0.0.1. El servidor normal no agrega el panel, las dependencias Firebase ni el transporte. El simulador de dos puertos utiliza memoria. Las pruebas de integración también emplean el SDK oficial contra el emulador independiente. La excepción de conexión para el puerto 8181 se limita al documento de la prueba de SDK. La CSP normal se conserva.

**Escritura.** Se reutiliza la versión 2 de AulaDocLocal y su almacén outbox. Se cifran los cambios antes de abrir la transacción. El dato, su proyección, copias, historial y operaciones se confirman juntos. El número de revisión y la secuencia interna de la cola impiden confirmar un plan preparado sobre otro estado. Los bloqueos del navegador coordinan pestañas cuando la API está disponible. Una sesión de laboratorio vinculada y bloqueada exige desbloqueo para guardar.

**Claves y registros.** Web Crypto utiliza AES-GCM de 256 bits, PBKDF2 con SHA-256 y 600.000 iteraciones, sal de 16 bytes e IV de 12 bytes por operación. La clave se crea como no exportable. El cuerpo cifrado conserva el identificador local. Los datos autenticados incluyen versión de protocolo, propietario, revisión, operación, tipo, clave de registro y baja lógica. Se mantienen los identificadores existentes. Cada operación tiene un UUID nuevo. El límite del cifrado es 700.000 bytes, incluida la etiqueta.

La ruta deriva de la identidad lógica. Asistencia utiliza materia y fecha. Notas utiliza materia, estudiante y evaluación. Las demás colecciones utilizan su ID. Esto evita que dos altas concurrentes con identificadores locales distintos pasen como listas o calificaciones independientes. Rectificar la clave lógica produce una baja y una nueva escritura. El servidor conserva metadatos visibles, incluidos tipo, revisión, secuencia, tamaño y patrón de actividad. Una huella determinista no garantiza anonimato.

**Vinculación.** El primer dispositivo genera un código con sal y comprobación cifrada. El segundo necesita ese código, la frase y un perfil vacío. El control de perfil fija una huella de la comprobación. La aplicación frena una segunda clave diferente o la desaparición de un perfil confirmado. La autenticación Google queda simulada. Su controlador limita la persistencia a la sesión salvo elección expresa. Cambiar de cuenta o cerrar sesión invalida el uso de la clave a través del controlador. Queda pendiente verificar expiración y revocación reales.

**Rotación y almacenamiento local.** Cambiar la frase sin conservar la clave anterior impediría descifrar los registros existentes y dejaría fuera a los equipos desconectados. Se difiere la rotación hasta contar con versiones de clave, una copia recuperable y confirmación por dispositivo. Tampoco se activa todavía el cifrado de toda la base. Cifrar solo el documento principal dejaría expuestos las proyecciones, los respaldos, la papelera y el historial. Antes de migrar hay que probar la recuperación de cada almacén, los índices necesarios y la reversión ante falta de espacio.

**Transporte.** Bajo personalSync por titular se guardan records, receipts, control/head y control/profile. La transacción de cada cambio escribe el estado actual, su recibo y el avance del contador global. Antes de quitar un pendiente, el cliente coteja titular, tipo, ruta, operación, revisión, secuencia y huella. Un recibo antiguo continúa disponible aun cuando el registro haya avanzado. La regla restringe titulares, estructura, revisión, tamaño, vínculos entre documentos y páginas de hasta 25. El servidor no comprueba el contenido académico en claro ni recalcula la huella de un cliente autorizado.

**Recepción y conflictos.** Se lee el último estado por entidad con secuencia superior al cursor. La secuencia es independiente de la hora del equipo. El cursor y los registros se aplican juntos tras comprobar identidad, descifrado y relaciones locales. Se descargan hasta diez páginas por ciclo y se envían hasta 40 operaciones por ejecución. Las versiones intermedias no constituyen un diario remoto. Una relación pendiente de otra página o un lote inválido frena la confirmación local.

Los conflictos quedan cifrados en la cola. Se conserva la edición hasta una elección explícita. Se relee el registro antes de resolver. Si cambió hay que comparar otra vez. Conservar la edición local crea una operación nueva sobre la revisión remota. La elección abarca las revisiones dependientes del mismo registro. Se guardan hasta 100 decisiones locales con fecha e identificadores de operación. No hay auditoría institucional inviolable.

## Hallazgos y límites de seguridad

La prioridad expresa impacto técnico observado en un ensayo con datos ficticios. No es una puntuación CVSS, una auditoría externa ni una certificación normativa.

| Prioridad | Hallazgo | Corrección y control pendiente |
|---|---|---|
| Alta | La cola inicial estaba separada de la base académica. | Escritura común con reversión comprobada. Falta migración desplegada y reversión con operaciones reales pendientes. |
| Alta | El protocolo anterior carecía de vínculo con tipo y ruta. | Formato 2 y validación del contenido antes de incorporarlo. Las copias válidas v1 se leen localmente bajo condiciones compatibles. Se rechaza su transmisión directa. |
| Alta | Un reintento tardío podía confundirse con un conflicto y una respuesta insuficiente podía liberar un pendiente. | Recibo histórico y comparación de la huella. Falta política segura de retención remota. |
| Alta | Altas simultáneas de una nota o lista podían representar la misma operación académica con UUID diferentes. | Identidad por materia, fecha o evaluación y selección docente. Falta resolución conjunta de dependencias entre varias entidades. |
| Media | El emulador devolvía una denegación durante una carrera del contador. | Solo se admite una transacción nueva si se comprueba un avance efectivo del contador de la misma cuenta. Las denegaciones sin avance se mantienen. |
| Alta, abierta | Un equipo desbloqueado o un script con acceso al origen puede ver datos locales, formularios y copias. | La clave protege el transporte. Falta cifrado integral local, usuarios separados y revisión de sesión, privacidad y recuperación. |
| Alta, abierta | Pérdida de frase o equipo, indisponibilidad, historial remoto incompleto o cliente autorizado defectuoso. | Copia cifrada externa, bloqueo por incompatibilidad y validación de la descarga. Falta rotación coordinada, recuperación independiente y reconciliación global. |
| Media, abierta | Un volumen alto, documentos de gran tamaño, el contador compartido o la acumulación de recibos puede agotar recursos. | Páginas, reintentos limitados, espera creciente y reservas locales. Faltan pruebas prolongadas, métricas globales y compactación. |

La revisión se limitó a los cambios y pruebas propias. Se revisaron referencias a secretos habituales en archivos versionados, acceso al DOM del panel, permisos de workflows, dependencias, alcance de caché y reglas en el emulador. El panel construye texto con el DOM. No se detectaron coincidencias con los patrones revisados. El alcance no incluye un análisis de secretos de todo el historial ni una revisión completa de todos los módulos frente a OWASP, ASVS o CWE. La identidad de los alumnos, notas y asistencias exige definir finalidad, acceso, conservación, rectificación, supresión y ubicación antes de cualquier uso remoto. Siguen pendientes validación institucional y revisión jurídica de la Ley 25.326 y pautas de la AAIP.

## Costos, cuotas y dependencias

Costo de infraestructura contratada en este desarrollo **$0**. Firebase se evaluó sin registrar un proyecto real. Según las páginas oficiales consultadas el 21/12/2026, [Spark](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) permite comenzar sin datos de pago. [Firestore](https://firebase.google.com/docs/firestore/quotas) ofrece una base gratuita por proyecto, 1 GiB de datos, 50.000 lecturas, 20.000 escrituras y 20.000 eliminaciones diarias, y 10 GiB mensuales de salida. Las cuotas diarias se renuevan alrededor de la medianoche del Pacífico. Verificar de nuevo al decidir una activación.

Cada modificación confirmada usa tres escrituras más los costos del perfil y las consultas. Por ejemplo, el envío de una lista y de 30 notas distintas supone 93 escrituras de registros, recibos y contador en la ruta normal. Las [consultas, reglas y reintentos](https://firebase.google.com/docs/firestore/pricing) pueden consumir lecturas adicionales. Las consultas vacías también cuentan. No se deduce disponibilidad real de una estimación por equipo.

El laboratorio avisa al 70 % y al 85 % y detiene una nueva reserva al alcanzar 95 %. Usa estimaciones de tráfico, lecturas y escrituras. Una respuesta de agotamiento deja las operaciones pendientes. Otros equipos, almacenamiento remoto, índices y costos totales no están medidos. No se habilitarán facturación, plan comercial ni servicios con vencimiento pago como vía de recuperación.

El [inventario general](componentes.cdx.json) sigue separado del [CycloneDX del laboratorio](sync-lab.cdx.json). Este último se obtuvo con npm sbom y se conservaron nombre, versión, licencia, hash, identificador y dependencias. Son 118 componentes únicos en 127 ubicaciones de dependencias con integridad en [el archivo de bloqueo](../sync/lab/package-lock.json). Se verificaron sus identificadores y huellas. Incluye Firebase 13.5.1 y @firebase/rules-unit-testing 6.0.0 para pruebas. Aparecen licencias Apache-2.0, MIT, ISC, BSD-3-Clause y 0BSD. No se cargan en la aplicación habitual. npm audit informó cero avisos conocidos en ambas instalaciones al momento del control. No cubre por sí solo el código de la aplicación, el entorno de CI ni el emulador.

Herramientas de ejecución separadas del paquete web incluyen Node 24.24.0, Playwright 1.56.1, axe-core 4.11.1, Java 25 y el emulador Firestore 1.23.0. Se contrastó SHA-256 del JAR con el inventario de firebase-tools 16.0.1. El script reproduce esa comprobación sin instalar la CLI. No se distribuyen el ejecutable ni credenciales en el repositorio.

## Reproducción técnica

Desde una copia de dev-sync, con Node 24.12 o posterior de la serie 24, los tres navegadores de Playwright y Java 25. El script del emulador usa Bash, curl y sha256sum. Las descargas iniciales de herramientas requieren red. Las pruebas de Firestore usan únicamente 127.0.0.1 y el proyecto ficticio demo-auladoc.

```sh
npm ci --ignore-scripts
npm ci --prefix sync/lab --ignore-scripts
npx playwright install chromium firefox webkit
npm test
node --test --experimental-test-coverage sync/*.test.mjs
npx playwright test --config sync/lab/playwright.config.mjs
node --test sync/lab/restart.test.mjs
bash sync/lab/emulate.sh
npm audit
npm audit --prefix sync/lab
node scripts/check-sync-docs.mjs
```

El [flujo en GitHub](../.github/workflows/sync-tests.yml) usa contenedor de Playwright, Node 22 para el núcleo y 24 para el laboratorio. No contiene pasos de publicación. El emulador usa el puerto 8181 y se detiene al finalizar. El ensayo manual de dos puertos usa un servidor efímero distinto, documentado en el [manual](manual-sync.md).

## Integración, reversión y plan maestro

Los puntos 453–473 y A10 conservan su alcance. Se mantienen 600 requisitos originales, 684 entradas de la ampliación, incluidos 470 criterios adicionales, y los antecedentes históricos. Las [384 filas de seguimiento](registro-sincronizacion.md) incluyen reglas, pruebas, prioridades, referencias y entregas. No equivalen a 384 prestaciones nuevas ni se suman al denominador de avance. Un resultado favorable de laboratorio no cierra la sincronización general. La devolución satisfactoria en celular se registró en la rama general con la dificultad de recuperar la lista. No se dieron por aprobados los 16 controles físicos de la ampliación.

1. Antes de cambiar de versión, conservar un respaldo cifrado verificado en un perfil vacío. No sobrescribir la base original ni trasladar automáticamente la cola del prototipo independiente. Las filas antiguas sin identidad válida requieren revisión y un nuevo cifrado controlado.
2. En la revisión técnica entre fa335b7 y dd01ead se detectaron dos conflictos de código. En storage.js deben conservarse tanto lastRollId como bindLab. En sw.js hay que mantener attendance-review.js y regenerar la versión con node scripts/check.mjs --write. Repetir la comparación de documentación y cabezas antes de integrar.
3. El ensayo temporal reunió ambas rutas sin mover referencias del repositorio. Las pruebas combinadas fueron selectivas. Para integrar se exige una candidata revisada, suite completa sobre esa candidata, actualización con cola pendiente, reversión verificada y autorización expresa.
4. Si falla una prueba de laboratorio, detener el transporte, conservar cola y base, exportar la copia y usar la versión local anterior en un origen separado. No abrir una base vinculada con código antiguo que desconozca los pendientes. La recuperación del sitio privado conserva una versión anterior del sitio. No se ensayó una reversión de producción.
5. Antes de operar en equipos físicos faltan aislamiento local por cuenta, recuperación de acceso, resolución de lotes relacionados, condiciones institucionales y evaluación de un proveedor real. Para Google habría que habilitar el proveedor, definir dominios y validar redirecciones, persistencia y revocación con cuentas ficticias. No se solicita esa intervención en esta etapa.

La siguiente decisión de integración depende de comprobar esas condiciones. La preparación de v1.0, los temas, modalidades de interfaz y demás mejoras académicas permanecen en el plan original y su ampliación. Ninguna se da por terminada por efecto de este ensayo.
