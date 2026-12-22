# Arquitectura y mantenimiento de RC2

> **22/12/2026 · Edición docente privada, RC2.** [Primer uso, validación y límites](inicio-docente.md) · [Guía de uso](uso-22dic.md). El ensayo guiado y la versión pública siguen separados. Las evidencias anteriores corresponden al corte indicado en cada sección.

## Distribución independiente del 22/12

El paquete de uso docente se genera desde la raíz con `node scripts/docente.mjs CARPETA_VACIA`. Usa los recursos de CORE, un Service Worker con versión calculada por contenido, la portada duplicada como acceso.html y las tres licencias locales. Si la versión no coincide, el empaquetado se detiene. Se distribuye en un origen HTTPS privado distinto al ensayo y a producción. La aplicación no envía registros académicos a esos servicios.

La ruta activa la decide vault.js al arrancar. El espacio original utiliza storage.js y el perfil privado guarda su propia base cifrada y sus archivos en AulaDocPrivate. La vista consulta la interfaz común localStore. Ver [sesiones y límites](inicio-docente.md) y [pruebas](../tests/ready.spec.js). Los documentos anteriores conservan su contexto histórico.

## Aplicación local

AulaDoc sigue siendo una aplicación estática en JavaScript. La página carga scripts clásicos en orden, sin compilación. Los módulos comparten algunas funciones y contexto global. Migrar los manejadores heredados a módulos ES con importaciones explícitas es trabajo pendiente. La separación actual permite evolucionar una función por vez.

| Código | Responsabilidad |
| --- | --- |
| `index.html`, `app.css`, `interface.js` | Estructura, estilos petróleo y gris, etiquetas, foco modal, navegación adaptable, avisos de error y arranque. |
| `app.js` | Vistas y acciones heredadas, formularios, fecha local, filtros y utilidades comunes. |
| `storage.js` | Validación, normalización, persistencia, cambios por colección, índices, conflictos y papelera. |
| `recovery.js`, `selective.js` | Copias, cifrado opcional, revisión y recuperación por alcance. |
| `metrics.js`, `academic.js`, `assessment.js` | Cálculo por cursada, ficha, reglas, rúbricas, resultados y correcciones. |
| `school.js`, `cycles.js` | Inscripción, movimientos, reportes, cierres, generación de bloques y reprogramación. |
| `grid.js`, `exchange.js` | Edición paginada, borrador por identificador y columna, importación y exportación. |
| `teaching.js`, `agenda.js`, `workload.js`, `dashboard.js` | Plan, libro, conciliación por fecha con las listas, documentos, comunicaciones, calendario, horarios, tareas e indicadores. |
| `pwa.js`, `sw.js`, `rescate.html`, `rescate.js` | Instalación, actualización, caché local y selección de versión. |
| `trajectory.js` | Identificación entre cursadas de una institución y traslados con conservación del registro original. |
| `indicators.js` | Umbrales por materia y seguimiento por primera inscripción observada en la institución y carrera. Se informan exclusiones de identidad. |
| `reschedule.js` | Historial opcional en `workSlots[].moves`. La proyección por fecha aplica una excepción a la vez sobre el horario habitual. La anulación queda registrada. |
| `preview.js` | Lectura en memoria de un archivo local elegido por el usuario. El texto se inserta como texto plano. Los bytes quedan fuera de la base y de las copias. |
| `campuses.js` | Padrón opcional de la institución. El identificador de sede se valida en su institución. El nombre al cierre permanece en la materia. |
| `sittings.js` | Registro docente de mesas por inscripción, con identificadores, fechas, escala, correcciones y anulaciones. Los exámenes no ingresan al cálculo de notas. |
| `module-json.js` | Lectura e intercambio de cuatro módulos. Índices de identidad, conflictos por fila, revisión previa y escritura atómica. |
| `pilot/` | Entorno institucional de práctica en otro origen, excluido de los recursos de la PWA y del servidor docente. |

## Persistencia y recuperación

