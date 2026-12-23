# AulaDoc 2027 · Informe de integración del 23/12/2026

**Etapa abierta. Uso autorizado para el ensayo con datos inventados.** La edición privada se instaló en un origen nuevo. Sigue pendiente probar el inicio de sesión de Google, la base real del propietario y sus dispositivos. El sitio de producción y la edición privada del 22 de diciembre conservan sus versiones.

[Abrir ensayo privado](https://auladoc-sync-privado.ochremoss8192.chatgpt.site/) · [Instalar, vincular y hacer las 20 comprobaciones](vinculacion-spark.md) · [Reglas](../sync/firestore.rules) · [Resultados de ejecución](evidencia-sync-23dic.txt) · [GitHub Actions](https://github.com/ppdperez-hue/Auladoc/actions/runs/51309824065)

## Qué puede hacer el propietario ahora

1. Abrir la dirección de ensayo con su propia cuenta de ChatGPT y crear un perfil privado vacío. La primera pantalla también permite trabajar en un espacio sin cifrar. La sincronización solo aparece al desbloquear un perfil privado.
2. Preparar en la [consola de Firebase](https://console.firebase.google.com/) un proyecto exclusivo Spark sin facturación. Aplicar las reglas en modo de producción antes de vincular. Seguir la guía para autorizar el UID de Google. Los datos públicos `projectId`, `apiKey` y `appId` se introducen dentro de la aplicación. No se necesitan secretos en el chat ni en el repositorio.
3. Vincular un perfil privado vacío en cada equipo. Repetir la misma frase de sincronización y elegir la misma cuenta de Google. Mantener separados código de recuperación, frase local, frase de sincronización y contraseñas de las copias.
4. Completar el protocolo de aceptación con datos inventados. Conservar las instalaciones anteriores. Una instalación nueva no puede leer la base de otro dominio. No trasladar información de alumnos al ensayo.

El sitio privado versión 1 quedó restringido a una cuenta propietaria, sin grupos ni visitantes externos. La distribución publicada tiene 64 archivos, idénticos a la reconstrucción local de la versión probada. Se comprobó el arranque de la vista previa y el despliegue privado informado por el servicio. Resta confirmar el comportamiento de la dirección alojada con la sesión, los permisos de instalación y las políticas de ventanas emergentes de cada navegador físico.

## Procedencia y cambios

| Rama auditada | Revisión de referencia | Decisión |
| --- | --- | --- |
| [main](https://github.com/ppdperez-hue/Auladoc/tree/main) | `3d8107f` · 0.6.8.9 | Conservar producción y su URL. |
| [dev-v070](https://github.com/ppdperez-hue/Auladoc/tree/dev-v070) | `c532386` · 0.7.0 RC2 privada del 22/12 | Base de integración. Mantener perfiles, recuperación, listas recientes, datos docentes, interfaz, preferencias y aplicación instalable. |
| [dev-sync](https://github.com/ppdperez-hue/Auladoc/tree/dev-sync) | `5657ae1` | Recuperar transporte, protocolo, manejo de cuentas, cuotas, panel y resolución de conflictos. El laboratorio separado y sus identidades de ejemplo quedan fuera de la distribución. |
| [dev-sync-integration](https://github.com/ppdperez-hue/Auladoc/tree/dev-sync-integration) | `d86c827` y prueba reforzada `5e68429` | Única rama modificada. No hay fusión a producción. |

La revisión de sincronización del 22/12 había quedado documentada sin pruebas. El almacén experimental no servía como segundo origen de calificaciones y asistencias. El controlador integrado reutiliza el almacenamiento privado de la RC2 y comprueba las referencias antes de enviar y de aplicar una descarga. El protocolo de laboratorio anterior conserva lectura en su alcance de prueba, sin reenvío automático al protocolo 2.

| Commit de GitHub | Modificación |
| --- | --- |
| [4f14e9e](https://github.com/ppdperez-hue/Auladoc/commit/4f14e9ef3893f8225758a661a8e0e739da9b8fa5) | Protocolo de registros cifrados, revisión, recibos, continuidad y panel. |
| [8e5f696](https://github.com/ppdperez-hue/Auladoc/commit/8e5f6962eee7f50a637716d1303188d58de65c7d) | Reglas de propietario, estructura y pruebas del emulador. |
| [9ac6af0](https://github.com/ppdperez-hue/Auladoc/commit/9ac6af07b341d02c4172efd6cc9fb79c26b50379) | SDK web local de Firebase, integridad, inventario y licencia. |
| [084c900](https://github.com/ppdperez-hue/Auladoc/commit/084c900125f8026dbc9982831395f95c9cd39955) | Conexión al perfil privado, panel, aplicación sin conexión y automatización. [Controles aprobados](https://github.com/ppdperez-hue/Auladoc/actions/runs/51308365120). |
| [d86c827](https://github.com/ppdperez-hue/Auladoc/commit/d86c8277ea56bae42b0e2ff638074b784658099b) | Comprobación de bajas y cambios simultáneos, recuperación de recursos en WebKit y más pruebas. [Controles aprobados](https://github.com/ppdperez-hue/Auladoc/actions/runs/51309824065). |
| [5e68429](https://github.com/ppdperez-hue/Auladoc/commit/5e6842900759ff3063d034df94e62076aed97e2d) | Solo prueba. Comprobar la llegada automática de la nota cero antes de tocar el menú. Ejecutada localmente en tres motores. |

Código del sitio privado `ce4cbe8a570d55f33f327bb8c68bcac794e5122e`. Identificador de la caché `dee69827c136948e1566`. El título de la aplicación conserva la identificación RC2. La dirección del ensayo es la que distingue esta distribución.

## Alcance de la transferencia

| Punto solicitado | Representación y alcance |
| --- | --- |
| 1 a 5 · Instituciones, sedes, materias, estudiantes y matrículas | Se transfieren `institutions`, `subjects` y `students`, con sus datos anidados y referencias. Cada inscripción conserva sus identificadores. Una comisión o sede incluida en otra entidad se concilia con su registro padre. |
| 6 · Asistencia | `attendance` por materia y fecha. Se conserva la lista completa con P, A, J y T. Dos correcciones de la misma lista exigen comparar el registro completo, incluso si se tocaron alumnos distintos. |
| 7 a 10 · Calificaciones, evaluaciones, recuperatorios y condiciones | `grades` por materia, estudiante y evaluación. Los criterios y datos anidados viajan con su entidad. Los cálculos derivados se vuelven a calcular en el destino. Se verificó expresamente una nota cero y una edición concurrente. |
| 11 y 12 · Libro y planificación | `topics` por materia y fecha, y `units` por ID. Se comparó el contenido recibido en el segundo equipo. |
| 13 a 16 · Horarios, calendario, agenda y tareas | `workSlots`, `holidays`, `events` y `tasks`. Se conserva la configuración propia del registro. |
| 17 a 20 · Alertas, observaciones, configuraciones y preferencias | Se incluyen `messages`, campos de observaciones en sus registros, `preferences` y `alertReviews` bajo `settings`. Las alertas calculadas dependen de los registros recibidos. Se conservan localmente el diseño de pantalla, ajustes propios del dispositivo y borradores. |
| 21 · Historial y papelera | Se transfieren el cambio vigente y la marca de baja. Cada perfil conserva su papelera, sus copias y su propio historial. No se replica la cronología completa ni la papelera íntegra de otro dispositivo. |
| 22 · Referencias documentales | Se conservan los datos y enlaces de la entidad contenedora. El recurso externo requiere sus propios permisos. Se difiere el binario de adjuntos pesados. No se activó Cloud Storage. |

Las pruebas compararon las doce colecciones de la base y dos propiedades de configuración con un conjunto sintético. No se verificó cada variante de todos los campos anidados en dispositivos físicos. Un registro cifrado mayor de 700.000 bytes excede el límite del protocolo. Si no puede prepararse la operación se rechaza el guardado vinculado y se conserva el estado previo.

## Guardado y sincronización

- [Perfil privado](../vault.js) y [adaptador](../sync/store.mjs). El cambio confirmado, la revisión y las operaciones pendientes forman parte del mismo estado cifrado. Se valida antes de abrir la transacción de IndexedDB y se comprueba la versión de escritura. Se conserva la última versión confirmada si falla. Los componentes de caché estática no contienen una copia de la base académica.
- [Controlador](../sync/controller.mjs). Al guardar, abrir el perfil o recuperar red se programa la sincronización. En uso normal se consulta cada 90 segundos con la app visible. Se pospone ante formularios, diálogos o grillas abiertos. Puede pausarse, reanudarse o solicitarse manualmente. No se presupone ejecución con la app cerrada. El equipo emisor debe alcanzar la confirmación antes de apagarse para que su cambio ya esté disponible en el otro.
- [Transporte](../sync/transaction.mjs). La unidad remota de escritura es **un registro**. En una misma transacción se actualizan registro, recibo permanente de la operación y secuencia global. Una confirmación perdida puede recuperarse aunque haya una revisión posterior. El cliente compara el reloj remoto y rechaza revisiones inconsistentes. Se conservan las bajas lógicas.
- [Réplica](../sync/replica.mjs). Se agrupan hasta 25 operaciones por vuelta y se reciben páginas de hasta 25 registros actuales por secuencia. Se verifica la referencia de cada dato y se aplica localmente el conjunto validado con su cursor. Se detiene el envío si una baja remota deja huérfana una nota local o si el reloj cambia. Se conserva la cola cuando falla la conexión.
- [Conflictos](../sync/panel.mjs). Se comparan ambas versiones y se vuelve a leer la remota al decidir. El propietario puede conservar una de ellas por registro o decidir hasta 50 juntas. Se guardan las últimas 100 decisiones localmente y se transmite el resultado. El estado «Sincronizado» requiere fin de descarga confirmado, cuenta correcta, cero pendientes y cero conflictos. Una decisión pendiente puede retrasar otras descargas.
- **Límite de atomicidad.** Una importación o baja con muchos registros puede quedar publicada parcialmente en Firestore hasta que el emisor termine la cola. No existe una transacción remota global para todo un curso. Una combinación de referencias incompatible puede necesitar conciliación manual. Antes de intervenir, exportar las dos copias con pendientes y conservar la base original. Nunca eliminar el perfil para resolver una diferencia.

## Seguridad e integridad

Revisión defensiva sobre el código de la rama y entornos descartables. Se usaron [OWASP Top 10](https://owasp.org/www-project-top-ten/), [ASVS](https://owasp.org/www-project-application-security-verification-standard/), [WSTG](https://owasp.org/www-project-web-security-testing-guide/) y [CWE](https://cwe.mitre.org/data/definitions/862.html) como referencias para controles de acceso, entrada, configuración, protección de datos y sesiones. Los niveles siguientes son prioridades internas por impacto. Se mantienen la [revisión previa](revision-seguridad.md) y el [inventario de componentes](componentes.cdx.json). No se certifica un nivel ASVS ni la ausencia de hallazgos graves.

| Riesgo y prioridad | Control aplicado y evidencia | Pendiente o límite |
| --- | --- | --- |
| Acceso de otra cuenta · alta | [Reglas](../sync/firestore.rules) con denegación predeterminada. UID exacto de `config/owner`, proveedor Google y correo verificado. Las pruebas denegaron accesos anónimos, proveedor distinto, correo sin verificar, UID diferente y modificación de la autorización. | Revisar en el proyecto exclusivo del propietario el UID, las reglas efectivas y los permisos administrativos. Las reglas de cliente no restringen al administrador de la consola. |
| Divulgación de registros · alta | Perfil privado y paquetes protegidos con AES-GCM. Antes de enviar, el protocolo deriva con PBKDF2 SHA-256 de 600.000 iteraciones, sal aleatoria de 16 bytes, clave de 256 bits e IV aleatorio de 12 bytes. Se comprueban frase, integridad y metadatos autenticados de cada sobre. | Firebase ve UID, tipo de colección, identificadores seudónimos, versión, tamaños, frecuencia, secuencia y bajas. Tampoco se oculta la identidad del usuario a Google. La fortaleza de la frase y la seguridad de los equipos siguen siendo necesarias. |
| Sesión, bloqueo y cambio de cuenta · alta | La sesión de red y el material de sincronización se conservan dentro del estado cifrado privado para reapertura. La frase de sincronización no se guarda. Hay bloqueo por inactividad, cierre, desvinculación condicionada y verificación de la cuenta en el transporte. Se probó que otra cuenta no consumiera el pendiente original. | Con el perfil abierto hay contenido legible en memoria y pantalla. No hay borrado remoto del teléfono perdido ni revocación selectiva desde otro dispositivo. El cierre de sesión de Firebase conserva la base local. Bloquear el perfil cuando se deje el equipo. |
| Doble escritura, repetición o versión equivocada · alta | Guardado atómico local, recibo por operación y cifrado ligado a versión, propietario, revisión, operación, tipo, ID y marca de baja. Pruebas con transacción abortada, confirmación perdida, sustitución de metadatos y reintentos. | El contador de descarga se controla con reglas y validaciones. No constituye un registro institucional inmutable ni prueba contra un administrador que reemplace el servicio. |
| Referencias rotas por edición simultánea · alta | Se impide publicar una calificación asociada a un alumno eliminado en otro dispositivo. Si la secuencia cambia después de validar, se compara de nuevo. | Una baja compuesta interrumpida puede requerir reanudación y revisión de ambas copias. No usar los resultados parciales como actas. |
| Archivos y entradas · alta | Se validan la estructura, el propietario, las revisiones y la correspondencia de la cola antes de restaurar. Se conservan los controles de importación de la RC2 y el rechazo de cambios incompletos. El paquete de continuidad tiene un máximo de 100 MiB y 50.000 pendientes. | Exportaciones comunes como XLSX, CSV y algunos JSON pueden ser legibles fuera del perfil. No importar archivos no confiables ni enviar copias por chat. El conjunto de pruebas no cubre todos los formatos dañados posibles. |
| Carga de scripts y recursos · alta | Las vistas de cuenta y conflictos crean nodos y usan contenido textual. La política CSP limita scripts, conexiones, marcos, objetos y formularios. Se distribuyen localmente App, Auth y Firestore Lite 13.5.1 de Firebase bajo [Apache 2.0](../sync/LICENSE-firebase.txt). El verificador contrasta el contenido con npm, sustituyendo la importación de App por el archivo local y retirando referencias a mapas de código. | Google requiere red, el marco de autenticación y código externo de su proveedor. Quedan pendientes la apertura real del selector de Google, revisión de cabeceras del sitio privado, CSP efectiva y una revisión completa de los puntos de renderizado anteriores. |
| Reapertura y actualización · alta | Se corrigió la pérdida de recursos al cerrar la última ventana en WebKit mediante un conjunto versionado de recursos en IndexedDB. El trabajador conserva la opción de rescate y usa el catálogo de 58 recursos. Pruebas de versión incompleta, actualización bloqueada con formulario, copia previa y apertura sin servidor. | Comprobar actualización sobre una instalación física con pendientes. El sistema operativo puede liberar almacenamiento. Las copias deben estar también fuera del navegador. |

La condición para datos personales exige además **revisar y resolver cualquier riesgo alto o crítico abierto**. Registrar la autorización de la institución, responsable, finalidad, base de legitimación, minimización de datos de menores, plazo de conservación de copias y recibos, respuesta a incidentes y derechos de acceso, rectificación y supresión. Analizar proveedores, condiciones contractuales y transferencias internacionales. La ubicación sugerida en Santiago solo se propone para el ensayo. Firebase Authentication procesa sus datos en Estados Unidos. No se ha emitido dictamen jurídico.

[Texto actualizado de la Ley 25.326](https://www.argentina.gob.ar/normativa/nacional/ley-25326-64790/actualizacion) · [AAIP y obligaciones del responsable](https://www.argentina.gob.ar/aaip/datospersonales/responsables/obligaciones) · [Medidas recomendadas por la AAIP](https://www.argentina.gob.ar/node/98347) · [Privacidad de Firebase](https://firebase.google.com/support/privacy)

## Gratuidad y disponibilidad

Se revisaron [Spark](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) y [las cuotas de Firestore](https://firebase.google.com/docs/firestore/pricing). No se contrató ningún servicio, no se creó una base remota, no se vinculó tarjeta y no se activó facturación. Costo adicional contratado en esta etapa **$0**. La consola del proyecto real debe mostrar Spark sin vinculación de facturación antes de activar el ensayo. La aplicación no tiene permisos administrativos para certificar el plan.

| Recurso | Referencia gratuita | Control |
| --- | --- | --- |
| Almacenamiento | 1 GiB en una base gratuita por proyecto | Medición oficial en la consola. Los recibos y bajas se acumulan. No purgarlos sin una estrategia de continuidad. |
| Lecturas | 50.000 por día | Reserva local conservadora para envíos, consultas y páginas. |
| Escrituras | 20.000 por día | Una modificación confirmada consume normalmente tres escrituras. No asumir 20.000 notas diarias. |
| Eliminaciones | 20.000 por día | La baja académica normal utiliza una escritura lógica. El cliente no permite borrar físicamente el registro remoto. |
| Transferencia saliente | 10 GiB por mes | Estimación local por transferencia y tamaño de registros. |

Los avisos del 70 %, 85 % y 95 % se calculan por perfil y equipo para lecturas, escrituras y transferencia. Las lecturas auxiliares, otros dispositivos, índices, reintentos, accesos de consola y operaciones externas pueden producir diferencias. Al alcanzar la reserva preventiva del 95 % o recibir un rechazo por cuota se conserva la cola. Se limita el reintento y se recalcula el período diario según el Pacífico. El tráfico mensual mantiene su propia ventana. La consola es la fuente oficial. Ningún error cambia a Blaze.

## Pruebas ejecutadas

| Ejecución final | Resultado | Evidencia y alcance |
| --- | ---: | --- |
| Node.js de la aplicación | 14/14 | Validaciones, cálculos, inventario y controles generales. |
| Node.js de sincronización | 18/18 | Protocolo, sesión, cuotas, recuperación, concurrencia, bajas y recibos. |
| Firestore Emulator, edición Standard | 6/6 | Reglas reales en el emulador, acceso, transacciones, límites y lecturas incrementales. |
| Playwright general | 508/508 | 127 casos por configuración en Chromium, Firefox, WebKit y Chromium móvil de 360 × 800. Incluye migración, almacenamiento, archivos, copias, historial, notas, asistencia, PWA y grillas de 12.000 celdas. |
| Playwright con emuladores de Auth y Firestore | 3/3 | Circuito completo por motor, varias sesiones aisladas y recuperación en un tercer perfil. |
| **Total local final** | **549/549** | Sin sumar ejecuciones intermedias ni volver a contar GitHub Actions. Son ejecuciones, varias del mismo caso en distintos navegadores. |

[Salida resumida y huellas de archivos](evidencia-sync-23dic.txt) · [Prueba con dispositivos simulados](../sync/lab/devices.test.mjs) · [Pruebas de reglas](../sync/lab/emulator.test.mjs) · [Flujo automatizado](../.github/workflows/test.yml)

En los tres circuitos, una lista con tardanza y justificación llegó a la PC tras cerrar el emisor. La nota 0 llegó automáticamente al reabrir el perfil del teléfono. Se registró otra lista sin red y se comprobó su persistencia tras recarga y reconexión. Se eligió explícitamente entre 7 y 9, se verificó la igualdad de las bases y se probó la negativa ante otra cuenta. Se restauró un paquete cifrado con una nota pendiente en el tercer perfil, se reanudó y se comprobó la nota 8 en destino. En WebKit fue necesario cortar el servidor y bloquear los emuladores para comprobar la recarga, porque el modo de desconexión del controlador de pruebas interrumpía la navegación.

En laboratorio se habilitan únicamente en una copia temporal las direcciones de los dos emuladores de bucle local y se reemplaza la ventana real de Google por una identidad sintética. El código de acceso al SDK y las reglas de Firestore se ejercitan en ese entorno. El paquete distribuido no incorpora esa sustitución. Los dos controles de GitHub Actions aprobaron la suite general, las pruebas unitarias de sincronización y el emulador de reglas. Los tres circuitos con dos emuladores se ejecutaron por separado. Los dos análisis `npm audit` del proyecto y del laboratorio informaron cero avisos en sus árboles instalados. No cubren todo el código, los recursos incorporados manualmente ni la instalación física.

### Reproducción por mantenimiento

Entorno de referencia con Node.js 24, Java 25, Playwright 1.56.1 y Firebase CLI 16.0.1. GitHub Actions usa Node.js 22. Desde la raíz de la rama, con el navegador y las bibliotecas del sistema disponibles, usar los comandos siguientes. Solo se usa el proyecto ficticio `demo-auladoc`. Los puertos 8181 y 9099 deben estar libres.

```sh
npm ci --ignore-scripts
npm ci --prefix sync/lab --ignore-scripts
npx playwright install chromium firefox webkit
node sync/lab/verify.mjs
npm test
node --test sync/*.test.mjs
bash sync/lab/emulate.sh
npx --yes firebase-tools@16.0.1 emulators:exec --only auth,firestore --project demo-auladoc --config sync/firebase.json "node --test --test-force-exit --test-concurrency=1 sync/lab/devices.test.mjs"
npm audit
npm audit --prefix sync/lab
node scripts/docente.mjs ../auladoc-distribucion-vacia
```

## Recuperación y vuelta atrás

| Incidente | Qué hacer y qué queda cubierto |
| --- | --- |
| Pérdida del teléfono o cambio de computadora | Proteger la cuenta. Ante pérdida, suspender el acceso remoto en la consola según la guía. Usar un perfil privado vacío con la misma cuenta y la frase de sincronización para lo ya confirmado. Si se necesita la cola, recuperar el paquete cifrado con pendientes en lugar de iniciar la descarga normal. Se ensayó un tercer navegador. |
| Desinstalación o limpieza del navegador | Primero verificar una copia externa cuando sea posible. El código del perfil no reconstruye una base borrada. Se comprobó la restauración en un perfil nuevo, queda pendiente la desinstalación física. |
| Sin Internet, cuota o caída del proveedor | Seguir guardando localmente, conservar una copia completa independiente y el paquete de pendientes. Al recuperar el servicio, desbloquear y comprobar el panel. Si el proveedor deja de estar disponible, la copia académica independiente se puede restaurar localmente. |
| Actualización fallida | Cerrar formularios, conservar copias antes de actualizar y usar Recuperar versión si la instalación tiene un conjunto anterior válido. Volver al paquete privado comprobado del mismo protocolo. Evitar abrir un perfil vinculado en una edición que desconozca la cola. El primer despliegue privado aún no tiene una segunda versión alojada a la cual volver. |
| Archivo dañado o contraseña incorrecta | Conservar el original. Rechazar la sustitución, recuperar otra copia en un perfil vacío y contrastar conteos, identidades, fechas y notas. |
| Frases y códigos perdidos | El acceso de Google por sí solo no descifra los registros. Mientras exista un equipo accesible, exportar una copia académica cifrada independiente. Sin una clave, un perfil recuperable o un respaldo utilizable puede no haber recuperación. Los cambios nunca enviados ni respaldados se pierden si se pierde el equipo. |

## Comprobación de cierre

| Condición | Situación al 23/12/2026 |
| --- | --- |
| Integración sin alterar producción y distribución restringida | Verificadas en GitHub y en el servicio de alojamiento. |
| Sincronización automática y manual, cambios sin red, idempotencia y conflictos | Verificados con emuladores y sesiones aisladas. Faltan el proyecto real, la PC y el teléfono. |
| Integridad, respaldos y actualización | Pasaron los casos documentados. Pendientes la comprobación física y una actualización del sitio privado con cola activa. No hay garantía general de ausencia de pérdidas. |
| Autenticación y aislamiento | Credencial de Google simulada y reglas verificadas en emulador. Pendientes selector real y verificación del UID en el proyecto de ensayo. |
| Pruebas automatizadas | 549 aprobadas en la ejecución final local. Dos trabajos correctos en GitHub para el código distribuido. |
| Pruebas físicas | Los [20 pasos](vinculacion-spark.md) esperan ejecución y registro por el propietario. La devolución satisfactoria de la edición anterior no valida esta versión. |
| Costos | Sin contratación. Confirmar Spark sin cuenta de facturación antes del primer vínculo y al final de la prueba. |
| Seguridad y datos personales | Falta revisar la configuración efectiva, descartar riesgos críticos o altos pendientes y validar el tratamiento de datos. Los resultados automáticos no habilitan alumnos reales. |
| Publicación | Bloqueada hasta completar lo anterior y contar con autorización expresa. La aplicación de producción sigue en 0.6.8.9. |

La [lista de 600 requisitos](registro-maestro.md), las [684 entradas de ampliación](ampliacion.md) y el [registro histórico de 384 entradas de sincronización](registro-sincronizacion.md) se conservan con sus identificadores. El recuento de pruebas no mide el porcentaje de cumplimiento de esas listas. Diseño adicional, cambios académicos secundarios, gestión institucional, nuevas integraciones y evaluación en línea continúan suspendidos. El paso siguiente es completar la validación, documentar incidencias y volver a probar las correcciones. Solo después corresponde pedir autorización para retomar las mejoras restantes.
