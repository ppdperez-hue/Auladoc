# Registro maestro de AulaDoc · 16/12/2026

> **23/12/2026 · Cierre funcional 2027 en curso.** En `dev-sync-integration` se validaron los flujos con Firebase emulado. Solo datos ficticios. La versión pública no cambió. Las mejoras secundarias quedan en pausa. [Ensayo privado](https://auladoc-sync-privado.ochremoss8192.chatgpt.site/) · [Configuración sin facturación y prueba física](vinculacion-spark.md) · [Informe y condiciones abiertas](integracion-2027.md) · [Evidencia](evidencia-sync-23dic.txt) · [Registro de sincronización](registro-sincronizacion.md)

> **22/12/2026 · Edición docente privada, RC2.** [Primer uso, validación y límites](inicio-docente.md) · [Guía de uso](uso-22dic.md). El ensayo guiado y la versión pública siguen separados. Las evidencias anteriores corresponden al corte indicado en cada sección.

Los números mantienen la correspondencia del plan de Pablo. Los nombres se abrevian para facilitar la consulta. Una fila representa un requisito, no una prueba. Se diferencia entre evaluar o diseñar un mecanismo y habilitarlo para usuarios reales. Una comprobación con datos sintéticos acredita únicamente el alcance indicado. La categoría pendiente también abarca trabajo parcial cuando el requisito completo no está acreditado.

[Informe y evidencias](informe.md) · [Manual](manual.md) · [Arquitectura](arquitectura.md) · [Pruebas físicas](pruebas-manuales.md) · [Piloto](sync-design.md)

<!-- Inicio de ampliación -->
## Seguimiento del 22/12/2026

- El [inicio privado y sus límites](inicio-docente.md) incorporan el flujo de alta, borrador, lectura de listas y recuperación en otro navegador con un archivo cifrado. Las [pruebas específicas](../tests/ready.spec.js) se ejecutaron con registros inventados. La entrega es local y mantiene separados el ensayo guiado y producción.
- Se actualizaron las filas de [la ampliación](ampliacion.md) con evidencia de perfiles, escritorio, ajustes y búsqueda. Las pruebas de navegador no cierran las de hardware. Se conserva la devolución anterior de Pablo, sin extenderla a ediciones posteriores. Los 600 requisitos originales mantienen sus estados.

## Seguimiento del 21/12/2026

- **A39.12, A48.04, 130, 387 y 388**. Se recibió [devolución física en celular](pruebas-manuales.md#registro-de-uso-físico) sobre la dificultad para ubicar la asistencia al reabrir. Se incorporan [consulta directa e historial por fecha](manual.md#4-asistencia). Ver [regresión](../tests/attendance-review.spec.js) y [ensayo sin servidor](../tests/ensayo.spec.js). La validación física del acceso nuevo sigue abierta.
- **453 a 473 y A10**. El trabajo de sincronización se mantiene en [dev-sync](https://github.com/ppdperez-hue/Auladoc/tree/dev-sync/sync) como desarrollo separado. Los ensayos de esa rama no cambian los estados de integración ni habilitan datos reales. Se mantiene el plan de seguridad y apariencia sin renumerar las entradas.

## Ampliación de diciembre de 2026

[Registro complementario con identificadores individuales](ampliacion.md) · [Orden de trabajo](ampliacion.md#prioridades) · [Seguridad y riesgos](revision-seguridad.md) · [Pruebas nuevas](pruebas-ampliacion.md)

Se conservan los 600 números de origen y los antecedentes históricos. Las 684 entradas de la ampliación se desglosan en **470 criterios adicionales**, **142 referencias** y **72 reglas y prioridades**. Una referencia remite al trabajo existente y no crea otro pendiente.

| Alcance | Verificados | Parciales | Pendientes | Prueba física | Bloqueados |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ampliación | 64 | 244 | 136 | 16 | 10 |

El plan original conserva 533/600 verificados (88,8 %). La ampliación acredita 64/470 (13,6 %). Los porcentajes cuentan criterios con evidencia, incluidas tareas de documentación y pruebas. El tamaño de cada criterio es distinto. No se promedian ni miden preparación para uso real.

<!-- Fin de ampliación -->

| Clave | Estado | Requisitos |
| --- | --- | ---: |
| V | Implementado y verificado | 533 |
| F | Implementado pendiente de prueba física | 11 |
| P | Pendiente de implementación | 32 |
| B | Bloqueado por una dependencia externa | 19 |
| J | Postergado justificadamente | 5 |
| N | No aplicable, con explicación | 0 |
| | **Total** | **600** |

Las referencias de pruebas como `academic` o `storage` identifican archivos en [tests](../tests/). Los ensayos de cálculo y del servidor están en [unit](../unit/core.test.mjs). La verificación del proceso de publicación se refiere a conservar producción y preparar el protocolo. No se realizó despliegue.

**Ensayo físico del 15/12/2026** · Se informó un resultado satisfactorio hasta el punto probado. Las 11 filas F quedan individualmente abiertas hasta identificar los recorridos y dispositivos cubiertos. Ver [registro de uso físico](pruebas-manuales.md#registro-de-uso-físico).

## 1–13 · Lineamientos

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 1 | Recuperar conversaciones de AulaDoc y Gestor Docente | B | Se recuperaron referencias disponibles y el paquete RC1. No se dispone de un archivo exhaustivo de todas las conversaciones. |
| 2 | Auditar producción y desarrollo | V | Informe de revisión, historial Git y controles del proyecto. Conservación del código original por evolución. |
| 3 | Comparar versiones y RC1 | V | Informe de revisión, historial Git y controles del proyecto. Conservación del código original por evolución. |
| 4 | Detectar regresiones | V | Informe de revisión, historial Git y controles del proyecto. Conservación del código original por evolución. |
| 5 | Conservar la base existente | V | Informe de revisión, historial Git y controles del proyecto. Conservación del código original por evolución. |
| 6 | Preservar funciones operativas | P | Se ejercitaron los flujos principales de la rama. Falta cerrar una matriz exhaustiva de equivalencia por versión. |
| 7 | Priorizar software libre | V | Informe de revisión, historial Git y controles del proyecto. Conservación del código original por evolución. |
| 8 | Evitar costos y dependencias innecesarias | V | Informe de revisión, historial Git y controles del proyecto. Conservación del código original por evolución. |
| 9 | Separar ramas | V | Informe de revisión, historial Git y controles del proyecto. Conservación del código original por evolución. |
| 10 | Avanzar con autorizaciones existentes | V | Informe de revisión, historial Git y controles del proyecto. Conservación del código original por evolución. |
| 11 | Probar antes de la intervención física | V | Informe de revisión, historial Git y controles del proyecto. Conservación del código original por evolución. |
| 12 | Documentar decisiones | V | Informe de revisión, historial Git y controles del proyecto. Conservación del código original por evolución. |
| 13 | Mantener registro maestro | V | Informe de revisión, historial Git y controles del proyecto. Conservación del código original por evolución. |

## 14–26 · Arquitectura

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 14 | Separar HTML, CSS y JavaScript | V | Arquitectura, almacenamiento, revisión de licencias y ejecución reproducible de la suite. |
| 15 | Modularizar | V | Arquitectura, almacenamiento, revisión de licencias y ejecución reproducible de la suite. |
| 16 | Aislar cálculo académico de vistas | V | Arquitectura, almacenamiento, revisión de licencias y ejecución reproducible de la suite. |
| 17 | Aislar persistencia de vistas | V | Arquitectura, almacenamiento, revisión de licencias y ejecución reproducible de la suite. |
| 18 | Módulos independientes por función | P | Se separaron sedes, mesas e intercambio JSON en módulos propios. Quedan rutas y vistas heredadas en app.js. |
| 19 | Centralizar utilidades | V | Arquitectura, almacenamiento, revisión de licencias y ejecución reproducible de la suite. |
| 20 | Gestión de errores | V | Arquitectura, almacenamiento, revisión de licencias y ejecución reproducible de la suite. |
| 21 | Versionar esquema | V | Arquitectura, almacenamiento, revisión de licencias y ejecución reproducible de la suite. |
| 22 | Compatibilidad histórica | P | Se verificaron los formatos y casos recuperados. Falta ampliar el corpus histórico y las copias de instalaciones representativas. |
| 23 | Actualizar dependencias | V | Arquitectura, almacenamiento, revisión de licencias y ejecución reproducible de la suite. |
| 24 | Evaluar Dexie.js | V | Arquitectura, almacenamiento, revisión de licencias y ejecución reproducible de la suite. |
| 25 | Continuar con JavaScript | V | Arquitectura, almacenamiento, revisión de licencias y ejecución reproducible de la suite. |
| 26 | Documentar arquitectura | V | Arquitectura, almacenamiento, revisión de licencias y ejecución reproducible de la suite. |

## 27–44 · PWA

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 27 | Validar manifiesto | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 28 | Iconos PC, Android e iOS | F | Se validaron recursos, elegibilidad en Chromium y flujo de actualización. Falta el diálogo del sistema y el ciclo real de instalación. |
| 29 | Instalación independiente | F | Se validaron recursos, elegibilidad en Chromium y flujo de actualización. Falta el diálogo del sistema y el ciclo real de instalación. |
| 30 | Control de instalación | F | Se validaron recursos, elegibilidad en Chromium y flujo de actualización. Falta el diálogo del sistema y el ciclo real de instalación. |
| 31 | Service Worker | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 32 | Operación sin Internet | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 33 | Lectura y cambios offline | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 34 | Recursos locales | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 35 | Excel sin conexión | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 36 | Estado de red | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 37 | Detección de actualización | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 38 | Actualización desde la interfaz | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 39 | Proteger formularios abiertos | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 40 | Copia antes de actualizar | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 41 | Conservar información al actualizar | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 42 | Reversión por falla | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 43 | Historial de versiones | V | PWA, manifiesto, caché, servidor apagado, actualización y rescate. Ver pwa.spec, exchange.spec e informe. |
| 44 | Instalación, cierre y actualización física | F | Se validaron recursos, elegibilidad en Chromium y flujo de actualización. Falta el diálogo del sistema y el ciclo real de instalación. |

## 45–56 · Datos locales

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 45 | Migrar a IndexedDB | V | storage.spec y quality.spec. Migración conservadora, escritura y relectura, índices, abortos, concurrencia y volumen. |
| 46 | Preservar origen | V | storage.spec y quality.spec. Migración conservadora, escritura y relectura, índices, abortos, concurrencia y volumen. |
| 47 | Migrar módulos y registros | V | storage.spec y quality.spec. Migración conservadora, escritura y relectura, índices, abortos, concurrencia y volumen. |
| 48 | Comparar cantidades, contenido y vínculos | V | storage.spec y quality.spec. Migración conservadora, escritura y relectura, índices, abortos, concurrencia y volumen. |
| 49 | Transacciones | V | storage.spec y quality.spec. Migración conservadora, escritura y relectura, índices, abortos, concurrencia y volumen. |
| 50 | Control de integridad | P | Validaciones y rechazo de filas inconsistentes disponibles. Falta validar todos los vínculos opcionales y variantes históricas. |
| 51 | Índices y consultas | V | storage.spec y quality.spec. Migración conservadora, escritura y relectura, índices, abortos, concurrencia y volumen. |
| 52 | Grandes padrones | V | storage.spec y quality.spec. Migración conservadora, escritura y relectura, índices, abortos, concurrencia y volumen. |
| 53 | Errores de cuota | V | storage.spec y quality.spec. Migración conservadora, escritura y relectura, índices, abortos, concurrencia y volumen. |
| 54 | Concurrencia entre pestañas | V | storage.spec y quality.spec. Migración conservadora, escritura y relectura, índices, abortos, concurrencia y volumen. |
| 55 | Recuperar interrupciones | V | storage.spec y quality.spec. Migración conservadora, escritura y relectura, índices, abortos, concurrencia y volumen. |
| 56 | Autonomía de servicios externos | V | storage.spec y quality.spec. Migración conservadora, escritura y relectura, índices, abortos, concurrencia y volumen. |

## 57–76 · Copias y auditoría

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 57 | Respaldos periódicos | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 58 | Retención configurable | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 59 | Respaldo manual completo | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 60 | Copia institucional | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 61 | Copia de materia | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 62 | Intercambio JSON | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 63 | Validar antes de restaurar | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 64 | Previsualización | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 65 | Restaurar base completa | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 66 | Restaurar selectivamente | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 67 | Papelera | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 68 | Recuperar registros y dependencias | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 69 | Historial de cambios | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 70 | Fecha, operación y elemento | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 71 | Deshacer seguro | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 72 | Integrar auditoría RC1 | V | Lectura de auditoría y unidades RC1 bajo el formato vigente. No provee integridad institucional. |
| 73 | Distinguir auditoría institucional | V | Controles y límites documentados en seguridad.md y sync-design.md. |
| 74 | Recuperación ante corrupción | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 75 | Avisar fallos de respaldo | V | storage.spec, cycles.spec y manual sección 9. Copias por actividad y alcance, recuperación, auditoría local y errores. |
| 76 | Copia externa integrada | B | Faltan responsable, proveedor autorizado, credenciales, retención remota y ensayo de recuperación externa. |

## 77–94 · Instituciones y materias

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 77 | Múltiples instituciones | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 78 | Sedes y aulas satélites | V | campuses.spec. Padrón por institución, sedes y aulas con identidad propia, edición, desactivación, asignación, archivo, copia parcial y reutilización en otro ciclo. Se conserva el texto libre anterior. |
| 79 | Identificación visual | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 80 | Niveles | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 81 | Carrera, curso, año, división y comisión | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 82 | Tipos y módulos | V | catalog.spec. Se comprobaron las opciones y el guardado de un módulo cuatrimestral con comisión y modalidad. |
| 83 | Régimen | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 84 | Cuatrimestre | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 85 | Fechas de inicio y fin | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 86 | Días y horarios | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 87 | Horas cátedra y reloj | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 88 | Modalidad | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 89 | Estimación de clases | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 90 | Clases efectivas | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 91 | Horas previstas y efectivas | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 92 | Reglas por materia | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 93 | Duplicar configuración | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |
| 94 | Archivar materia | V | academic.spec, followup.spec, workload.spec y cycles.spec. Configuración del espacio, estimaciones y cierres por año. |

## 95–112 · Estudiantes

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 95 | Apellido y nombre separados | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 96 | DNI | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 97 | Legajo | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 98 | Correo y teléfono | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 99 | Observaciones | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 100 | Edición | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 101 | Buscador | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 102 | Orden por cuatro claves | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 103 | Filtros | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 104 | Duplicados | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 105 | Homónimos | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 106 | Actualización controlada | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 107 | Fecha de inscripción | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 108 | Situaciones configurables | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 109 | Cambios de comisión y división | V | trajectory.spec. Traslado confirmado entre padrones compatibles, fecha de corte, bloqueo de duplicados y conservación de los antecedentes. |
| 110 | Altas y bajas masivas | V | Pruebas de alta, edición, búsqueda, duplicados, baja grupal, movimientos y papelera. Ver academic, followup y storage. |
| 111 | Historial académico | V | trajectory.spec. Consulta por inscripción y entre ciclos de una misma institución, incluida la cursada archivada. Se excluyen identificaciones ambiguas. |
| 112 | Baja sin pérdida de registros | V | storage.spec. Las bajas preservan la historia y las eliminaciones de alumnos y datos relacionados resisten 101 borrados posteriores de tareas. Requiere conservar el perfil local. |

## 113–127 · Ficha

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 113 | Ficha integral | V | academic.spec y followup.spec. Ficha, resultados, intervenciones, alertas e informe privado individual. |
| 114 | Datos personales | V | academic.spec y followup.spec. Ficha, resultados, intervenciones, alertas e informe privado individual. |
| 115 | Asistencia histórica | V | academic.spec y followup.spec. Ficha, resultados, intervenciones, alertas e informe privado individual. |
| 116 | Notas y promedios | V | academic.spec y followup.spec. Ficha, resultados, intervenciones, alertas e informe privado individual. |
| 117 | Evaluaciones pendientes | V | academic.spec y followup.spec. Ficha, resultados, intervenciones, alertas e informe privado individual. |
| 118 | Recuperatorios pendientes | V | academic.spec y followup.spec. Ficha, resultados, intervenciones, alertas e informe privado individual. |
| 119 | Situación académica | V | academic.spec y followup.spec. Ficha, resultados, intervenciones, alertas e informe privado individual. |
| 120 | Alertas de riesgo | V | academic.spec y followup.spec. Ficha, resultados, intervenciones, alertas e informe privado individual. |
| 121 | Observaciones pedagógicas | V | academic.spec y followup.spec. Ficha, resultados, intervenciones, alertas e informe privado individual. |
| 122 | Intervenciones | V | academic.spec y followup.spec. Ficha, resultados, intervenciones, alertas e informe privado individual. |
| 123 | Comunicaciones | V | academic.spec y followup.spec. Ficha, resultados, intervenciones, alertas e informe privado individual. |
| 124 | Historial de exámenes | V | sittings.spec. Llamados con fecha del examen independiente de la carga, acta opcional, ausencia, cero, correcciones y anulación con motivo. Ficha, trayectoria y respaldo del docente. |
| 125 | Trayectoria | V | trajectory.spec. Indicadores por cursada y escala, condición y evaluaciones desplegables en vista docente. Se comprobó que el informe individual se mantiene separado. |
| 126 | Exportación individual | V | academic.spec y followup.spec. Ficha, resultados, intervenciones, alertas e informe privado individual. |
| 127 | Distinguir cero de falta de datos | V | academic.spec y followup.spec. Ficha, resultados, intervenciones, alertas e informe privado individual. |

## 128–150 · Asistencia

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 128 | Toma rápida | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 129 | Fechas anteriores | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 130 | Edición | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 131 | Grilla matricial | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 132 | Cambios simultáneos | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 133 | Acciones masivas | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 134 | Estados P, A, J y T | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 135 | T independiente | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 136 | Incidencia de T | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 137 | Incidencia de J | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 138 | Mínimo | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 139 | Porcentaje | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 140 | Faltas disponibles | V | academic y core. El margen se acota por las clases previstas sin marca. Base por cursada o por inscripción. |
| 141 | Última falta | V | academic y core. Se analiza el margen si quedan encuentros. La inscripción individual se activa en Reglas. |
| 142 | Ausencias consecutivas | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 143 | Clases sin lista | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 144 | Informes mensuales, cuatrimestrales y anuales | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 145 | Filtro por fecha y alumno | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 146 | Bloqueo por suspensiones | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 147 | Evitar duplicados | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 148 | Previstas frente a realizadas | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |
| 149 | Coherencia de cálculos | V | academic, calendar-range y core. Créditos P/A/J/T, prorrateo optativo desde la inscripción, exclusiones y máximo de faltas contrastado con escenarios enumerados. La normativa particular sigue en 190. |
| 150 | Importación matricial con P, A, J y T | V | academic, exchange, cycles, quality y followup. Fechas, P/A/J/T, grilla paginada, cálculos, informe temporal e importación. |

## 151–177 · Calificaciones

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 151 | Carga individual | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 152 | Guardar y seguir | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 153 | Guardar y volver | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 154 | Grilla editable | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 155 | Carga masiva | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 156 | Teclado | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 157 | Copiar y pegar | V | followup y manual ` 5. Selección por teclado o esquinas, copiado tabulado de valores visibles y alternativa manual, pegado de bloques y rechazo atómico. |
| 158 | Tipos de evaluación | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 159 | Categorías tradicionales y proyectos | V | catalog.spec. Se comprobaron tipos, creación de proyecto, peso y recuperación vinculada. |
| 160 | Evaluaciones personalizadas | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 161 | Vincular recuperatorios | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 162 | Diferenciar estados de evaluación | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 163 | Escalas numéricas | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 164 | Escalas cualitativas | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 165 | Redondeo configurable | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 166 | Promedio simple | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 167 | Promedio ponderado | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 168 | Pesos de evaluaciones | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 169 | Obligatoriedad | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 170 | Mínimo de TP aprobados | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 171 | Rúbricas | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 172 | Desaprobados | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 173 | Recuperatorios pendientes | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 174 | Promedios bajos | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 175 | Corrección de notas | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 176 | Historial de cambios | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |
| 177 | Exportación individual y general | V | academic y followup, pruebas unitarias y de intercambio. Escalas, grilla, pesos, recuperatorio, estados y rúbricas. |

## 178–190 · Condiciones

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 178 | Reglas de regularidad | V | academic, followup, cycles y unit/core. Reglas de materia y plantilla institucional, sugerencias y decisiones justificadas. |
| 179 | Reglas de promoción | V | academic, followup, cycles y unit/core. Reglas de materia y plantilla institucional, sugerencias y decisiones justificadas. |
| 180 | Libre y otras condiciones | V | Libre y otras condiciones se asignan expresamente en la ficha. No se decide de oficio. |
| 181 | Combinar requisitos | V | academic, followup, cycles y unit/core. Reglas de materia y plantilla institucional, sugerencias y decisiones justificadas. |
| 182 | Contemplar recuperatorios | V | academic, followup, cycles y unit/core. Reglas de materia y plantilla institucional, sugerencias y decisiones justificadas. |
| 183 | Variar por institución y materia | V | academic, followup, cycles y unit/core. Reglas de materia y plantilla institucional, sugerencias y decisiones justificadas. |
| 184 | Sugerencia | V | academic, followup, cycles y unit/core. Reglas de materia y plantilla institucional, sugerencias y decisiones justificadas. |
| 185 | Confirmación docente | V | academic, followup, cycles y unit/core. Reglas de materia y plantilla institucional, sugerencias y decisiones justificadas. |
| 186 | Explicar requisitos | V | academic, followup, cycles y unit/core. Reglas de materia y plantilla institucional, sugerencias y decisiones justificadas. |
| 187 | Listados por condición | V | academic, followup, cycles y unit/core. Reglas de materia y plantilla institucional, sugerencias y decisiones justificadas. |
| 188 | Correcciones justificadas | V | academic, followup, cycles y unit/core. Reglas de materia y plantilla institucional, sugerencias y decisiones justificadas. |
| 189 | Historial de condiciones | V | academic, followup, cycles y unit/core. Reglas de materia y plantilla institucional, sugerencias y decisiones justificadas. |
| 190 | Validación con normativa aplicable | B | Requiere normativa aplicable y criterio de las autoridades de cada carrera. Las sugerencias son orientativas. |

## 191–205 · Libro de temas

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 191 | Fecha | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 192 | Número | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 193 | Contenido y saberes | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 194 | Actividades | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 195 | Recursos | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 196 | Modalidad de clase | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 197 | Editar clases anteriores | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 198 | Historial | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 199 | Unidad vinculada | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 200 | Horas efectivas | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 201 | Feriados automáticos | V | Se reflejan suspensiones y feriados cargados en la agenda. Sin descarga de un calendario oficial. |
| 202 | Motivos de suspensión | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 203 | Cruce con asistencia | P | trajectory.spec. Conciliación en ambos sentidos y acceso a la fecha faltante. Se mantiene una jornada por materia y fecha hasta adaptar importaciones y respaldos para encuentros múltiples. |
| 204 | Exportar libro | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 205 | Impresión institucional | B | Existe la impresión genérica. Faltan modelos vigentes y criterios aprobados de cada institución. |

## 206–219 · Planificación

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 206 | Plan anual y cuatrimestral | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 207 | Unidades y contenidos | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 208 | Objetivos y saberes | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 209 | Horas previstas | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 210 | Fechas objetivo | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 211 | Actividades y evaluaciones planificadas | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 212 | Estado de avance | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 213 | Enlace al libro | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 214 | Comparación de contenidos | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 215 | Detectar retrasos | V | calendar-range y manual ` 6. Horas a la fecha según días efectivos, avisos sin duplicar y exportación. Las unidades antiguas sin inicio conservan el control por vencimiento. |
| 216 | Reprogramar por suspensión | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 217 | Indicadores de avance | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 218 | Reutilización en nuevo ciclo | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |
| 219 | Exportación e informes | V | academic, exchange, cycles y workload. Vinculación con unidades, tiempos, calendario, suspensiones y reprogramación. |

## 220–240 · Horario y cargos

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 220 | Horario multiinstitucional | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 221 | Cargos docentes y no docentes | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 222 | Bedelía y otras funciones | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 223 | Bloques diarios | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 224 | Vínculo con materia | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 225 | Generar desde configuración | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 226 | Separar ciclos | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 227 | Separar cuatrimestres | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 228 | Vigencia | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 229 | Superposición real | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 230 | Evitar cruces falsos | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 231 | Validar períodos | V | reschedule.spec y workload.spec. Vigencia acotada con ambas fechas y ciclo de inicio para un cargo anual que cruza de año, día domingo y filtros por cuatrimestre. |
| 232 | Colores por institución | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 233 | Carga diaria y semanal | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 234 | Carga institucional | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 235 | Carga por materia y cargo | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 236 | Horas reloj y cátedra | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 237 | Semana habitual y efectiva | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 238 | Suspensiones y reprogramaciones | V | reschedule.spec. Cambio de un encuentro incluso desde una fecha suspendida, conflictos, semana efectiva, agenda, anulación e historial en JSON y Excel. No reescribe listas ni libro. |
| 239 | Abrir materia | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |
| 240 | Exportar e imprimir | V | workload, academic y followup. Bloques, persistencia, vigencia, horario semanal y exportación. |

## 241–260 · Agenda

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 241 | Auditar inconsistencias | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 242 | Vista diaria, semanal y mensual | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 243 | Feriados | V | catalog, workload y academic. Tipos disponibles, tratamiento diferenciado de la suspensión y exportación de un evento. |
| 244 | Suspensiones | V | catalog, workload y academic. Tipos disponibles, tratamiento diferenciado de la suspensión y exportación de un evento. |
| 245 | Recesos | V | calendar-range y manual ` 2. Receso en un intervalo inclusivo, alcance, conflictos, edición, borrado, libro, agenda, horario efectivo, ICS y Excel. |
| 246 | Mesas | V | catalog, workload y academic. Tipos disponibles, tratamiento diferenciado de la suspensión y exportación de un evento. |
| 247 | Consultas | V | catalog, workload y academic. Tipos disponibles, tratamiento diferenciado de la suspensión y exportación de un evento. |
| 248 | Reuniones | V | catalog, workload y academic. Tipos disponibles, tratamiento diferenciado de la suspensión y exportación de un evento. |
| 249 | Actividades institucionales | V | catalog, workload y academic. Tipos disponibles, tratamiento diferenciado de la suspensión y exportación de un evento. |
| 250 | Fechas de evaluación | V | catalog, workload y academic. Tipos disponibles, tratamiento diferenciado de la suspensión y exportación de un evento. |
| 251 | Editar y eliminar | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 252 | Alcance múltiple | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 253 | Recordatorios | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 254 | Vencimientos | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 255 | Recalcular clases | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 256 | Conflictos con registros | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 257 | Exportar ICS | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 258 | Evaluar Calendar | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 259 | Avisos con app cerrada | B | Sin infraestructura de entrega en segundo plano. Se dispone de avisos en la app y exportación ICS. |
| 260 | Precisar límites de notificaciones | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |

## 261–272 · Tareas

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 261 | Tareas personales y docentes | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 262 | Asignar institución | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 263 | Asignar materia | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 264 | Prioridad | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 265 | Vencimiento | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 266 | Recordatorio | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 267 | Tres estados | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 268 | Reabrir | V | catalog.spec. Completada a pendiente, filtro y comprobación de la base. |
| 269 | Vencidas | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 270 | Filtros | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 271 | Integrar con agenda y tablero | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |
| 272 | Exportar | V | workload y academic. Agenda por fecha y alcance, edición de eventos, exportación ICS, tareas, filtros y recordatorios. |

## 273–289 · Biblioteca

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 273 | Biblioteca central | V | Biblioteca y enlaces por materia y unidad. Ver academic, workload y revisión de integraciones. Se conservan las referencias. |
| 274 | Documentos por materia | V | Biblioteca y enlaces por materia y unidad. Ver academic, workload y revisión de integraciones. Se conservan las referencias. |
| 275 | Programas | V | catalog y workload. Opciones de clasificación de enlaces, vinculación con unidad y búsqueda. |
| 276 | Diseños curriculares | V | catalog y workload. Opciones de clasificación de enlaces, vinculación con unidad y búsqueda. |
| 277 | Planificaciones | V | catalog y workload. Opciones de clasificación de enlaces, vinculación con unidad y búsqueda. |
| 278 | Normativa | V | catalog y workload. Opciones de clasificación de enlaces, vinculación con unidad y búsqueda. |
| 279 | Bibliografía | V | catalog y workload. Opciones de clasificación de enlaces, vinculación con unidad y búsqueda. |
| 280 | Trabajos prácticos | V | catalog y workload. Opciones de clasificación de enlaces, vinculación con unidad y búsqueda. |
| 281 | Exámenes | V | catalog y workload. Opciones de clasificación de enlaces, vinculación con unidad y búsqueda. |
| 282 | Recursos didácticos | V | catalog y workload. Opciones de clasificación de enlaces, vinculación con unidad y búsqueda. |
| 283 | Institución, materia y unidad | V | Biblioteca y enlaces por materia y unidad. Ver academic, workload y revisión de integraciones. Se conservan las referencias. |
| 284 | Enlaces externos | V | Biblioteca y enlaces por materia y unidad. Ver academic, workload y revisión de integraciones. Se conservan las referencias. |
| 285 | Evaluar adjuntos locales | V | Biblioteca y enlaces por materia y unidad. Ver academic, workload y revisión de integraciones. Se conservan las referencias. |
| 286 | Evaluar Drive | V | Biblioteca y enlaces por materia y unidad. Ver academic, workload y revisión de integraciones. Se conservan las referencias. |
| 287 | Buscar documentos | V | Biblioteca y enlaces por materia y unidad. Ver academic, workload y revisión de integraciones. Se conservan las referencias. |
| 288 | Visualizar compatibles | V | preview.spec. Lectura sin conexión desde Biblioteca y Archivos de la materia. TXT, MD y CSV como texto UTF-8, PNG y JPEG como imagen. El archivo local se elige en cada consulta. |
| 289 | Respaldar referencias y adjuntos | V | Biblioteca y enlaces por materia y unidad. Ver academic, workload y revisión de integraciones. Se conservan las referencias. |

## 290–325 · Intercambio

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 290 | XLSX | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 291 | CSV | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 292 | JSON | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 293 | Pegado masivo | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 294 | Detectar encabezados | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 295 | Seleccionar hoja | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 296 | Seleccionar fila de títulos | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 297 | Asistente paso a paso | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 298 | Mapeo manual | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 299 | Letras de columnas | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 300 | Ejemplos de datos | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 301 | Previsualización editable | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 302 | Corregir antes de importar | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 303 | Celda original de error | V | exchange y manual ` 8. Coordenadas originales en planillas por fila y matriciales con filas y columnas vacías. Corrección en la vista previa. |
| 304 | Duplicados | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 305 | Conflictos de identidad | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 306 | Actualizar existentes | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 307 | Legajo opcional | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 308 | Separar apellidos y nombres compuestos | V | Separación asistida y editable. La asignación de apellidos compuestos la verifica el docente. |
| 309 | Matriz de asistencia | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 310 | Matriz de notas | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 311 | Registros individuales | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 312 | Formatos de fecha | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 313 | Preservar cero | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 314 | Distinguir vacíos | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 315 | Bloqueo total ante errores | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 316 | Conteo de resultados | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 317 | Plantillas | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 318 | Exportación por alcance | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 319 | Elegir módulos | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 320 | Excel con filtros y encabezados | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 321 | Seis módulos académicos | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 322 | Otros cuatro informes docentes | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 323 | PDF e impresión | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 324 | Apertura de archivos reales | V | exchange, followup y cycles. Asistente, controles previos, planillas y comprobación de archivos con lectores independientes. |
| 325 | Reimportación sin pérdida | P | history-volume, module-json, exchange y storage. Ida y vuelta de cinco ciclos por JSON, listas, notas, libro y planillas seleccionadas. Falta cubrir todas las combinaciones de formatos históricos y módulos. |

## 326–343 · Tablero

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 326 | Tablero general | V | Resumen por materia en tabla o fichas según el espacio. Filtros y acceso a cada materia y sus alertas en dashboard.spec.js. Aceptación en el teléfono en el punto 398. |
| 327 | Cantidades de instituciones, materias y alumnos | V | Se cuentan matrículas e instituciones con cursadas. Una persona en dos materias cuenta dos inscripciones. |
| 328 | Indicadores de asistencia | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 329 | Indicadores de notas | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 330 | Condiciones | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 331 | Riesgo | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 332 | Recuperatorios | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 333 | Registros incompletos | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 334 | Planificación | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 335 | Tareas pendientes | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 336 | Actividades próximas | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 337 | Semáforos configurables | V | indicators.spec. Siete indicadores opcionales por materia, límites validados, leyendas, persistencia y relectura del archivo Excel. |
| 338 | Gráficos | V | trajectory, dashboard e indicators. Barras por cursada en la ficha, comparativo de períodos y proporción sin reinscripción en la cohorte. |
| 339 | Filtros | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 340 | Detalle desde indicadores | V | dashboard y manual ` 7. Los ocho indicadores muestran el conjunto filtrado que aporta al total y enlaces contextuales. Verificación de acceso a la ficha. |
| 341 | Comparar períodos | V | dashboard y manual ` 7. Comparación de dos conjuntos de cursadas por ciclo, cuatrimestre declarado o materia. Diferencias en puntos porcentuales, ceros y escalas distintas. |
| 342 | Abandono y desgranamiento | V | indicators.spec. Primera inscripción observada y seguimiento en otra anualidad de la misma institución y carrera. Se distinguen bajas registradas y falta de reinscripción. Se informan exclusiones. |
| 343 | Exportar tablero | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |

## 344–357 · Alertas

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 344 | Centro unificado | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 345 | Umbral de asistencia | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 346 | Umbral de notas | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 347 | Niveles de aviso | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 348 | Ausencias consecutivas | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 349 | Riesgo de regularidad | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 350 | Pendientes | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 351 | Recuperatorios | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 352 | Incompletos | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 353 | Planificación demorada | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 354 | Tareas vencidas | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 355 | Reglas por materia | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 356 | Historial de alertas | V | Tablero, reglas, filtros, planificación y revisión de alertas. Ver dashboard.js, academic, followup y workload. |
| 357 | Evitar duplicados | V | academic y metrics. Los avisos usan la nota efectiva por grupo, mantienen los intentos en la ficha y omiten el aviso anterior cuando se resolvió con recuperatorio. |

## 358–368 · Comunicaciones

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 358 | Registrar comunicaciones | V | academic, workload y manual sección 7. Plantillas, destinatario, canal y marca manual de envío. Ningún envío automático. |
| 359 | Plantillas | V | academic, workload y manual sección 7. Plantillas, destinatario, canal y marca manual de envío. Ningún envío automático. |
| 360 | Mensaje individual | V | academic, workload y manual sección 7. Plantillas, destinatario, canal y marca manual de envío. Ningún envío automático. |
| 361 | Mensaje grupal | V | academic, workload y manual sección 7. Plantillas, destinatario, canal y marca manual de envío. Ningún envío automático. |
| 362 | Preparar WhatsApp | V | academic, workload y manual sección 7. Plantillas, destinatario, canal y marca manual de envío. Ningún envío automático. |
| 363 | Preparar correo | V | catalog.spec. Plantilla de situación académica, correo como canal y registro manual del envío. |
| 364 | Evaluaciones y recuperatorios | V | academic, workload y manual sección 7. Plantillas, destinatario, canal y marca manual de envío. Ningún envío automático. |
| 365 | Situación académica | V | catalog.spec. Plantilla de situación académica, correo como canal y registro manual del envío. |
| 366 | Fecha y motivo | V | academic, workload y manual sección 7. Plantillas, destinatario, canal y marca manual de envío. Ningún envío automático. |
| 367 | Diferenciar borrador y envío | V | catalog.spec. Plantilla de situación académica, correo como canal y registro manual del envío. |
| 368 | Evaluar integraciones gratuitas | V | academic, workload y manual sección 7. Plantillas, destinatario, canal y marca manual de envío. Ningún envío automático. |

## 369–378 · Ciclos

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 369 | Años académicos | V | cycles, followup y academic. Archivo por cursada o año, motivo, copia previa, reapertura y duplicación limpia. |
| 370 | Períodos | V | cycles, followup y academic. Archivo por cursada o año, motivo, copia previa, reapertura y duplicación limpia. |
| 371 | Cierre de ciclo | V | cycles, followup y academic. Archivo por cursada o año, motivo, copia previa, reapertura y duplicación limpia. |
| 372 | Archivo histórico | V | archive-guard, cycles y followup. Los cambios directos, las copias parciales y las suspensiones que alteran clases cerradas requieren reapertura. La restauración total requiere confirmación y respaldo. |
| 373 | Consultar años anteriores | V | cycles, followup y academic. Archivo por cursada o año, motivo, copia previa, reapertura y duplicación limpia. |
| 374 | Duplicar configuración | V | cycles, followup y academic. Archivo por cursada o año, motivo, copia previa, reapertura y duplicación limpia. |
| 375 | Reutilizar horarios y unidades | V | cycles, followup y academic. Archivo por cursada o año, motivo, copia previa, reapertura y duplicación limpia. |
| 376 | Excluir notas y asistencias al copiar | V | cycles, followup y academic. Archivo por cursada o año, motivo, copia previa, reapertura y duplicación limpia. |
| 377 | Reapertura controlada | V | cycles, followup y academic. Archivo por cursada o año, motivo, copia previa, reapertura y duplicación limpia. |
| 378 | Informe comparativo | V | dashboard y manual ` 7. Comparativo de ciclos incluidos los archivados, filtros, diferencias y apertura del Excel generado. La unidad de análisis es la inscripción. |

## 379–406 · Diseño y uso

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 379 | Auditoría visual completa | P | Se midió el ancho de 57 vistas y formularios con layout.spec. Quedan estados condicionales y validación específica en equipos físicos. |
| 380 | Sistema de diseño | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 381 | Paleta petróleo y gris | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 382 | Tipografía y jerarquía | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 383 | Botones e iconos | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 384 | Menú PC | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 385 | Navegación móvil | F | Validación automática y emulada realizada. Falta prueba con lector, orientación, impresión o interacción en dispositivos físicos. |
| 386 | Inicio | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 387 | Accesos rápidos | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 388 | Reducir clics | V | Comparación con 4ed9eba a 360 × 800 en tres motores. Del historial del libro a la lista faltante se pasó de 5 a 2 clics y para la clase faltante de 3 a 2. Ver informe. |
| 389 | Simplificar formularios | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 390 | Consistencia de acciones | P | Se unificaron acciones comunes. Falta revisar rutas heredadas y formularios condicionales uno a uno. |
| 391 | Formato argentino | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 392 | Errores claros | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 393 | Confirmaciones | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 394 | Estados vacíos | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 395 | Grillas | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 396 | Encabezados fijos | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 397 | Desplazamiento | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 398 | Adaptabilidad | F | El ensayo de Android reveló palabras partidas en el tablero. Corrección en fichas y comparativo comprobada en navegadores. Pendiente repetir en el teléfono con orientación vertical y horizontal, lector e impresión. |
| 399 | Accesibilidad | F | Validación automática y emulada realizada. Falta prueba con lector, orientación, impresión o interacción en dispositivos físicos. |
| 400 | Contraste | F | Validación automática y emulada realizada. Falta prueba con lector, orientación, impresión o interacción en dispositivos físicos. |
| 401 | Teclado | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 402 | Foco | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 403 | Alternativa al color | V | quality.spec, inspección de vistas, menú, diálogos, fechas locales, tablas y controles de impresión en informe.md. |
| 404 | Evaluar modo oscuro | V | Se evaluó mantener el tema claro. Se aplaza la activación de otro tema hasta validar contraste en todos los componentes. |
| 405 | Impresión | F | Validación automática y emulada realizada. Falta prueba con lector, orientación, impresión o interacción en dispositivos físicos. |
| 406 | Pruebas visuales de módulos | P | Mediciones automatizadas en 57 vistas y formularios, controles de ampliación, foco y fechas. Faltan las variantes condicionales y la comparación completa de capturas. |

## 407–421 · Principios de diseño

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 407 | Ley de Tesler | V | Aplicación acotada en asistente, foco, controles agrupados, sugerencias y acciones frecuentes. Ver arquitectura y pruebas de interfaz. |
| 408 | Carga cognitiva | V | Aplicación acotada en asistente, foco, controles agrupados, sugerencias y acciones frecuentes. Ver arquitectura y pruebas de interfaz. |
| 409 | Proximidad | V | Aplicación acotada en asistente, foco, controles agrupados, sugerencias y acciones frecuentes. Ver arquitectura y pruebas de interfaz. |
| 410 | Pico y final | J | Falta un estudio de experiencia con usuarios. No se atribuye una mejora subjetiva a una regla de diseño sin medición. |
| 411 | Pareto | V | Aplicación acotada en asistente, foco, controles agrupados, sugerencias y acciones frecuentes. Ver arquitectura y pruebas de interfaz. |
| 412 | Similitud | V | Aplicación acotada en asistente, foco, controles agrupados, sugerencias y acciones frecuentes. Ver arquitectura y pruebas de interfaz. |
| 413 | Divulgación progresiva | V | Aplicación acotada en asistente, foco, controles agrupados, sugerencias y acciones frecuentes. Ver arquitectura y pruebas de interfaz. |
| 414 | Estética y usabilidad | J | Falta un estudio de experiencia con usuarios. No se atribuye una mejora subjetiva a una regla de diseño sin medición. |
| 415 | Posición serial | V | Aplicación acotada en asistente, foco, controles agrupados, sugerencias y acciones frecuentes. Ver arquitectura y pruebas de interfaz. |
| 416 | Reconocimiento | V | Aplicación acotada en asistente, foco, controles agrupados, sugerencias y acciones frecuentes. Ver arquitectura y pruebas de interfaz. |
| 417 | Ley de Parkinson | J | Falta un estudio de experiencia con usuarios. No se atribuye una mejora subjetiva a una regla de diseño sin medición. |
| 418 | Región común | V | Aplicación acotada en asistente, foco, controles agrupados, sugerencias y acciones frecuentes. Ver arquitectura y pruebas de interfaz. |
| 419 | Efecto por defecto | V | Aplicación acotada en asistente, foco, controles agrupados, sugerencias y acciones frecuentes. Ver arquitectura y pruebas de interfaz. |
| 420 | Paradoja del usuario activo | J | Falta un estudio de experiencia con usuarios. No se atribuye una mejora subjetiva a una regla de diseño sin medición. |
| 421 | Conexión uniforme | V | Aplicación acotada en asistente, foco, controles agrupados, sugerencias y acciones frecuentes. Ver arquitectura y pruebas de interfaz. |

## 422–432 · Rendimiento

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 422 | Apertura | V | Se reutiliza la base ya validada para iniciar y armar la agenda. En una reapertura de cinco ciclos se redujeron de tres a una las lecturas completas del JSON en Chromium. Ver método en informe.md. |
| 423 | Carga de módulos | P | history-volume.spec mide una lectura por vista de inicio, institución, materia y grillas. Continúa pendiente evaluar la carga diferida de scripts y el costo de arranque en equipos físicos. |
| 424 | Procesamiento repetitivo | V | Índices en informes y grillas de hasta 800 controles. quality.spec e informe con comparación de tiempos. |
| 425 | Búsqueda | V | Índices en informes y grillas de hasta 800 controles. quality.spec e informe con comparación de tiempos. |
| 426 | Grillas grandes | V | Índices en informes y grillas de hasta 800 controles. quality.spec e informe con comparación de tiempos. |
| 427 | Evaluar renderizado parcial | V | Índices en informes y grillas de hasta 800 controles. quality.spec e informe con comparación de tiempos. |
| 428 | Intercambio masivo | V | Índices en informes y grillas de hasta 800 controles. quality.spec e informe con comparación de tiempos. |
| 429 | Memoria | V | Se eliminó la segunda copia serializada y el mapa de todas las celdas en la grilla de asistencia. Mediana del incremento de memoria JavaScript de 3.657 a 417 KiB en Chromium de escritorio. Ver alcance en informe.md. |
| 430 | Pruebas de volumen | V | Índices en informes y grillas de hasta 800 controles. quality.spec e informe con comparación de tiempos. |
| 431 | Comparación antes y después | V | Índices en informes y grillas de hasta 800 controles. quality.spec e informe con comparación de tiempos. |
| 432 | Celulares limitados | F | Requiere teléfono físico con poca memoria, teclado real y presión de cuota. |

## 433–452 · Seguridad y datos

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 433 | Revisión básica | P | Se realizó una revisión técnica básica. Faltan evaluación independiente e inventario completo de los formatos heredados. |
| 434 | Validación | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 435 | Prevención de inyección | P | Hay escape y política de contenido. Falta completar la sustitución de plantillas HTML heredadas y una revisión de todas las entradas opcionales. |
| 436 | Dependencias externas | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 437 | Bibliotecas Excel | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 438 | Sin credenciales públicas | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 439 | Permisos y accesos | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 440 | Diseño de autenticación | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 441 | Evaluar Google | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 442 | Aislamiento entre usuarios | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 443 | Cifrado y claves | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 444 | Sesiones | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 445 | Segundo factor | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 446 | Roles | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 447 | Autorización en servidor | B | Servidor de ensayo con autorización probada. Falta un servidor institucional aprobado con identidades reales y políticas verificadas. |
| 448 | Auditoría institucional protegida | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 449 | Revisión Ley 25.326 | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 450 | Tratamiento y eliminación | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 451 | Datos ficticios | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |
| 452 | No activar repositorio remoto de datos reales | V | Revisión básica y diseño en seguridad.md y sync-design.md. Casos de validación e informes individuales en quality, storage y pilot. |

## 453–473 · Base central y sincronización

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 453 | Evaluar Supabase y PostgreSQL | V | sync-design.md y esquema SQL de práctica. Comparación de servicios, diseño de resolución y pruebas de versiones concurrentes. |
| 454 | Evaluar Firebase | V | sync-design.md y esquema SQL de práctica. Comparación de servicios, diseño de resolución y pruebas de versiones concurrentes. |
| 455 | Costos y límites | V | sync-design.md y esquema SQL de práctica. Comparación de servicios, diseño de resolución y pruebas de versiones concurrentes. |
| 456 | Arquitectura local primero | V | sync-design.md y esquema SQL de práctica. Comparación de servicios, diseño de resolución y pruebas de versiones concurrentes. |
| 457 | Modelo relacional | V | sync-design.md y esquema SQL de práctica. Comparación de servicios, diseño de resolución y pruebas de versiones concurrentes. |
| 458 | Identificadores estables | V | sync-design.md y esquema SQL de práctica. Comparación de servicios, diseño de resolución y pruebas de versiones concurrentes. |
| 459 | Diseño PC y teléfono | V | sync-design.md y esquema SQL de práctica. Comparación de servicios, diseño de resolución y pruebas de versiones concurrentes. |
| 460 | Reintento al reconectar | V | sync-design.md y esquema SQL de práctica. Comparación de servicios, diseño de resolución y pruebas de versiones concurrentes. |
| 461 | Cola de operaciones | P | La operación y el dato privado persisten juntos. Se probó la reversión de la transacción. [Prueba de integración](integracion-2027.md). |
| 462 | Idempotencia | P | Se verificó el recibo histórico después de perder una confirmación y tras otra revisión. [Prueba de integración](integracion-2027.md). |
| 463 | Conflictos | P | Se conservaron las dos notas de una edición concurrente. Falta cubrir combinaciones de dependencias en equipos reales. [Prueba de integración](integracion-2027.md). |
| 464 | Revisiones por registro | P | Revisiones y claves lógicas por entidad. Se comprobaron reintentos y ediciones concurrentes en laboratorio. [Prueba de integración](integracion-2027.md). |
| 465 | Resolución segura | V | sync-design.md y esquema SQL de práctica. Comparación de servicios, diseño de resolución y pruebas de versiones concurrentes. |
| 466 | Evitar sobrescrituras | V | sync-design.md y esquema SQL de práctica. Comparación de servicios, diseño de resolución y pruebas de versiones concurrentes. |
| 467 | Propagar eliminaciones | P | Se transmite la baja lógica. Se detiene el envío ante una referencia incompatible y se conserva la cola. [Prueba de integración](integracion-2027.md). |
| 468 | Estado visible | P | El panel informa sesión, avance, cuota estimada, errores y confirmaciones. Falta verificación con Google en ambos equipos. [Prueba de integración](integracion-2027.md). |
| 469 | Copias remotas | B | Faltan responsable, proveedor autorizado, credenciales, retención remota y ensayo de recuperación externa. |
| 470 | Recuperar dispositivo perdido | B | Se recuperó una copia con pendientes en un tercer navegador vacío. Falta validación ante una pérdida física y contra el servicio real. [Prueba de integración](integracion-2027.md). |
| 471 | Acceso por usuario | B | Las reglas de Firestore deniegan identidades no autorizadas en el emulador. Falta configurar el UID y validar la cuenta real. [Prueba de integración](integracion-2027.md). |
| 472 | Evaluar RLS | V | sync-design.md y esquema SQL de práctica. Comparación de servicios, diseño de resolución y pruebas de versiones concurrentes. |
| 473 | Mantenimiento backend | V | sync-design.md y esquema SQL de práctica. Comparación de servicios, diseño de resolución y pruebas de versiones concurrentes. |

## 474–484 · Integraciones

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 474 | Evaluar Drive | V | Evaluación de integraciones y canales de archivos locales. Ver sync-design.md. Sin permisos externos concedidos. |
| 475 | Evaluar Sheets | V | Evaluación de integraciones y canales de archivos locales. Ver sync-design.md. Sin permisos externos concedidos. |
| 476 | Evaluar Calendar | V | Evaluación de integraciones y canales de archivos locales. Ver sync-design.md. Sin permisos externos concedidos. |
| 477 | Copia en nube | B | Faltan responsable, proveedor autorizado, credenciales, retención remota y ensayo de recuperación externa. |
| 478 | Vincular documentos | V | Evaluación de integraciones y canales de archivos locales. Ver sync-design.md. Sin permisos externos concedidos. |
| 479 | Evaluar actualizaciones de planilla | V | Evaluación de integraciones y canales de archivos locales. Ver sync-design.md. Sin permisos externos concedidos. |
| 480 | Evaluar importación institucional | V | Evaluación de integraciones y canales de archivos locales. Ver sync-design.md. Sin permisos externos concedidos. |
| 481 | Evitar duplicados | P | Se deduplican casos conocidos. No se acreditó una reconciliación general entre fuentes externas. |
| 482 | Independencia de red | V | Evaluación de integraciones y canales de archivos locales. Ver sync-design.md. Sin permisos externos concedidos. |
| 483 | Mantener base independiente de Sheets | V | Evaluación de integraciones y canales de archivos locales. Ver sync-design.md. Sin permisos externos concedidos. |
| 484 | Compatibilidad con plataformas autorizadas | V | Evaluación de integraciones y canales de archivos locales. Ver sync-design.md. Sin permisos externos concedidos. |

## 485–506 · Institucional

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 485 | Diseñar modo independiente | V | Piloto de práctica separado del servidor y del almacenamiento personales. Se ensayaron las vistas de cada rol. |
| 486 | Múltiples usuarios | B | Acceso sintético verificado en pilot.spec y unit/core. Falta provisión institucional de cuentas, autorización y prueba de segregación real. |
| 487 | Rol docente | B | Acceso sintético verificado en pilot.spec y unit/core. Falta provisión institucional de cuentas, autorización y prueba de segregación real. |
| 488 | Rol administrador | B | Acceso sintético verificado en pilot.spec y unit/core. Falta provisión institucional de cuentas, autorización y prueba de segregación real. |
| 489 | Rol directivo | B | Acceso sintético verificado en pilot.spec y unit/core. Falta provisión institucional de cuentas, autorización y prueba de segregación real. |
| 490 | Rol estudiante | B | Acceso sintético verificado en pilot.spec y unit/core. Falta provisión institucional de cuentas, autorización y prueba de segregación real. |
| 491 | Evaluar bedelía y secretaría | V | Piloto de práctica separado del servidor y del almacenamiento personales. Se ensayaron las vistas de cada rol. |
| 492 | Permisos diferenciados | B | Acceso sintético verificado en pilot.spec y unit/core. Falta provisión institucional de cuentas, autorización y prueba de segregación real. |
| 493 | Consolidar carrera | P | Hay agregados de práctica y tablero del docente por institución. Falta consolidación multiusuario por carrera, trayectorias y gestión de acciones institucionales. |
| 494 | Consolidar institución | P | Hay agregados de práctica y tablero del docente por institución. Falta consolidación multiusuario por carrera, trayectorias y gestión de acciones institucionales. |
| 495 | Trayectorias | P | Hay agregados de práctica y tablero del docente por institución. Falta consolidación multiusuario por carrera, trayectorias y gestión de acciones institucionales. |
| 496 | Regularidad | P | Hay agregados de práctica y tablero del docente por institución. Falta consolidación multiusuario por carrera, trayectorias y gestión de acciones institucionales. |
| 497 | Rendimiento | P | Hay agregados de práctica y tablero del docente por institución. Falta consolidación multiusuario por carrera, trayectorias y gestión de acciones institucionales. |
| 498 | Abandono | P | Hay agregados de práctica y tablero del docente por institución. Falta consolidación multiusuario por carrera, trayectorias y gestión de acciones institucionales. |
| 499 | Documentación docente | P | Se cuentan referencias documentales. Falta circuito institucional de entrega, revisión y vencimiento por docente. |
| 500 | Monitoreo académico | P | Hay agregados de práctica y tablero del docente por institución. Falta consolidación multiusuario por carrera, trayectorias y gestión de acciones institucionales. |
| 501 | Tablero institucional | P | Hay agregados de práctica y tablero del docente por institución. Falta consolidación multiusuario por carrera, trayectorias y gestión de acciones institucionales. |
| 502 | Alertas institucionales | P | Hay agregados de práctica y tablero del docente por institución. Falta consolidación multiusuario por carrera, trayectorias y gestión de acciones institucionales. |
| 503 | Acciones, responsables y plazos | P | Hay agregados de práctica y tablero del docente por institución. Falta consolidación multiusuario por carrera, trayectorias y gestión de acciones institucionales. |
| 504 | Consulta autorizada individual | B | Acceso sintético verificado en pilot.spec y unit/core. Falta provisión institucional de cuentas, autorización y prueba de segregación real. |
| 505 | Aislamiento de información | B | Acceso sintético verificado en pilot.spec y unit/core. Falta provisión institucional de cuentas, autorización y prueba de segregación real. |
| 506 | Separación de modos | V | Piloto de práctica separado del servidor y del almacenamiento personales. Se ensayaron las vistas de cada rol. |

## 507–547 · Pruebas

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 507 | Corregir Actions | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 508 | Verificar Playwright | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 509 | Pruebas unitarias | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 510 | Evaluar Vitest o equivalente | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 511 | Integración | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 512 | Navegador | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 513 | Regresión | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 514 | Migración | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 515 | Almacenamiento | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 516 | Respaldo | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 517 | Sin red | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 518 | Instalación | V | Manifiesto, rutas, iconos, control del worker y elegibilidad automatizada en Chromium. Ver 44 para instalación real. |
| 519 | Actualización | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 520 | Importación | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 521 | Exportación | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 522 | Reimportación | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 523 | Asistencia | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 524 | Notas | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 525 | Condiciones | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 526 | Planificación | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 527 | Libro | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 528 | Horarios y superposiciones | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 529 | Agenda y suspensiones | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 530 | Tareas | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 531 | Documentos | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 532 | Tableros y alertas | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 533 | Accesibilidad | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 534 | Rendimiento | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 535 | Seguridad | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 536 | Datos vacíos | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 537 | Datos incorrectos | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 538 | Volumen | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 539 | Chromium | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 540 | Firefox | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 541 | WebKit | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 542 | Resoluciones | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 543 | Móvil emulado | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 544 | Automatizar en GitHub | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 545 | Bloquear publicaciones fallidas | B | El flujo de pruebas no despliega. Falta configurar protección administrativa de la rama de publicación y control obligatorio del resultado. |
| 546 | Informe verificable | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |
| 547 | Pruebas físicas pendientes | V | Suite CI vinculada en informe.md y casos de cada módulo en tests y unit. Alcance automatizado. La verificación física consta por separado. |

## 548–573 · Regresiones conocidas

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 548 | Importar tardanzas | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 549 | Caso de 233 válidos y siete errores | V | Reproducción sintética de la distribución 233 + 7. No se usó la planilla personal original. |
| 550 | Asistencia importada en ficha | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 551 | Sin registros frente a 0 % | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 552 | Justificadas y faltas restantes | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 553 | Tratamiento de T | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 554 | Columnas exportadas de T | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 555 | Botones laterales | F | quality y pwa. Se pulsaron los diez accesos laterales, consulta de actualización, ayuda de instalación, solicitud simulada y rescate. Queda el diálogo nativo en equipo físico. |
| 556 | Guardar y cerrar formularios | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 557 | Asincronía | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 558 | Buscar y filtrar alumnos | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 559 | Cruces de años y períodos | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 560 | Persistencia de filtros | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 561 | Vigencia de horarios vinculados | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 562 | Acceso a documentos | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 563 | Grillas | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 564 | Guardado masivo | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 565 | Dependencias de grillas | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 566 | Orden de scripts | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 567 | Caché y actualización | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 568 | Arranque autónomo | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 569 | Archivo experimental | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 570 | Restauración | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 571 | Cambios de dev-v070 | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 572 | Fallos del workflow | V | Incidencias reproducidas o controles dirigidos sobre datos ficticios. Ver matriz del informe y suite de regresión. |
| 573 | Nuevas regresiones | P | Se agregaron regresiones específicas. El rastreo de otras inconsistencias sigue abierto. |

## 574–582 · Software libre

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 574 | Investigación previa | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 575 | Funciones aprovechables | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 576 | Calidad, mantenimiento y seguridad | P | Se revisaron distribución, mantenimiento y seguridad de lo incorporado. Faltan versiones exactas de varias referencias de la investigación previa. |
| 577 | Licencias | V | Inventario y licencias de los componentes efectivamente incorporados. No se adoptó código de proyectos con origen incierto. |
| 578 | Selección por utilidad | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 579 | Evitar complejidad | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 580 | Componentes reutilizados | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 581 | Necesidades y resultados | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 582 | Priorizar estabilidad | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |

## 583–600 · Entrega

| ID | Requisito | Estado | Evidencia o límite |
| ---: | --- | :---: | --- |
| 583 | README | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 584 | Documentación técnica | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 585 | Manual | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 586 | Instalación | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 587 | Actualización | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 588 | Recuperación | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 589 | Importar y exportar | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 590 | Historial de versiones | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 591 | Protocolo de publicación | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 592 | Reversión | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 593 | Dependencias y licencias | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 594 | Costos | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 595 | Conservar enlace | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 596 | Publicar solo si se valida | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 597 | Versión recuperable | V | Revisión estable y enlace de recuperación por SHA en arquitectura.md. La reversión real queda condicionada al procedimiento. |
| 598 | Preparar 1.0 estable | J | RC2 en desarrollo. La liberación estable requiere cerrar validación física, normativa, protección de rama y compatibilidad ampliada. |
| 599 | Informe de cumplimiento | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |
| 600 | Protocolo físico PC y celular | V | Informe, manual, arquitectura, seguridad, cambios y protocolo de pruebas. Preservación de la revisión estable por hash. |

## Antecedentes adicionales

| ID | Antecedente recuperado | Estado | Tratamiento |
| --- | --- | --- | --- |
| H01 | Evaluación online mediante HTML, identificación y respuestas | J | Pausa expresa. El piloto de lectura de notas es independiente de exámenes online. |
| H02 | Orden de fechas del historial y de alumnos | V | Se conservan los controles y preferencias del navegador. |
| H03 | Datos de la portable RC1 sobre v0.6.5 | V | Importación con formato 70. Se recuperan las unidades y la auditoría previa. |
| H04 | Antecedente de asistencia vinculada con planillas y resumen para alumnos | J | Se mantienen importación local e informe individual. La escritura en un servicio externo se aplaza hasta validar permisos. |
| H05 | Integración de un lector de materiales | J | Se mantienen enlaces a documentos separados. No se incorporó ni desplegó otro proyecto. |