La unidad transaccional de trabajo es una operación docente. `db()` devuelve una copia de la última revisión confirmada. `mutate` aplica un cambio síncrono sobre una copia y espera `commit`. Los formularios asíncronos tienen que esperar esa confirmación antes de cerrar. El contrato de migración conserva los campos que desconoce.

- **Arranque**. Abrir `AulaDocLocal`, esquema IndexedDB 2. Si falta `state/main`, leer `auladoc_v061` y luego `auladoc_v05`. Validar fechas, tipos, identificadores, relaciones y duplicados. Mapear `plan` de RC1 a `units` cuando corresponda, sin quitar el campo antiguo. Si existe marcador de migración y falta la base, detener el arranque normal. Una versión futura de esquema se protege contra sobrescritura.
- **Confirmación**. Verificar en la transacción de escritura la revisión y el contenido de partida. Guardar estado, proyección por registro y cambios auxiliares. Volver a leer el contenido y la revisión antes de confirmar. En la primera migración, leer otra vez después de completar la transacción. El texto fuente en localStorage no se elimina. La igualdad verifica la representación normalizada. Los recorridos históricos además comparan los campos originales sobre datos de prueba.
- **Almacenes**. `state` contiene el documento canónico, esquema, revisión, dispositivo y hora. `records` contiene filas por colección e ID, con índices por materia, persona y fecha. `backups`, `history` y `trash` guardan los niveles de recuperación. `outbox` se reserva para una conexión futura autenticada y permanece vacío en modo personal.
- **Concurrencia**. BroadcastChannel avisa a otras pestañas. La comparación dentro de IndexedDB también rechaza escrituras obsoletas si el canal no llega. Error de cuota, validación o aborto conserva la última revisión. Las preferencias visuales siguen en localStorage.
- **Compatibilidad**. El esquema de la base es distinto del formato operativo 61 y de la versión del sobre de exportación 63. También se aceptan sobres históricos 5, 61 y 70. Hay sobres propios para copias parciales y cifradas. Nunca restaurar una copia nueva sobre una edición antigua sin un ensayo en otro perfil.
- **Auditoría**. Hasta 1.000 operaciones con hora y cantidades por colección, detalle de campos e ID de hasta 50 elementos por operación. El historial RC1 se muestra por separado del cálculo de cambios. Hasta 100 grupos ordinarios eliminados y grupos académicos protegidos de la rotación, verificación de conflictos y recuperación de asistencias de compañeros que hayan cambiado. Las instantáneas diarias se renuevan con actividad. La copia de un día no equivale a una por clase.
- **Límite**. Varias vistas todavía deserializan el estado completo. El documento canónico, los índices y las copias consumen espacio adicional. Probar acumulación de varios años, cuotas y equipos de baja memoria antes de aumentar los volúmenes admitidos. No existe garantía de conservación si el navegador limpia el origen.

Al iniciar se reutiliza el documento validado para la primera pantalla. Las grillas consultan la revisión local y el estado de las otras pestañas antes de guardar. El borrador conserva solo ediciones. Cada fecha consulta su lista de asistencia sin duplicar cada celda en otro mapa. La transacción final mantiene la comparación contra la revisión persistida, aunque el navegador no disponga de BroadcastChannel.

## Reglas y experiencia de uso

La medición de asistencia usa P más las fracciones asignadas a T y J, dividido por las marcas válidas. Una clase sin marca no produce un cero. La fecha de alta y movimientos determinan qué listas están incompletas. El cálculo de faltas conserva por defecto la base de cursada completa. La opción de materia `alertRules.attendanceBasis = enrollment` limita el calendario y los estados considerados a partir de la inscripción. Conserva la lista original. El margen es la parte entera no negativa del máximo de ausencias menos las ausencias equivalentes. El disponible se limita a las clases previstas aún sin marca. Solo hay aviso de límite académico si quedan encuentros y el margen es de una falta o menos. Una alarma por racha considera la mayor secuencia de A del historial. Las alertas de nota y el promedio usan el mismo resultado por grupo de evaluación y recuperatorios. Los intentos completos se conservan en la ficha. La condición sugerida exige datos suficientes, asistencia, trabajos prácticos, obligatorias y promedio. La confirmación manual es independiente.

