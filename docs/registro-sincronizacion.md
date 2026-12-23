# Registro de sincronización · corte del 21/12/2026

> **23/12/2026 · Integración privada para 2027.** La [situación actual y los criterios de aceptación](integracion-2027.md) y la [guía de conexión con las 20 pruebas físicas](vinculacion-spark.md) tienen prioridad sobre este corte histórico. Se conservan sus 384 filas y sus evidencias originales. El ensayo con emuladores fue satisfactorio. Falta validar el servicio real y ambos equipos.

> **22/12/2026 · Sin pruebas.** [Recuperación de la cola y resolución conjunta de conflictos](https://github.com/ppdperez-hue/Auladoc/blob/5657ae16999325899ddda29a903871cad05e5533/docs/continuidad-22dic.md). Los recuentos y evidencias anteriores conservan su fecha de corte.

[Plan original](registro-maestro.md) · [Ampliación](ampliacion.md) · [Informe y evidencias](https://github.com/ppdperez-hue/Auladoc/blob/5657ae16999325899ddda29a903871cad05e5533/docs/informe-sync.md) · [Manual](https://github.com/ppdperez-hue/Auladoc/blob/5657ae16999325899ddda29a903871cad05e5533/docs/manual-sync.md)

Cada S conserva la sección del traspaso. La segunda cifra identifica un punto dentro de ella. S24 mantiene el orden de prioridad. S20, S21 y S29 relacionan pruebas, protocolo y entrega. Se agrupan los antecedentes descriptivos y se separan las acciones. Las referencias a los mismos objetivos no suman avance adicional a los 600 puntos ni a las 684 entradas de la ampliación.

V significa implementado y verificado dentro del alcance indicado, con perfiles ficticios en laboratorio. E indica en desarrollo o comprobación parcial. N indica no iniciada. C indica implementada sin prueba. F requiere prueba física posterior. B depende de un actor o servicio externo. D se difiere por el motivo de la fila. Una V de laboratorio no habilita el uso con alumnos reales.

Las dependencias críticas son el aislamiento de perfiles, la recuperación de claves y la verificación en un servicio autorizado. Las obligaciones de accesibilidad, costo cero, conservación y separación de producción rigen todas las secciones.

| Clasificación de seguimiento | Filas |
|---|---:|
| V · Verificadas en su alcance | 224 |
| E · En desarrollo o con prueba parcial | 113 |
| N · Sin iniciar | 1 |
| C · Implementadas sin prueba | 0 |
| F · Prueba física futura | 20 |
| B · Dependencia externa | 18 |
| D · Diferidas | 8 |
| **Total de entradas** | **384** |

Las 20 referencias F incluyen los 18 pasos de un mismo protocolo, el reinicio de un equipo y la referencia de prioridad de S24. No representan 20 pedidos al usuario. Las V incluyen revisiones documentales y pruebas de laboratorio. Dividir ese número por el total no mide el avance de la aplicación.

## S01 · Objetivo general

Relación con el plan general · 456–468

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S01.01 | Continuar la rama independiente e integrar el seguimiento al plan | V | Auditoría y registro |
| S01.02 | Mantener el trabajo docente entre equipos, incluso sin red | E | Ensayo local, falta un servicio validado y una instalación física |

## S02 · Repositorio y ramas

Relación con el plan general · 2, 9, 596

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S02.01 | Verificar producción, desarrollo y rama de sincronización | V | Comparación del historial y referencias |
| S02.02 | Conservar las ramas y la producción separadas | V | Comparación del historial y referencias |

## S03 · Restricción económica obligatoria

Relación con el plan general · 455, 477, 594

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S03.01 | El costo operativo deberá ser de $0 | V | Política económica del laboratorio y revisión de Spark |
| S03.02 | No contratar servicios pagos | V | Política económica del laboratorio y revisión de Spark |
| S03.03 | No registrar tarjetas de crédito | V | Política económica del laboratorio y revisión de Spark |
| S03.04 | No habilitar facturación automática | V | Política económica del laboratorio y revisión de Spark |
| S03.05 | No activar períodos de prueba que posteriormente generen cargos | V | Política económica del laboratorio y revisión de Spark |
| S03.06 | No utilizar servicios que obliguen a contratar planes comerciales | V | Política económica del laboratorio y revisión de Spark |
| S03.07 | Priorizar herramientas gratuitas y de código abierto | V | Política económica del laboratorio y revisión de Spark |
| S03.08 | Verificar las condiciones oficiales vigentes de Firebase Spark | V | Política económica del laboratorio y revisión de Spark |
| S03.09 | Implementar mecanismos de protección frente al agotamiento de cuotas | E | Estimador de un perfil, sin consumo global oficial |
| S03.10 | Mantener el funcionamiento local cuando el servicio remoto no esté disponible | V | Política económica del laboratorio y revisión de Spark |
| S03.11 | Garantizar que los datos puedan exportarse y migrarse a otro proveedor | E | JSON académico comprobado. Falta migrar recibos y cursor a otro servicio |
| S03.12 | Evitar dependencias innecesarias de servicios comerciales | V | Política económica del laboratorio y revisión de Spark |

## S04 · Trabajo realizado en la rama dev-sync

Relación con el plan general · 2, 571

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S04.01 | Revisar los once archivos de la rama inicial y su relación con la aplicación | V | Informe, componentes y pruebas iniciales |

## S05 · Registro de commits realizados

Relación con el plan general · 2, 571

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S05.01 | Contrastar los doce commits desde 1521dc4 hasta 08a01c9 | V | Cadena y base de ramas en el informe |

## S06 · Estado verificado de las pruebas

Relación con el plan general · 507, 546

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S06.01 | Recuperar la ejecución inicial, cantidad de casos y cobertura disponible | V | Job 153666645529. Cobertura reconstruida por separado |

## S07 · Núcleo criptográfico implementado

Relación con el plan general · 433, 443, A04, A05

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S07.01 | Web Crypto API | V | core.test, replica.spec y descripción del protocolo |
| S07.02 | AES-GCM de 256 bits | V | core.test, replica.spec y descripción del protocolo |
| S07.03 | PBKDF2 | V | core.test, replica.spec y descripción del protocolo |
| S07.04 | SHA-256 | V | core.test, replica.spec y descripción del protocolo |
| S07.05 | 600.000 iteraciones | V | core.test, replica.spec y descripción del protocolo |
| S07.06 | Salt de 16 bytes | V | core.test, replica.spec y descripción del protocolo |
| S07.07 | Vector de inicialización aleatorio de 12 bytes | V | core.test, replica.spec y descripción del protocolo |
| S07.08 | Claves criptográficas no exportables | V | core.test, replica.spec y descripción del protocolo |
| S07.09 | Frase de contraseña de al menos 12 caracteres | V | core.test, replica.spec y descripción del protocolo |
| S07.10 | Autenticación criptográfica de metadatos | V | core.test, replica.spec y descripción del protocolo |
| S07.11 | Verificación de propietario, revisión e identificador de operación | V | core.test, replica.spec y descripción del protocolo |
| S07.12 | Diseñar el aprovisionamiento seguro de claves entre dispositivos | E | Código y frase en perfiles ficticios. Falta distribución protegida y validación de la cuenta real |
| S07.13 | Definir cómo compartir y recuperar el salt | E | Código y frase en perfiles ficticios. Falta distribución protegida y validación de la cuenta real |
| S07.14 | Implementar recuperación segura de acceso | E | Reingreso con código y frase, sin recuperación de una frase perdida |
| S07.15 | Evaluar rotación de claves | V | Informe, sección Rotación y almacenamiento local. Implementación diferida |
| S07.16 | Implementar bloqueo de sesión | E | Bloqueo de la clave de transporte. La base sigue legible |
| S07.17 | Evitar almacenamiento inseguro de contraseñas | V | core.test, replica.spec y descripción del protocolo |
| S07.18 | Evaluar cifrado integral de la base local | V | Informe, exposición de proyecciones y copias. La base sigue sin cifrado integral |
| S07.19 | Garantizar que cada registro esté criptográficamente vinculado también a su identificador y tipo de entidad | V | core.test, replica.spec y descripción del protocolo |
| S07.20 | Incorporar protección frente a sustitución de registros y ataques de repetición | E | Control local de revisiones y acuses. Sin testigo externo de un retroceso global |
| S07.21 | Revisar límites de tamaño antes del cifrado y descifrado | V | core.test, replica.spec y descripción del protocolo |
| S07.22 | Evaluar exposición de metadatos | V | core.test, replica.spec y descripción del protocolo |
| S07.23 | Revisar seguridad ante XSS y compromiso del dispositivo | E | Revisión del código nuevo. Sigue el riesgo en un equipo desbloqueado |

## S08 · Compatibilidad con Firebase

Relación con el plan general · 451, 456, 464, 482

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S08.01 | Formato binario | V | codec, límites y SDK web en tres motores |
| S08.02 | Longitud del vector de inicialización | V | codec, límites y SDK web en tres motores |
| S08.03 | Tamaño del contenido cifrado | V | codec, límites y SDK web en tres motores |
| S08.04 | Identidad | V | codec, límites y SDK web en tres motores |
| S08.05 | Número de revisión | V | codec, límites y SDK web en tres motores |
| S08.06 | Identificador de operación | V | codec, límites y SDK web en tres motores |
| S08.07 | Probar con el SDK oficial real | V | codec, límites y SDK web en tres motores |
| S08.08 | Verificar compatibilidad entre navegadores | V | codec, límites y SDK web en tres motores |
| S08.09 | Revisar límites de documentos | V | codec, límites y SDK web en tres motores |
| S08.10 | Diseñar fragmentación de registros cuando corresponda | D | Se rechazan registros grandes hasta definir una fragmentación transaccional segura |
| S08.11 | Evitar sincronizar la base completa ante cada modificación | V | codec, límites y SDK web en tres motores |
| S08.12 | Evaluar consumo de almacenamiento, lecturas, escrituras y tráfico | E | Reservas simuladas, sin consumo agregado del proveedor |
| S08.13 | Alinear los límites de validación del núcleo criptográfico, adaptador y reglas del servidor | V | codec, límites y SDK web en tres motores |

## S09 · Conexión transaccional

Relación con el plan general · 462–466

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S09.01 | Verificación de usuario autenticado | V | transaction.test, recibos históricos y emulator.test |
| S09.02 | Comparación de revisiones | V | transaction.test, recibos históricos y emulator.test |
| S09.03 | Escrituras transaccionales | V | transaction.test, recibos históricos y emulator.test |
| S09.04 | Detección de duplicados recientes | V | transaction.test, recibos históricos y emulator.test |
| S09.05 | Conflictos entre versiones | V | transaction.test, recibos históricos y emulator.test |
| S09.06 | Rechazo de identificadores inválidos | V | transaction.test, recibos históricos y emulator.test |
| S09.07 | Registro persistente de operaciones procesadas | V | transaction.test, recibos históricos y emulator.test |
| S09.08 | Identificadores únicos | V | transaction.test, recibos históricos y emulator.test |
| S09.09 | Huellas criptográficas | V | transaction.test, recibos históricos y emulator.test |
| S09.10 | Confirmaciones verificables | V | transaction.test, recibos históricos y emulator.test |
| S09.11 | Retención limitada de operaciones | D | Los recibos del ensayo se retienen. Falta definir un horizonte seguro para equipos ausentes |
| S09.12 | Protección frente a reutilización de identificadores | V | transaction.test, recibos históricos y emulator.test |
| S09.13 | Transacciones consistentes entre registros y confirmaciones | V | transaction.test, recibos históricos y emulator.test |

## S10 · Cola persistente offline

Relación con el plan general · 49, 54–55, 461

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S10.01 | `outbox` | V | replica.spec, restart.test y cola histórica |
| S10.02 | `academic` | V | replica.spec, restart.test y cola histórica |
| S10.03 | Pruebas reales de IndexedDB | V | replica.spec, restart.test y cola histórica |
| S10.04 | Persistencia tras cerrar y abrir el navegador | V | replica.spec, restart.test y cola histórica |
| S10.05 | Persistencia tras reiniciar el dispositivo | F | Se reinició el navegador. Falta reiniciar el equipo físico |
| S10.06 | Recuperación después de cierres inesperados | E | Cierre con confirmación en tránsito. Falta corte abrupto del sistema |
| S10.07 | Reintentos automáticos con espera exponencial | V | replica.spec, restart.test y cola histórica |
| S10.08 | Control de múltiples pestañas | V | replica.spec, restart.test y cola histórica |
| S10.09 | Prevención de sincronizaciones concurrentes | V | replica.spec, restart.test y cola histórica |
| S10.10 | Recuperación ante agotamiento de almacenamiento | E | Se conserva la transacción. Liberación y reintento reales pendientes |
| S10.11 | Control de operaciones bloqueadas | E | Hay pausa y comparación. Falta rescate de una operación irrecuperable |
| S10.12 | Registro persistente de conflictos | V | replica.spec, restart.test y cola histórica |
| S10.13 | Reanudación después de perder conexión | V | replica.spec, restart.test y cola histórica |
| S10.14 | Limpieza segura de operaciones confirmadas | V | replica.spec, restart.test y cola histórica |
| S10.15 | Tratamiento de errores permanentes y temporales | V | replica.spec, restart.test y cola histórica |
| S10.16 | Protección de la cola al cambiar de usuario | E | Se rechaza otro titular. Falta aislamiento de la base completa |

## S11 · Guardado académico atómico

Relación con el plan general · 45–55, 61–65, 461

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S11.01 | Identificar el esquema real de IndexedDB de AulaDoc | V | AulaDocLocal v2, storage.spec y pruebas de reversión |
| S11.02 | Revisar los métodos actuales de persistencia | V | AulaDocLocal v2, storage.spec y pruebas de reversión |
| S11.03 | Diseñar la migración correspondiente | V | AulaDocLocal v2, storage.spec y pruebas de reversión |
| S11.04 | Incorporar la cola dentro de una arquitectura transaccional consistente | V | AulaDocLocal v2, storage.spec y pruebas de reversión |
| S11.05 | Garantizar que el guardado académico y la operación pendiente se confirmen juntos | V | AulaDocLocal v2, storage.spec y pruebas de reversión |
| S11.06 | Garantizar la reversión completa si falla cualquiera de ellos | V | AulaDocLocal v2, storage.spec y pruebas de reversión |
| S11.07 | Mantener compatibilidad con respaldos anteriores | E | Se ejercitó el JSON de la aplicación, no la importación automática de la antigua cola experimental |
| S11.08 | Evitar crear bases paralelas permanentes que puedan generar divergencias | V | AulaDocLocal v2, storage.spec y pruebas de reversión |
| S11.09 | Verificar que no se pierdan datos existentes | E | Perfiles sintéticos y recuperación comprobados. Falta migración desplegada |
| S11.10 | Probar actualización y reversión de versiones | E | PWA normal verificada, cambio de versión con cola vinculada pendiente |

## S12 · Resolución de conflictos

Relación con el plan general · 463, 465–467

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S12.01 | Pantalla real de resolución | V | Conflictos de lista, nota, revisión sucesiva y baja |
| S12.02 | Comparación de valores anteriores y nuevos | E | Compara local y remoto. Falta el ancestro común |
| S12.03 | Identificación del dispositivo cuando sea posible | E | Se muestra el equipo local. No se revela el identificador remoto |
| S12.04 | Fecha informativa de modificación | E | Hora de observación local, sin reloj remoto autenticado |
| S12.05 | Conservación del historial | E | Últimas 100 decisiones. Sin archivo institucional |
| S12.06 | Resolución individual y múltiple | E | Se resuelve por registro. Falta acción conjunta entre entidades |
| S12.07 | Combinación segura de modificaciones independientes | E | Se conservan registros independientes. No hay fusión campo a campo |
| S12.08 | Tratamiento de operaciones dependientes | E | Revisiones del mismo registro incluidas. Dependencias cruzadas pueden bloquear un lote |
| S12.09 | Resolución de conflictos cuando existen varias revisiones pendientes | V | Conflictos de lista, nota, revisión sucesiva y baja |
| S12.10 | Conflictos entre edición y eliminación | V | Conflictos de lista, nota, revisión sucesiva y baja |
| S12.11 | Eliminaciones mediante tombstones | V | Conflictos de lista, nota, revisión sucesiva y baja |
| S12.12 | Registro de decisiones | V | Conflictos de lista, nota, revisión sucesiva y baja |
| S12.13 | Revalidación transaccional después de elegir una versión | V | Conflictos de lista, nota, revisión sucesiva y baja |

## S13 · Autenticación con Google

Relación con el plan general · 440–447, A05

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S13.01 | Inicio de sesión | E | Controlador con proveedor simulado. Falta validación real |
| S13.02 | Selección de cuenta | E | Controlador con proveedor simulado. Falta validación real |
| S13.03 | Persistencia de sesión | E | Controlador con proveedor simulado. Falta validación real |
| S13.04 | Detección de cambios de usuario | E | Controlador con proveedor simulado. Falta validación real |
| S13.05 | Cierre de sesión | E | Controlador con proveedor simulado. Falta validación real |
| S13.06 | Inicio mediante ventana emergente | E | Controlador con proveedor simulado. Falta validación real |
| S13.07 | Alternativa mediante redirección | E | Controlador con proveedor simulado. Falta validación real |
| S13.08 | Configurar Firebase Authentication | B | Proyecto, proveedor y dominio sin configurar. No se usaron credenciales |
| S13.09 | Habilitar Google como proveedor | B | Proyecto, proveedor y dominio sin configurar. No se usaron credenciales |
| S13.10 | Configurar dominios autorizados | B | Proyecto, proveedor y dominio sin configurar. No se usaron credenciales |
| S13.11 | Probar autenticación desde GitHub Pages | B | Proyecto, proveedor y dominio sin configurar. No se usaron credenciales |
| S13.12 | Probar desde la PWA instalada | B | Proyecto, proveedor y dominio sin configurar. No se usaron credenciales |
| S13.13 | Probar en Android y otros dispositivos disponibles | B | Proyecto, proveedor y dominio sin configurar. No se usaron credenciales |
| S13.14 | Revisar restricciones de redirección y almacenamiento del navegador | E | Diseño conservador. Faltan dominios y navegadores reales |
| S13.15 | Verificar persistencia de sesión | B | Proyecto, proveedor y dominio sin configurar. No se usaron credenciales |
| S13.16 | Implementar aislamiento local por usuario | E | Aislamiento lógico de la cola. Base local de un solo titular |
| S13.17 | Implementar bloqueo y desbloqueo criptográfico | E | Clave en memoria. No se bloquea toda la aplicación |
| S13.18 | Revisar expiración y revocación de sesiones | B | Proyecto, proveedor y dominio sin configurar. No se usaron credenciales |
| S13.19 | Evitar exposición de datos al cambiar de cuenta | E | Se detiene el transporte, siguen legibles los datos locales |
| S13.20 | Permitir continuar en modo exclusivamente local | V | Modo local y controlador de autenticación |

## S14 · Panel de sincronización

Relación con el plan general · 468, A21, A39–A42

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S14.01 | Inicio de sesión | E | Desbloqueo y cierre del laboratorio. Sin sesión Google real |
| S14.02 | Cierre de sesión | E | Desbloqueo y cierre del laboratorio. Sin sesión Google real |
| S14.03 | Sincronización manual | V | Panel de laboratorio, replica.spec y axe |
| S14.04 | Estado de conexión | V | Panel de laboratorio, replica.spec y axe |
| S14.05 | Estado de sincronización | V | Panel de laboratorio, replica.spec y axe |
| S14.06 | Operaciones pendientes | V | Panel de laboratorio, replica.spec y axe |
| S14.07 | Conflictos | V | Panel de laboratorio, replica.spec y axe |
| S14.08 | Errores | V | Panel de laboratorio, replica.spec y axe |
| S14.09 | Integrarlo en la configuración general de AulaDoc | E | Accesos de laboratorio en menú y espacio de trabajo. Falta incorporarlos a la entrega general |
| S14.10 | Incorporar acceso rápido desde el tablero | E | Accesos de laboratorio en menú y espacio de trabajo. Falta incorporarlos a la entrega general |
| S14.11 | Mostrar última sincronización exitosa | V | Panel de laboratorio, replica.spec y axe |
| S14.12 | Mostrar cantidad de operaciones pendientes | V | Panel de laboratorio, replica.spec y axe |
| S14.13 | Mostrar errores con explicaciones comprensibles | E | Mensajes por grupo. Falta detalle de relaciones y rescate |
| S14.14 | Mostrar conflictos pendientes de resolución | V | Panel de laboratorio, replica.spec y axe |
| S14.15 | Incorporar progreso real de sincronización | V | Panel de laboratorio, replica.spec y axe |
| S14.16 | Mostrar estado de almacenamiento y cuotas | E | Espacio estimado y reservas por perfil |
| S14.17 | Mostrar dispositivo vinculado cuando corresponda | E | Identificador de este equipo únicamente |
| S14.18 | Incorporar configuración de sincronización automática | E | Optativa al reconectar. Sin escucha permanente |
| S14.19 | Incorporar opción de pausar sincronización | V | Panel de laboratorio, replica.spec y axe |
| S14.20 | Diferenciar conexión a Internet de disponibilidad efectiva del servidor | V | Panel de laboratorio, replica.spec y axe |
| S14.21 | Implementar accesibilidad y navegación por teclado | E | Teclado y axe. Falta lector de pantalla en equipo real |
| S14.22 | Adaptarlo a PC, tablet y celular | E | PC y ancho de 360 px simulados. Falta tablet y validación física |

## S15 · Sincronización bidireccional

Relación con el plan general · 456–468

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S15.01 | Envío de cambios locales | V | Replicación incremental por estado y cursor |
| S15.02 | Descarga de cambios remotos | V | Replicación incremental por estado y cursor |
| S15.03 | Actualizaciones incrementales | V | Replicación incremental por estado y cursor |
| S15.04 | Identificadores UUID | V | Replicación incremental por estado y cursor |
| S15.05 | Revisiones por entidad | V | Replicación incremental por estado y cursor |
| S15.06 | Cursor persistente de sincronización | V | Replicación incremental por estado y cursor |
| S15.07 | Procesamiento ordenado | V | Replicación incremental por estado y cursor |
| S15.08 | Confirmaciones verificables | V | Replicación incremental por estado y cursor |
| S15.09 | Recuperación de cambios omitidos | E | Se recupera el último estado, no cada versión intermedia |
| S15.10 | Sincronización inicial de dispositivos nuevos | V | Replicación incremental por estado y cursor |
| S15.11 | Reconciliación de estados | E | Se detiene ante relaciones inválidas o retroceso. Sin reconciliación global |
| S15.12 | Eliminaciones sincronizadas | V | Replicación incremental por estado y cursor |
| S15.13 | Control de duplicados | V | Replicación incremental por estado y cursor |
| S15.14 | Recuperación ante interrupciones | E | Reinicio con acuse perdido. Sin prueba de apagado físico |
| S15.15 | Actualización atómica del cursor y los registros locales | V | Replicación incremental por estado y cursor |

## S16 · Integración progresiva por módulos

Relación con el plan general · 77–378, 461

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S16.01 | Instituciones | V | Prueba de 12 colecciones, enlaces anidados y envío de un solo cambio |
| S16.02 | Sedes | V | Prueba de 12 colecciones, enlaces anidados y envío de un solo cambio |
| S16.03 | Materias | V | Prueba de 12 colecciones, enlaces anidados y envío de un solo cambio |
| S16.04 | Estudiantes | V | Prueba de 12 colecciones, enlaces anidados y envío de un solo cambio |
| S16.05 | Matrículas | E | Inscripción por alumno y materia. Sin entidad separada |
| S16.06 | Asistencia | V | Prueba de 12 colecciones, enlaces anidados y envío de un solo cambio |
| S16.07 | Calificaciones | V | Prueba de 12 colecciones, enlaces anidados y envío de un solo cambio |
| S16.08 | Evaluaciones | E | Configuración incluida en la materia, evaluación online pausada |
| S16.09 | Condiciones académicas | E | Viajan atributos del alumno. Falta validar cada condición y cierre |
| S16.10 | Libro de temas | V | Prueba de 12 colecciones, enlaces anidados y envío de un solo cambio |
| S16.11 | Planificaciones | V | Prueba de 12 colecciones, enlaces anidados y envío de un solo cambio |
| S16.12 | Horarios | V | Prueba de 12 colecciones, enlaces anidados y envío de un solo cambio |
| S16.13 | Calendario | V | Prueba de 12 colecciones, enlaces anidados y envío de un solo cambio |
| S16.14 | Agenda | V | Prueba de 12 colecciones, enlaces anidados y envío de un solo cambio |
| S16.15 | Tareas | V | Prueba de 12 colecciones, enlaces anidados y envío de un solo cambio |
| S16.16 | Alertas | E | Reglas de materia anidadas. Revisiones globales locales |
| S16.17 | Configuraciones | E | Configuración de cada registro, sin configuración global |
| S16.18 | Preferencias | D | Preferencias locales por dispositivo |
| S16.19 | Documentos y biblioteca, previa evaluación de costos | E | Solo referencias de materia. Sin adjuntos pesados |
| S16.20 | Historial y papelera | D | Historial y papelera locales. Se transmiten bajas lógicas |

## S17 · Seguridad de Firebase

Relación con el plan general · 433–447, 471, A06

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S17.01 | Denegación por defecto | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.02 | Acceso limitado al propietario | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.03 | Verificación de estructura | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.04 | Control de revisiones | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.05 | Límites de tamaño | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.06 | Restricción de eliminaciones directas | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.07 | Acceso sin autenticación | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.08 | Acceso de otro usuario | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.09 | Lectura de registros ajenos | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.10 | Escritura de registros ajenos | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.11 | Manipulación de identidad | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.12 | Modificación de revisiones | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.13 | Reutilización de operaciones | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.14 | Campos adicionales no permitidos | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.15 | Datos malformados | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.16 | Contenidos excesivamente grandes | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.17 | Eliminaciones no autorizadas | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.18 | Enumeración de registros | V | Emulador local, cuentas simuladas y reglas cerradas |
| S17.19 | Ataques de repetición | E | Recibos y revisiones. No cubre retroceso integral del servidor |
| S17.20 | Abuso de operaciones | E | Páginas limitadas y reservas locales. No hay límite agregado por usuario |
| S17.21 | Acceso después de cerrar sesión | E | Se prueba identidad ausente y cambio de usuario, no un token revocado |
| S17.22 | Revocación de permisos | B | Falta proveedor de identidad configurado |

## S18 · Seguridad general y privacidad

Relación con el plan general · 433–452, A02–A14

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S18.01 | OWASP Top 10 | E | Modelo de amenazas parcial. Falta revisión independiente completa |
| S18.02 | OWASP ASVS | E | Modelo de amenazas parcial. Falta revisión independiente completa |
| S18.03 | OWASP WSTG | E | Modelo de amenazas parcial. Falta revisión independiente completa |
| S18.04 | CWE | E | Modelo de amenazas parcial. Falta revisión independiente completa |
| S18.05 | Ley argentina 25.326 | B | Falta revisión jurídica para el tratamiento real |
| S18.06 | Normativa aplicable de la AAIP | B | Falta revisión jurídica para el tratamiento real |
| S18.07 | XSS | E | Controles defensivos acotados al laboratorio y pruebas de regresión |
| S18.08 | CSP | V | CSP local, revisión de cambios, dependencias e inventario |
| S18.09 | Service workers | V | CSP local, revisión de cambios, dependencias e inventario |
| S18.10 | Cachés | V | CSP local, revisión de cambios, dependencias e inventario |
| S18.11 | Credenciales | E | Controles defensivos acotados al laboratorio y pruebas de regresión |
| S18.12 | Sesiones | E | Controles defensivos acotados al laboratorio y pruebas de regresión |
| S18.13 | Datos personales | E | Controles defensivos acotados al laboratorio y pruebas de regresión |
| S18.14 | Respaldos | E | Controles defensivos acotados al laboratorio y pruebas de regresión |
| S18.15 | Importaciones maliciosas | E | Controles defensivos acotados al laboratorio y pruebas de regresión |
| S18.16 | Control de acceso | E | Controles defensivos acotados al laboratorio y pruebas de regresión |
| S18.17 | Recuperación de información | E | Controles defensivos acotados al laboratorio y pruebas de regresión |
| S18.18 | Exposición accidental de datos en logs | E | Controles defensivos acotados al laboratorio y pruebas de regresión |

## S19 · Protección del plan gratuito

Relación con el plan general · 455, 461, 594

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S19.01 | 70 % | V | limits.test y replica.spec, estimaciones por equipo |
| S19.02 | 85 % | V | limits.test y replica.spec, estimaciones por equipo |
| S19.03 | 95 % | V | limits.test y replica.spec, estimaciones por equipo |
| S19.04 | Agrupación de operaciones | E | Lotes de lectura y límite de envío. Una transacción remota por registro |
| S19.05 | Sincronización incremental | V | limits.test y replica.spec, estimaciones por equipo |
| S19.06 | Limitación de reintentos | V | limits.test y replica.spec, estimaciones por equipo |
| S19.07 | Reducción de consultas repetidas | E | Hay cursor. Se reconsulta el perfil y se descargan confirmaciones propias |
| S19.08 | Prevención de bucles de sincronización | V | limits.test y replica.spec, estimaciones por equipo |
| S19.09 | Control de tráfico | E | Se reserva por tamaño máximo aproximado. Faltan métricas reales |
| S19.10 | Suspensión temporal ante errores de cuota | V | limits.test y replica.spec, estimaciones por equipo |
| S19.11 | Conservación local de operaciones pendientes | V | limits.test y replica.spec, estimaciones por equipo |
| S19.12 | Exportación de emergencia | E | 858a605 añade el paquete cifrado con cola y recuperación en pausa. Falta validación. |

## S20 · Pruebas automatizadas pendientes

Relación con el plan general · 507–547

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S20.01 | Guardar una operación | V | Matriz de pruebas reproducibles en el informe |
| S20.02 | Cerrar la base | V | Matriz de pruebas reproducibles en el informe |
| S20.03 | Reabrirla | V | Matriz de pruebas reproducibles en el informe |
| S20.04 | Recuperar la operación | V | Matriz de pruebas reproducibles en el informe |
| S20.05 | Verificar integridad | V | Matriz de pruebas reproducibles en el informe |
| S20.06 | Confirmar aislamiento entre usuarios | E | Dos perfiles aislados. Base compartida de usuarios reales pendiente |
| S20.07 | Fallo durante el guardado académico | V | Matriz de pruebas reproducibles en el informe |
| S20.08 | Fallo durante el registro de la cola | V | Matriz de pruebas reproducibles en el informe |
| S20.09 | Reversión de la transacción | V | Matriz de pruebas reproducibles en el informe |
| S20.10 | Revisiones desactualizadas | V | Matriz de pruebas reproducibles en el informe |
| S20.11 | Operaciones duplicadas | V | Matriz de pruebas reproducibles en el informe |
| S20.12 | Operaciones dependientes | V | Matriz de pruebas reproducibles en el informe |
| S20.13 | Pérdida de conexión antes del envío | V | Matriz de pruebas reproducibles en el informe |
| S20.14 | Pérdida durante el envío | E | Transporte interrumpido y cierre tras el envío. Sin corte físico de radio |
| S20.15 | Pérdida después de la confirmación remota | V | Matriz de pruebas reproducibles en el informe |
| S20.16 | Reconexión | V | Matriz de pruebas reproducibles en el informe |
| S20.17 | Reintentos | V | Matriz de pruebas reproducibles en el informe |
| S20.18 | Servidor no disponible | E | Transporte simulado, sin caída de un servicio real |
| S20.19 | Cuotas agotadas | E | Se inyectó agotamiento. Sin agotar un plan real |
| S20.20 | Dos dispositivos modificando el mismo registro | V | Matriz de pruebas reproducibles en el informe |
| S20.21 | Dos dispositivos modificando registros diferentes | V | Matriz de pruebas reproducibles en el informe |
| S20.22 | Varias pestañas | V | Matriz de pruebas reproducibles en el informe |
| S20.23 | Conflictos sucesivos | V | Matriz de pruebas reproducibles en el informe |
| S20.24 | Eliminación y edición simultáneas | V | Matriz de pruebas reproducibles en el informe |
| S20.25 | Confirmaciones tardías | V | Matriz de pruebas reproducibles en el informe |
| S20.26 | Contraseña incorrecta | V | Matriz de pruebas reproducibles en el informe |
| S20.27 | Claves incorrectas | V | Matriz de pruebas reproducibles en el informe |
| S20.28 | Datos manipulados | V | Matriz de pruebas reproducibles en el informe |
| S20.29 | Sustitución de registros | V | Matriz de pruebas reproducibles en el informe |
| S20.30 | Usuario incorrecto | V | Matriz de pruebas reproducibles en el informe |
| S20.31 | Sesión revocada | B | No hay proyecto de identidad para revocación real |
| S20.32 | Reglas de Firestore | V | Matriz de pruebas reproducibles en el informe |
| S20.33 | Cambio de cuenta | E | Controlador e identidad simulados, sin OAuth real |
| S20.34 | Estados de conexión | V | Matriz de pruebas reproducibles en el informe |
| S20.35 | Operaciones pendientes | V | Matriz de pruebas reproducibles en el informe |
| S20.36 | Errores | V | Matriz de pruebas reproducibles en el informe |
| S20.37 | Conflictos | V | Matriz de pruebas reproducibles en el informe |
| S20.38 | Autenticación | E | Controlador e identidad simulados, sin OAuth real |
| S20.39 | Cierre de sesión | E | Controlador e identidad simulados, sin OAuth real |
| S20.40 | Accesibilidad | E | Teclado, axe y tamaños de navegador. Falta validación física |
| S20.41 | Diseño adaptable | E | Teclado, axe y tamaños de navegador. Falta validación física |

## S21 · Pruebas físicas que deberá realizar el propietario

Relación con el plan general · 44, 547, 600

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S21.01 | Instalar o actualizar AulaDoc en PC | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.02 | Instalar o actualizar AulaDoc en celular | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.03 | Vincular la misma cuenta | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.04 | Crear una institución ficticia | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.05 | Crear una materia ficticia | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.06 | Crear estudiantes ficticios | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.07 | Registrar asistencia desde el celular | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.08 | Verificarla desde la PC | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.09 | Registrar calificaciones desde la PC | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.10 | Verificarlas desde el celular | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.11 | Trabajar sin conexión | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.12 | Cerrar y reabrir la aplicación | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.13 | Recuperar la conexión | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.14 | Generar un conflicto controlado | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.15 | Resolverlo | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.16 | Verificar que no existan duplicados | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.17 | Comprobar respaldos | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |
| S21.18 | Verificar que no se generen gastos | F | Protocolo preparado. No ejecutar hasta habilitar un ensayo de dos equipos autorizado |

## S22 · Observación de usabilidad pendiente

Relación con el plan general · 130, 387–388, A39.12, A48.04

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S22.01 | Recuperación del último contexto de trabajo | E | Se retoma la consulta de asistencia. Falta contexto general |
| S22.02 | Acceso rápido a la última asistencia | V | dev-v070 · fa335b7. Pruebas de consulta e historial |
| S22.03 | Acceso directo al historial | V | dev-v070 · fa335b7. Pruebas de consulta e historial |
| S22.04 | Identificación clara de la última clase registrada | V | dev-v070 · fa335b7. Pruebas de consulta e historial |
| S22.05 | Continuidad entre sesiones | E | Conservación local de la última lista. Sin continuidad de navegación entre equipos |
| S22.06 | Integración con la interfaz contextual inteligente | N | La modalidad contextual completa aún no está disponible |

## S23 · Integración con el plan maestro

Relación con el plan general · 13, 581, A01

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S23.01 | Mantener 600 puntos, ampliación y referencias sin sumar dos veces | V | Registro enlazado, denominadores separados |
| S23.02 | Registrar estado y límites de la evidencia | V | Registro enlazado, denominadores separados |

## S24 · Orden de prioridades

Relación con el plan general · 13, A01

Las prioridades son referencias de trabajo. El estado de cada función figura en su sección.

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S24.01 | Auditoría del código incorporado | V | Referencia a S04. Ver detalle individual |
| S24.02 | Seguridad criptográfica | E | Referencia a S07. Ver detalle individual |
| S24.03 | Integridad de datos | E | Referencia a S11. Ver detalle individual |
| S24.04 | Idempotencia histórica | D | Referencia a S09. Ver detalle individual |
| S24.05 | Guardado académico atómico real | E | Referencia a S11. Ver detalle individual |
| S24.06 | Aislamiento entre usuarios | E | Referencia a S13. Ver detalle individual |
| S24.07 | Persistencia offline | E | Referencia a S10. Ver detalle individual |
| S24.08 | Pruebas de seguridad | E | Referencia a S17. Ver detalle individual |
| S24.09 | Sincronización bidireccional | E | Referencia a S15. Ver detalle individual |
| S24.10 | Autenticación | E | Referencia a S13. Ver detalle individual |
| S24.11 | Recuperación de claves | E | Referencia a S07. Ver detalle individual |
| S24.12 | Conflictos | E | Referencia a S12. Ver detalle individual |
| S24.13 | Reintentos | E | Referencia a S10. Ver detalle individual |
| S24.14 | Integración de asistencia y calificaciones | E | Referencia a S16. Ver detalle individual |
| S24.15 | Control de cuotas | E | Referencia a S19. Ver detalle individual |
| S24.16 | Panel de sincronización | E | Referencia a S14. Ver detalle individual |
| S24.17 | Indicadores | E | Referencia a S14. Ver detalle individual |
| S24.18 | Integración con los demás módulos | E | Referencia a S16. Ver detalle individual |
| S24.19 | Experiencia de usuario | E | Referencia a S14. Ver detalle individual |
| S24.20 | Optimización | E | Referencia a S19. Ver detalle individual |
| S24.21 | Pruebas físicas | F | Referencia a S21. Ver detalle individual |
| S24.22 | Documentación | E | Referencia a S26. Ver detalle individual |
| S24.23 | Auditoría final | E | Referencia a S18. Ver detalle individual |
| S24.24 | Validación de migraciones | E | Referencia a S11. Ver detalle individual |
| S24.25 | Evaluación de integración con la rama general | E | Referencia a S25. Ver detalle individual |

## S25 · Estrategia de integración de ramas

Relación con el plan general · 9, 545, 591–596

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S25.01 | Revisar el estado actual de `dev-v070` | V | Historial, prueba aislada y control de diferencias |
| S25.02 | Revisar el estado actual de `dev-sync` | V | Historial, prueba aislada y control de diferencias |
| S25.03 | Identificar modificaciones paralelas | V | Historial, prueba aislada y control de diferencias |
| S25.04 | Detectar conflictos | V | Historial, prueba aislada y control de diferencias |
| S25.05 | Crear una rama temporal de integración si resulta necesario | D | No fue necesaria una rama. Se usó un directorio temporal sin mover referencias |
| S25.06 | Preservar las mejoras de ambas ramas | E | Prueba de compatibilidad aislada. Ramas aún separadas |
| S25.07 | Ejecutar todas las pruebas existentes | V | Historial, prueba aislada y control de diferencias |
| S25.08 | Ejecutar las nuevas pruebas | V | Historial, prueba aislada y control de diferencias |
| S25.09 | Verificar migraciones | E | Se verificó una muestra en copia temporal. Falta migración y reversión del perfil enlazado |
| S25.10 | Verificar compatibilidad con datos anteriores | E | Se verificó una muestra en copia temporal. Falta migración y reversión del perfil enlazado |
| S25.11 | Verificar funcionamiento offline | E | Se verificó una muestra en copia temporal. Falta migración y reversión del perfil enlazado |
| S25.12 | Verificar seguridad | E | Sin certificación independiente ni prueba del servicio real |
| S25.13 | Documentar diferencias | V | Historial, prueba aislada y control de diferencias |
| S25.14 | Preparar una versión candidata | D | Sin candidata para publicación mientras falten las verificaciones |

## S26 · Documentación requerida

Relación con el plan general · 583–600

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S26.01 | Informe general de desarrollo | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.02 | Registro maestro | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.03 | Arquitectura de sincronización | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.04 | Modelo de amenazas | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.05 | Manual de usuario | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.06 | Manual de instalación | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.07 | Configuración de Firebase | E | Configuración reproducible del emulador. El proyecto real está bloqueado |
| S26.08 | Política de costos | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.09 | Procedimiento de recuperación | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.10 | Procedimiento de respaldo | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.11 | Registro de pruebas | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.12 | Registro de vulnerabilidades | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.13 | Inventario de dependencias | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.14 | SBOM | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.15 | Historial de cambios | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.16 | Procedimiento de migración | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |
| S26.17 | Procedimiento de reversión | V | Informe técnico, manual, matriz de requisitos e inventario del laboratorio |

## S27 · Estado real al momento del traspaso

Relación con el plan general · 2, 546

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S27.01 | Distinguir lo ya programado al inicio de lo comprobado durante este corte | V | Línea base y resultados del informe |

## S28 · Modalidad de trabajo solicitada

Relación con el plan general · 9, 10, 452, 596

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S28.01 | Crear o configurar una cuenta externa | B | Requiere una cuenta, consentimiento externo o equipo. Aún no se solicita |
| S28.02 | Autorizar permisos | B | Requiere una cuenta, consentimiento externo o equipo. Aún no se solicita |
| S28.03 | Configurar Firebase | B | Requiere una cuenta, consentimiento externo o equipo. Aún no se solicita |
| S28.04 | Realizar pruebas físicas | B | Requiere una cuenta, consentimiento externo o equipo. Aún no se solicita |
| S28.05 | Resolver decisiones funcionales que no puedan inferirse | D | No hay una decisión funcional imprescindible en este corte |
| S28.06 | Autorizar una integración definitiva | B | Requiere autorización posterior |
| S28.07 | Autorizar producción | B | Requiere autorización posterior |

## S29 · Informe final requerido

Relación con el plan general · 599–600

| ID | Requisito o control | Estado | Evidencia o límite |
|---|---|:---:|---|
| S29.01 | Resumen ejecutivo | V | Secciones del informe y referencias a archivos y pruebas |
| S29.02 | Funcionalidades incorporadas | V | Secciones del informe y referencias a archivos y pruebas |
| S29.03 | Archivos modificados | V | Secciones del informe y referencias a archivos y pruebas |
| S29.04 | Commits realizados | V | Secciones del informe y referencias a archivos y pruebas |
| S29.05 | Pruebas ejecutadas | V | Secciones del informe y referencias a archivos y pruebas |
| S29.06 | Resultados comprobables | V | Secciones del informe y referencias a archivos y pruebas |
| S29.07 | Vulnerabilidades detectadas | V | Secciones del informe y referencias a archivos y pruebas |
| S29.08 | Vulnerabilidades corregidas | V | Secciones del informe y referencias a archivos y pruebas |
| S29.09 | Riesgos residuales | V | Secciones del informe y referencias a archivos y pruebas |
| S29.10 | Tareas pendientes | V | Secciones del informe y referencias a archivos y pruebas |
| S29.11 | Bloqueos externos | V | Secciones del informe y referencias a archivos y pruebas |
| S29.12 | Estado del plan maestro | V | Secciones del informe y referencias a archivos y pruebas |
| S29.13 | Estado de integración | V | Secciones del informe y referencias a archivos y pruebas |
| S29.14 | Costos reales y potenciales | V | Secciones del informe y referencias a archivos y pruebas |
| S29.15 | Acciones requeridas del propietario | V | Secciones del informe y referencias a archivos y pruebas |
| S29.16 | Instrucciones para pruebas físicas | V | Secciones del informe y referencias a archivos y pruebas |
| S29.17 | Recomendación sobre la preparación de una versión candidata | V | Secciones del informe y referencias a archivos y pruebas |
