# AulaDoc · Avance de desarrollo del 22/12/2026

**Corte histórico de dev-v070, anterior a la validación.** El [informe posterior](validacion-docente.md) y la [guía de uso](inicio-docente.md) describen la edición privada.

La prioridad de este corte fue escribir los cambios funcionales y postergar las pruebas. Se guardó el código en GitHub con la indicación `[skip ci]`. No se abrió la aplicación, no se ejecutaron las suites y no se realizaron pruebas físicas. Este corte no acredita que los cambios funcionen juntos, que se conserven todos los registros ni que sea seguro usar datos reales. La devolución favorable anterior sobre el celular corresponde a otra edición.

La versión publicada y el sitio de ensayo privado siguen en sus ediciones previas. La evaluación en línea para estudiantes permanece pausada. No se habilitaron cuentas, servicios remotos ni gastos. [Manual de esta entrega](uso-22dic.md) · [Plan original](registro-maestro.md) · [Ampliación](ampliacion.md) · [Laboratorio independiente](https://github.com/ppdperez-hue/Auladoc/blob/dev-sync/docs/continuidad-22dic.md).

## Cambios guardados

| Commit | Necesidad y cambio |
| --- | --- |
| [93fbfde](https://github.com/ppdperez-hue/Auladoc/commit/93fbfde5d098061b6ffd80b7dfe58da4d25ecec4) | La protección de una copia no alcanzaba a la base en uso. Se añadieron perfiles locales optativos con archivos privados, desbloqueo, inactividad y recuperación. |
| [31fa7df](https://github.com/ppdperez-hue/Auladoc/commit/31fa7dfa20313be1143ffb1aebcdd1efaa9fe046) | Para reducir pasos al volver a la app se incorporaron acceso a listas, búsqueda, dos modalidades de inicio, seis paletas, fuentes locales y fechas previstas de evaluación. |
| [6d9610b](https://github.com/ppdperez-hue/Auladoc/commit/6d9610bc5e43216878a542386ad3c1f8c4224287) | Seguimiento por institución, carrera y ciclo, revisión de documentación, libro imprimible, control de consistencia y respaldo parcial cifrado. |
| [a3e675d](https://github.com/ppdperez-hue/Auladoc/commit/a3e675d68d1d589771548b19c43401abc3902765) | Borrador explícito de asistencia por espacio del navegador, separado del registro confirmado. |
| [75177de](https://github.com/ppdperez-hue/Auladoc/commit/75177def5b2e6c10c1ffc6763cb4db5c889318dd) | Transferencia de diseño, agenda, formularios con cambios, actualización de PWA e inventario de componentes. |
| [f462e9a](https://github.com/ppdperez-hue/Auladoc/commit/f462e9a1ecf1a20851f9534996d68af51a678087) | Navegación entre fechas, marcas pendientes, cierre de sesión local y reducción de consultas repetidas del inicio. |

Punto de partida de la rama docente [fa335b7](https://github.com/ppdperez-hue/Auladoc/commit/fa335b726167a2900ff9937cda6f878f80a659dd). El trabajo sobre continuidad de la cola y conflictos asociados está en [858a605 de dev-sync](https://github.com/ppdperez-hue/Auladoc/commit/858a6053e268bdc128913cd02f57bd79d3a0b294). Se conservó la separación entre ramas.

## Registro de requisitos afectados

Este anexo acompaña los 600 números iniciales, las 684 entradas adicionales y las 384 filas de sincronización. Los intervalos indican alcance, con posibles coberturas parciales. **En desarrollo** identifica código por validar y se considera pendiente a efectos de aceptación. No se suma ninguna verificación ni se recalculan porcentajes con resultados de ediciones distintas.

| Referencias principales | Estado del incremento | Alcance y límite |
| --- | --- | --- |
| A04, A05, A09, A12, 45–55, 57–75 | En desarrollo | Base privada, archivos internos, código de recuperación, perfiles y copias cifradas por alcance. Pendientes recuperación después de corrupción y revisión del tratamiento de los datos. |
| A06–A08, A13, 27–44, 433–439 | En desarrollo | Recursos internos de la PWA, protección de cambios en formularios y controles adicionales de datos. No hay auditoría final ni evidencia de instalación de este corte. |
| A15–A20, A27–A30, A40–A42 | En desarrollo | Temas, tipografía, escala, densidad, foco, impresión, movimiento reducido y traslado de preferencias. Pendientes revisión de contraste, lectores de pantalla y cobertura de todos los componentes. |
| A21–A26 | En desarrollo | Dos inicios sobre una misma base, veinte opciones de tarjetas, selección por institución, reglas locales y hábitos optativos. Las tarjetas se pueden mover o poner en media fila o fila completa. |
| A31–A39, 128–150, 387–398 | En desarrollo | Búsqueda y navegación, acceso a listas y fechas, borrador de asistencia y conciliación. El diseño móvil y los objetivos en clics y segundos aún requieren medición. |
| 151–190, 191–205, 241–272, 344–357 | En desarrollo | Evaluaciones previstas, avisos en la agenda y el inicio, registros incompletos y libro con membrete. La condición académica sigue requiriendo decisión docente. |
| 50, 203, 289, 315, 325, 481 | Parcial | Detección de vínculos y suspensiones, copias y restauración. Continúa una lista y una clase por materia y fecha. Pendientes encuentros múltiples y todos los recorridos de reimportación histórica. |
| 493–503 | Parcial | Indicadores, trayectorias, tareas, responsables e historial de revisión por categoría. El alcance es el espacio de un docente. |
| A45, 422–432 | Parcial | Carga diferida de la biblioteca Excel, conjuntos de consulta de notas e inscripciones, resultados de búsqueda acotados y paginación de listas. Falta medir rendimiento y memoria. |
| A02–A14, 440–452 | Parcial o bloqueado según control | Falta evaluación independiente, tratamiento de datos de menores, políticas de conservación y revisión jurídica. El piloto no habilita datos personales reales. |
| 453–484, 486–492, 504–506 | Dependencia externa para operación real | Claves entre equipos, autenticación real, permisos por usuario, sincronización, respaldos remotos y portal estudiantil dependen de integración y autorización. El laboratorio continúa separado. |
| 507–573, A46–A49, 596–600 | Aplazado por instrucción | Validación funcional y física, comparativas, mediciones, aprobación de una candidata y publicación. Los procedimientos previos siguen en el repositorio. |

## Decisiones técnicas y riesgos

- **Datos existentes.** La base original de IndexedDB conserva su uso y sus datos migrados. `vault.js` agrega `AulaDocPrivate` para perfiles optativos. El espacio original permanece accesible sin la frase del perfil. Para no confundir seguridad con duplicación, el alta comienza vacía por defecto. Copiar conserva el origen sin cifrar.
- **Claves.** Cada perfil usa una clave aleatoria de datos. Web Crypto usa AES-GCM, IV aleatorio de 12 bytes y contexto autenticado para separar perfiles y contenidos. La frase y el código de recuperación envuelven por separado la clave de datos con sal independiente y PBKDF2-SHA-256 de 600.000 iteraciones. Cambiar la frase no equivale a rotar todos los datos históricos. La espera entre intentos es local y temporal. No existen cuentas remotas ni recuperación por correo.
- **Límites.** Las claves abiertas, la información visible y formularios pueden estar en memoria. El bloqueo descarta la clave en uso y conserva la pantalla detrás del diálogo. El código de zona local, los identificadores de perfil, preferencias de navegación, índices de archivo y ciertos metadatos pueden quedar visibles. El acceso al equipo, al perfil del navegador o a scripts del mismo origen sigue siendo un riesgo. El cierre de sesión recarga la pestaña y solicita bloqueo a las otras pestañas compatibles. No acredita borrado seguro de memoria o disco.
- **Persistencia.** La vía privada cifra el estado y los archivos antes de la transacción. Se compara un identificador de revisión para detectar cambios en otras pestañas. La búsqueda privada requiere descifrar en memoria y puede consumir más recursos con grandes volúmenes. El historial y la papelera locales no constituyen una auditoría institucional protegida contra alteraciones.
- **Borrador.** `roll-draft.js` mantiene un borrador por espacio dentro de la fila local, fuera del JSON académico. En el perfil privado va dentro del estado cifrado. Se conserva separado de las marcas finales y se compara la lista de partida antes de reabrir. El reemplazo completo o la pérdida del almacenamiento del navegador puede eliminarlo. El borrador no viaja a otro equipo.
- **Consistencia.** `integrity.js` añade avisos en restauraciones y controles al guardar cambios que introduzcan nuevas fechas suspendidas. Las anomalías de una copia histórica se presentan para revisión. No se reparan filas ni se unifican identidades sin decisión del docente.
- **Interfaz.** `workspace.js` y `appearance.js` comparten las vistas existentes. La búsqueda funciona sobre el perfil abierto sin conservar términos. El aprendizaje está desactivado inicialmente. Los contadores y las preferencias son locales. `appearance.css` concentra los temas, tamaño, espaciado y movimiento. Los estados incluyen texto además de color.
- **Documentación.** `management.js` guarda en la institución el formato de impresión y los tipos a revisar. Cada materia lleva su historial local. Un estado de revisión no certifica recepción de un documento ni validez administrativa. Las decisiones no se trasladan al duplicar la cursada.
- **Dependencias.** Se incorporaron los subconjuntos latinos variables Inter y Manrope de Fontsource 5.3.2 bajo SIL OFL 1.1. [Licencia Inter](../fonts/LICENSE-inter.txt) · [Licencia Manrope](../fonts/LICENSE-manrope.txt) · [Inventario](componentes.cdx.json). No hay descarga de fuentes desde un servicio externo en tiempo de uso. El manifiesto de recursos y la versión de caché fueron actualizados. El control automatizado del inventario queda sin ejecutar.
- **Costo y despliegue.** Sin contratación ni facturación nueva. No se creó infraestructura. La privacidad del sitio de ensayo no convierte al repositorio en un almacén de datos personales. No subir al repositorio archivos de respaldo, claves, datos de estudiantes ni capturas identificables.

## Antes de publicar

Mantener la referencia anterior, el origen que conserva los datos y una copia externa recuperable. Aislar el desarrollo de los navegadores con información docente. Para volver al código anterior, usar otro origen y una copia compatible. No borrar IndexedDB, el almacenamiento original ni los archivos del perfil. La versión anterior no sabe abrir la base privada ni el nuevo borrador.

La revisión posterior deberá cubrir migración, archivo y recuperación con perfiles nuevos, cierre y reapertura, doble pestaña, guardado sin conexión, cambio de versión, restauración de copias históricas, asistencia incompleta, grillas, navegación, contraste, teclado y uso en equipos reales. Hasta entonces el código permanece en desarrollo. No se solicita a Pablo que haga esas pruebas en este corte.