La identidad académica es la matrícula por cursada. No se presume que dos inscripciones del mismo nombre correspondan a una sola persona. Las fechas se almacenan en ISO y se editan como día, mes y año. Los períodos de los reportes se pueden ajustar. El horario habitual y la semana efectiva distinguen intervalos que se tocan de los que se solapan y comprueban el día efectivo.

Los formularios agrupan los datos frecuentes al principio. Los detalles de horario, escala y corrección de importaciones se despliegan a demanda. Las etiquetas y acciones repetidas facilitan reconocer el destino. El asistente automatiza encabezados sin impedir su corrección. Los estados incluyen texto, los botones frecuentes mantienen posición y el guardado informa su resultado. La paleta clara se mantuvo para controlar legibilidad. Queda pendiente validar un tema oscuro y medir comprensión, rapidez y esfuerzo con docentes.

### Calendario, planificación e informes

Los campos opcionales `events[].recessEnd` y `units[].plannedStart` guardan fechas ISO inclusivas. Al guardar un intervalo de receso se valida su orden, duración y compatibilidad con registros del alcance. El evento se guarda una sola vez. El calendario, los avisos, el horario efectivo y el libro derivan los días afectados. La exportación ICS usa fin exclusivo y el Excel, fin inclusivo. Las unidades nuevas de una cursada duplicada pierden ambos límites temporales. Una instancia antigua puede ignorar estos campos. Para volver a una edición anterior, conservar las dos copias y evitar editar recesos o listas desde esa edición.

`unitPace` estima el avance hasta ayer según días hábiles de cursada y las horas efectivas vinculadas hasta hoy. Solo genera avisos para unidades abiertas. El comparativo del tablero usa inscripciones con valores finitos y omite diferencias de promedios si hay escalas distintas. La pertenencia al ciclo se define por el año de inicio. Los cortes por cuatrimestre corresponden al régimen declarado de las materias, sin imputar fracciones de materias anuales. Las comparaciones y los desgloses se generan a pedido.

## PWA

### Comprobación de los archivos sin red

La instalación lee de nuevo cada recurso tras guardarlo. En la prueba de reinicio con un perfil persistente de WebKit, Cache Storage aceptaba la escritura y luego no devolvía archivos. En ese caso el worker intenta guardar exclusivamente los archivos estáticos de la versión en otra base IndexedDB, separada por alcance y por edición de pruebas. Usa una sola transacción y verifica la copia antes de activar la versión. Si ambas vías fallan, no se confirma la disponibilidad. Cada mecanismo conserva la edición actual y hasta una anterior de ese mecanismo. Al cambiar de mecanismo puede faltar la reversión a la edición previa.

El botón de instalación y la guía consultan al worker mediante `CHECK_OFFLINE` antes de indicar que los archivos están disponibles. La comprobación de recursos se complementa con una prueba de cierre del proceso y reapertura del mismo perfil tras apagar el servidor. La simulación de WebKit mantiene habilitada la red del motor en esa reapertura porque su modo avión simulado intercepta la navegación antes de consultar al worker. El servidor continúa apagado y se comprueba que una URL ajena a la caché sea inaccesible.

### Instalación y actualizaciones

El manifiesto usa alcance y arranque relativos. El worker precarga la lista cerrada `CORE`. El nombre de caché se distingue por dirección y huella de contenido. `scripts/check.mjs` comprueba sintaxis, rutas de la página, dimensiones PNG y huella de archivos. El servidor de prueba solo expone los recursos permitidos y el worker. Excel se entrega localmente. Las páginas de recuperación pueden elegir la versión de recursos anterior disponible. La selección no cambia el esquema de datos.

Las actualizaciones solicitadas en la interfaz bloquean formularios y listas abiertos y requieren instantánea previa. Las otras pestañas reciben aviso y permanecen abiertas. Si el navegador activa un worker en espera tras cerrar todos los clientes, esa activación puede ocurrir sin pasar por el botón. El respaldo diario y el externo siguen siendo necesarios. La conectividad del navegador es una señal de red, no una comprobación de Google Drive.

## Verificación y publicación

1. Partir de una revisión identificada de `dev-v070`. Verificar que la rama principal continúa en la revisión estable. Mantener una copia del [código estable v0.6.8.9](https://github.com/ppdperez-hue/Auladoc/archive/3d8107f8120794a9fa94e5fd35589602d024ce52.zip) y una copia externa de datos del usuario en su poder.
2. Ejecutar las órdenes del [README](../README.md) en Node 22 actualizado. Tras editar activos regenerar la huella y revisar qué se modificó. `npm test` debe finalizar sin errores, omisiones ni reintentos. Comparar el mismo SHA en Actions. Los fallos conservan traza y captura en el directorio local de resultados.
3. Revisar [pruebas físicas](pruebas-manuales.md), compatibilidad con copias de producción anonimizadas, permisos, normativa y reversión. Documentar los dispositivos autorizados. Abrir cualquier propuesta hacia producción solo con autorización, resultados y revisión independiente. Configurar un control obligatorio de rama en GitHub antes de permitir publicación normal. La ausencia de despliegue en el workflow evita publicar por ese camino. No se cambiaron las protecciones administrativas.
4. Si en el futuro se autoriza publicar, preservar el enlace habitual, desplegar de forma coherente el conjunto de activos y validar el manifiesto, arranque, almacenamiento, cambios, descargas y apertura sin red en la dirección final. Conservar el hash liberado y el resultado de la prueba. La versión actual sigue fuera de producción.

## Reversión ante fallos

Detener la distribución. Guardar el último JSON legible y el original de recuperación sin borrar el perfil. Intentar `rescate.html` solo entre compilaciones compatibles. Si falla la base, elegir una instantánea por fecha y comparar la vista previa. Para una reversión pública futura se requiere restaurar el paquete estable, comprobar el alcance y retiro controlado del worker cuando el destino ya no lo utilice y ensayar primero en un origen aislado. El localStorage antiguo quedó congelado al migrar. Retroceder a v0.6.8.9 sin trasladar las operaciones recientes mostraría datos antiguos. Conciliar los cambios posteriores y verificar una copia compatible antes de volver a escribir. Un rollback de código por sí solo nunca certifica la recuperación de datos.

## Ampliación del 16/12/2026

La lectura de archivos sigue en el cliente. `import-guard.js` se carga antes de `exchange.js` y antes de abrir formularios. Comprueba el formato del respaldo cifrado y la estructura preliminar de la planilla. El asistente de intercambio conserva el control de dimensiones y la vista previa. El método común de descarga avisa antes de emitir JSON en claro. `scripts/components.mjs` y `scripts/check-plan.mjs` corren con Node durante los controles. No se distribuyen en la aplicación offline.

### Decisiones para la interfaz futura

Mantener un solo modelo, almacenamiento, enrutamiento y conjunto de acciones. Las dos modalidades son vistas del mismo espacio de trabajo. El escritorio conservará orden, tamaño, visibilidad y accesos por institución. La modalidad contextual, propuesta como inicial, consultará datos reales de cursada, horario y tareas mediante reglas locales que sugieren acciones y explican el motivo. La confirmación docente seguirá siendo obligatoria antes de modificar la información académica.

Las preferencias visuales tendrán almacenamiento separado y versionado. Su restablecimiento debe dejar intactos los datos académicos. La [especificación](ampliacion.md) conserva colores, fuentes candidatas, tamaños, duraciones y límites para las dos modalidades. Sus valores son de diseño, sujetos a contraste, licencia, medición en dispositivos y [pruebas de usabilidad](pruebas-ampliacion.md). Se usa como referencia [WCAG 2.2](https://www.w3.org/TR/WCAG22/) nivel AA. Ninguna decisión de diseño equivale a acreditar conformidad.
