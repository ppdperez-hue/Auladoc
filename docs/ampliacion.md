# Registro maestro ampliado · AulaDoc

> **22/12/2026 · Edición docente privada, RC2.** [Primer uso, validación y límites](inicio-docente.md) · [Guía de uso](uso-22dic.md). El ensayo guiado y la versión pública siguen separados. Las evidencias anteriores corresponden al corte indicado en cada sección.

Corte inicial del 16/12 y revisión local del 22/12/2026 · Rama `dev-v070` · [Volver al plan original](registro-maestro.md) · [Pruebas](pruebas-ampliacion.md) · [Riesgos y límites](revision-seguridad.md)

## Cómo leer el registro

Cada identificador A corresponde a una sección del pedido, seguida por el número de entrada. Se preservan la numeración original del 1 al 600 y los antecedentes H. Las secciones 52 y 53 identifican el orden y las condiciones finales. Los números son estables. Para agregar requisitos, usá el siguiente número libre de su sección.

En **R**, la columna Relación es el requisito que conserva el estado, la prueba y la responsabilidad. Si existe un vínculo en una fila con otro estado, el número indica un antecedente útil y queda por verificar el alcance adicional. Las prioridades y las reglas orientan el trabajo y quedan fuera de los porcentajes.

En **I**, el antecedente cubre solo parte de lo solicitado. En **F**, queda pendiente demostrar el resultado en el dispositivo indicado. Simular una pantalla no acredita uso físico. Un cambio de código por sí solo no basta para pasar a V. Toda tarea verificada debe incluir evidencia reproducible, documentación y control de compatibilidad.

| Clave | Estado o clase | Cantidad |
| --- | --- | ---: |
| V | Verificado con evidencia | 64 |
| I | Parcial, falta completar o ampliar la prueba | 244 |
| P | Pendiente de implementación o evaluación | 136 |
| F | Pendiente de comprobación física | 16 |
| B | Bloqueado por dependencia externa | 10 |
| R | Referencia a otra entrada | 142 |
| G | Regla transversal | 52 |
| O | Orden de prioridad | 20 |

**684 entradas** en 53 secciones. El avance verificable de los criterios adicionales es 64/470 (13,6 %). Los estados I, P, F y B no aportan fracciones al numerador. Los totales y enlaces internos se comprueban con `node scripts/check-plan.mjs`.

## Prioridades

Empezar por seguridad, integridad de datos, recuperación y estabilidad. Aplicar accesibilidad, protección de datos y seguridad a cada cambio. Las dos modalidades, las seis paletas y las opciones de movimiento son propuestas pendientes. El escritorio y la interfaz contextual deberán operar sobre los mismos datos. La evaluación en línea permanece pausada.

| Bloque | Secciones | Entradas |
| --- | --- | ---: |
| [Instrucciones generales](#parte-1) | 1 | 15 |
| [I · Seguridad informática](#parte-2) | 2 a 14 | 199 |
| [II · Identidad visual](#parte-15) | 15 a 20 | 61 |
| [III · Dos modalidades de interfaz](#parte-21) | 21 a 26 | 90 |
| [IV · Movimiento y microinteracciones](#parte-27) | 27 a 30 | 45 |
| [V · Usabilidad](#parte-31) | 31 a 36 | 61 |
| [VI · Dispositivos](#parte-37) | 37 a 39 | 31 |
| [VII · Personalización](#parte-40) | 40 a 41 | 25 |
| [VIII · Accesibilidad](#parte-42) | 42 | 16 |
| [IX · Investigación y referencias](#parte-43) | 43 a 44 | 15 |
| [X · Rendimiento y estabilidad](#parte-45) | 45 | 12 |
| [XI · Pruebas y validación](#parte-46) | 46 a 49 | 44 |
| [XII · Documentación y entrega](#parte-50) | 50 a 51 | 31 |
| [XIII · Orden de prioridades](#parte-52) | 52 | 21 |
| [Condiciones finales](#parte-53) | 53 | 18 |

<a id="parte-1"></a>

## Instrucciones generales

### 1. Acuerdos de desarrollo

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A01.01 | Continuar a partir del último cambio de GitHub con pruebas aprobadas. | G | — | Aplicación continua |
| A01.02 | Revisar dev-v070 y sus últimos cambios. | R | 571 | Ver estado en destino |
| A01.03 | Mantener vigentes los 600 requisitos y los antecedentes H. | G | — | Aplicación continua |
| A01.04 | Integrar esta ampliación en el registro maestro. | V | — | registro-maestro.md y control del plan |
| A01.05 | Identificar individualmente cada entrada. | V | — | comprobación de claves en check-plan |
| A01.06 | Vincular coincidencias para no sumar trabajo repetido. | V | — | referencias R comprobadas por check-plan |
| A01.07 | Reutilizar lo verificado y repetir únicamente pruebas de regresión necesarias. | G | — | Aplicación continua |
| A01.08 | Separar verificados, parciales, pendientes y bloqueados. | V | — | estados y recuentos en check-plan |
| A01.09 | Dar prioridad a seguridad, estabilidad e integridad. | G | — | Aplicación continua |
| A01.10 | Implementar cambios reales y dejar evidencia verificable. | G | — | Aplicación continua |
| A01.11 | Conservar las prestaciones actuales. | R | 6 | Ver estado en destino |
| A01.12 | Exigir autorización y validación antes de publicar en producción. | G | — | Aplicación continua |
| A01.13 | No contratar servicios ni generar costos sin autorización. | G | — | Aplicación continua |
| A01.14 | Usar únicamente datos ficticios en desarrollo y pruebas. | R | 451 | Ver estado en destino |
| A01.15 | Documentar fundamentos y decisiones técnicas. | R | 12 | Ver estado en destino |

<a id="parte-2"></a>

## I · Seguridad informática

### 2. Auditoría de seguridad

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A02.01 | Contrastar los controles con OWASP Top 10. | I | 433 | falta trazabilidad por categoría |
| A02.02 | Contrastar controles y evidencia con OWASP ASVS. | P | 433 | Por realizar |
| A02.03 | Seleccionar verificaciones defensivas aplicables de OWASP WSTG. | P | 433 | Por realizar |
| A02.04 | Clasificar debilidades confirmadas con CWE. | P | 433 | Por realizar |
| A02.05 | Registrar CVSS, vector y supuestos cuando corresponda. | P | 433 | Por realizar |
| A02.06 | Revisar la Ley argentina 25.326 y mantener abierta la validación especializada. | R | 449 | Ver estado en destino |
| A02.07 | Incorporar la Resolución AAIP 47/2018 a la revisión. | I | 449 | referencia y matriz inicial, sin dictamen |
| A02.08 | Revisar recomendaciones específicas para PWA. | I | 31 | quedan ciclo de soporte y revisión de cachés |
| A02.09 | Modelar amenazas y límites de confianza. | I | 433 | revisión defensiva inicial |
| A02.10 | Inventariar puntos de entrada y salida. | I | 433 | falta completar todos los flujos |
| A02.11 | Analizar riesgos y debilidades de cada componente. | I | 433 | cobertura acotada |
| A02.12 | Revisar estáticamente los componentes. | I | 433 | controles específicos de scripts y permisos |
| A02.13 | Verificar el comportamiento en ejecución. | I | 535 | pruebas locales con ejemplos ficticios |
| A02.14 | Revisar dependencias. | R | 436 | Ver estado en destino |
| A02.15 | Revisar permisos. | R | 439 | Ver estado en destino |
| A02.16 | Examinar configuraciones de seguridad. | I | 433 | faltan servicios institucionales |
| A02.17 | Establecer detección recurrente de secretos y credenciales expuestos sin revelar valores. | P | 438 | Por realizar |
| A02.18 | Estimar riesgo interno. | I | 433 | faltan escenarios institucionales |
| A02.19 | Estimar riesgo externo. | I | 433 | faltan escenarios remotos |
| A02.20 | Evaluación independiente de penetración en entorno propio aislado. | B | 433 | requiere equipo especializado, alcance y autorización específicos |
| A02.21 | Valorar gravedad y repercusión de cada hallazgo. | I | 433 | escala de prioridad inicial |
| A02.22 | Corregir y volver a probar los hallazgos. | I | 535 | registro y pruebas de esta revisión |

### 3. Selección de herramientas

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A03.01 | Evaluar OWASP ZAP para revisión defensiva en un laboratorio propio. | P | 433 | Por realizar |
| A03.02 | Evaluar Semgrep para revisión estática. | P | 433 | Por realizar |
| A03.03 | Evaluar CodeQL. | P | 433 | Por realizar |
| A03.04 | Evaluar Dependabot. | P | 436 | Por realizar |
| A03.05 | Evaluar OSV-Scanner. | P | 436 | Por realizar |
| A03.06 | Evaluar Gitleaks para prevenir publicación de secretos. | P | 438 | Por realizar |
| A03.07 | Evaluar npm audit con fuente de avisos autorizada. | P | 436 | Por realizar |
| A03.08 | Mantener Playwright y verificar su ejecución. | R | 508 | Ver estado en destino |
| A03.09 | Justificar herramientas complementarias abiertas cuando sean necesarias. | V | — | scripts/components.mjs y unit/components.test.mjs sin paquetes nuevos |
| A03.10 | Verificar licencias antes de incorporar herramientas. | I | 577 | inventario de las actuales, faltan candidatas |
| A03.11 | Comparar limitaciones, requisitos y compatibilidad de cada herramienta. | P | 436 | Por realizar |
| A03.12 | Confirmar prestaciones y costo para repositorios privados. | P | 436 | Por realizar |
| A03.13 | Descartar herramientas redundantes y dependencias innecesarias. | G | — | Aplicación continua |

### 4. Protección de datos almacenados

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A04.01 | Revisar qué almacena IndexedDB y su acceso. | I | 45 | Perfil local optativo en vault.js, recuperación en ready.spec.js. Quedan el espacio original, las sesiones abiertas y la revisión independiente. |
| A04.02 | Revisar qué persiste en localStorage y su ciclo de vida. | I | 46 | origen anterior de migración conservado |
| A04.03 | Clasificar información personal y académica por almacén. | I | 450 | faltan anexos específicos por institución |
| A04.04 | Estudiar cifrado de la base en reposo. | I | 443 | Perfil local optativo en vault.js, recuperación en ready.spec.js. Quedan el espacio original, las sesiones abiertas y la revisión independiente. |
| A04.05 | Incorporar cifrado en reposo con recuperación probada cuando corresponda. | I | 443 | Perfil local optativo en vault.js, recuperación en ready.spec.js. Quedan el espacio original, las sesiones abiertas y la revisión independiente. |
| A04.06 | Documentar gestión, rotación y recuperación de claves. | I | 443 | Perfil local optativo en vault.js, recuperación en ready.spec.js. Quedan el espacio original, las sesiones abiertas y la revisión independiente. |
| A04.07 | Separar los secretos de los datos cifrados. | I | 443 | Perfil local optativo en vault.js, recuperación en ready.spec.js. Quedan el espacio original, las sesiones abiertas y la revisión independiente. |
| A04.08 | Evaluar exposición con una sesión desbloqueada. | I | 444 | Perfil local optativo en vault.js, recuperación en ready.spec.js. Quedan el espacio original, las sesiones abiertas y la revisión independiente. |
| A04.09 | Revisar aislamiento de desarrollo, ensayo y producción. | I | 9 | Perfil local optativo en vault.js, recuperación en ready.spec.js. Quedan el espacio original, las sesiones abiertas y la revisión independiente. |
| A04.10 | Revisar separación entre instituciones. | I | 442 | sólo demostrado en el piloto |
| A04.11 | Evaluar eliminación segura de datos, índices, registros y copias. | P | 450 | Por realizar |
| A04.12 | Reducir exposición de datos en pantallas y archivos. | I | 450 | falta el inventario completo de salidas |
| A04.13 | Aplicar minimización de información personal. | I | 450 | parcial en fichas y JSON |
| A04.14 | Revisar archivos temporales y cachés que puedan conservar información. | P | 450 | Por realizar |
| A04.15 | Evaluar información accesible desde las herramientas del navegador. | P | 433 | Por realizar |
| A04.16 | Documentar límites del almacenamiento local y perfiles compartidos. | V | — | seguridad.md y revision-seguridad.md |
| A04.17 | No equiparar un PIN o una contraseña con cifrado efectivo. | G | — | Aplicación continua |

### 5. Autenticación y acceso

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A05.01 | Protección de acceso por contraseña. | V | 440 | Perfil local optativo. Alta, bloqueo manual y por reloj simulado, cierre y reapertura en ready.spec.js. |
| A05.02 | Bloqueo manual de la aplicación. | V | 444 | Perfil local optativo. Alta, bloqueo manual y por reloj simulado, cierre y reapertura en ready.spec.js. |
| A05.03 | Bloqueo automático por inactividad. | V | 444 | Perfil local optativo. Alta, bloqueo manual y por reloj simulado, cierre y reapertura en ready.spec.js. |
| A05.04 | Gestión de sesiones con vencimiento y revocación. | I | 444 | solo laboratorio |
| A05.05 | Salida con cierre de sesión y limpieza de la interfaz. | V | 444 | Perfil local optativo. Alta, bloqueo manual y por reloj simulado, cierre y reapertura en ready.spec.js. |
| A05.06 | Limitar intentos repetidos de acceso. | I | 444 | Retardo en la sesión y recuperación local con código. Probados perfiles y espacio original. Faltan controles institucionales. |
| A05.07 | Recuperación segura del acceso. | I | 440 | Retardo en la sesión y recuperación local con código. Probados perfiles y espacio original. Faltan controles institucionales. |
| A05.08 | Separación efectiva de perfiles. | I | 442 | Retardo en la sesión y recuperación local con código. Probados perfiles y espacio original. Faltan controles institucionales. |
| A05.09 | Gestión de permisos diferenciados. | R | 492 | Ver estado en destino |
| A05.10 | Aplicar control de acceso por roles. | I | 446 | roles sintéticos en piloto, falta servicio aprobado |
| A05.11 | Aplicar autenticación multifactor. | B | 445 | requiere proveedor autorizado y recuperación |
| A05.12 | Separar uso docente, administrativo e institucional. | R | 506 | Ver estado en destino |
| A05.13 | Verificar permisos en servidor cuando exista infraestructura. | R | 447 | Ver estado en destino |
| A05.14 | Evitar controles meramente visuales presentados como protección. | G | — | Aplicación continua |

### 6. Controles defensivos

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A06.01 | Revisar contenido interpretado como HTML y exposición a XSS. | I | 435 | falta revisión de plantillas heredadas |
| A06.02 | Prevención de inyección de código. | R | 435 | Ver estado en destino |
| A06.03 | Detectar alteración del almacenamiento local. | I | 50 | alcance acotado a versiones y cola de práctica |
| A06.04 | Detectar alteración de archivos importados. | I | 63 | integridad autenticada solo en copias protegidas |
| A06.05 | Detectar alteración de registros. | I | 50 | control transaccional y cierres |
| A06.06 | Comprobar límites entre niveles de permisos. | I | 447 | solo datos sintéticos |
| A06.07 | Prevenir acceso sin autorización. | I | 471 | solo servicio de prueba |
| A06.08 | Evitar divulgación indebida. | I | 450 | revisar todas las vistas y exportaciones |
| A06.09 | Reducir exposición y reutilización de sesiones. | P | 444 | Por realizar |
| A06.10 | Revisar configuraciones inseguras. | R | A02.16 | Ver estado en destino |
| A06.11 | Detectar dependencias comprometidas. | I | 436 | control local de cambios, falta fuente externa |
| A06.12 | Revisar cadena de suministro y procedencia. | I | 436 | integridad local y de lockfile, verificación externa pendiente |
| A06.13 | Acotar consumo de recursos. | I | 430 | faltan pruebas de memoria en dispositivo |
| A06.14 | Limitar tamaños de archivos. | I | 434 | rutas principales con topes, quedan otras entradas |
| A06.15 | Limitar expansión de archivos comprimidos. | I | 437 | límites declarados, falta presupuesto efectivo en ejecución |
| A06.16 | Reducir riesgo de fórmulas en planillas. | I | 437 | exportación CSV protegida, falta compatibilidad entre lectores |
| A06.17 | Revisar vínculos externos y esquemas admitidos. | I | 284 | se permiten HTTP y HTTPS |
| A06.18 | Validar solicitudes y rechazar modificaciones no autorizadas. | I | 447 | solo laboratorio |
| A06.19 | Revisar CSRF y CORS al definir arquitectura remota. | B | 447 | requiere servidor y política de origen |
| A06.20 | Revisar API y servidor remotos antes de habilitarlos. | B | 447 | sin sistema remoto autorizado |

### 7. Importación y exportación

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A07.01 | Auditar intercambio Excel. | I | 290 | XLSX con pruebas sintéticas |
| A07.02 | Auditar intercambio CSV. | I | 291 | pendiente probar más lectores |
| A07.03 | Auditar intercambio JSON. | I | 292 | copias y módulos, quedan variantes históricas |
| A07.04 | Auditar contenido de PDF e impresión. | P | 323 | Por realizar |
| A07.05 | Revisar generación y apertura de HTML. | P | 435 | Por realizar |
| A07.06 | Auditar todos los formatos de respaldo. | I | 63 | pruebas de recuperación parcial y completa |
| A07.07 | Incluir otros formatos compatibles como ICS y documentos locales. | P | 318 | Por realizar |
| A07.08 | Validar estructura antes de procesar. | I | 434 | inspección preliminar XLSX y sobres cifrados |
| A07.09 | Validar el contenido de entrada. | R | 434 | Ver estado en destino |
| A07.10 | Limitar tamaño de archivos. | R | A06.14 | Ver estado en destino |
| A07.11 | Limitar cantidad de registros y celdas. | I | 315 | topes de planilla, falta presupuesto para todos los módulos |
| A07.12 | Detectar archivos dañados sin cambios parciales. | I | 74 | pruebas de copia y planilla |
| A07.13 | Proteger frente a fórmulas de planillas. | R | A06.16 | Ver estado en destino |
| A07.14 | Evitar ejecución de código recibido. | R | 435 | Ver estado en destino |
| A07.15 | Rechazar registros inconsistentes. | R | 50 | Ver estado en destino |
| A07.16 | Evitar sobrescritura accidental. | R | 466 | Ver estado en destino |
| A07.17 | Confirmar antes de operaciones sensibles. | R | 393 | Ver estado en destino |
| A07.18 | Informar errores y cantidades. | R | 316 | Ver estado en destino |
| A07.19 | Mantener la base original ante fallos del lote. | R | 315 | Ver estado en destino |
| A07.20 | Probar archivos preparados con datos inocuos, inválidos y fuera de formato. | I | 535 | ampliar cobertura por cada formato |

### 8. Protección de la PWA

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A08.01 | Revisar Service Worker. | R | 567 | Ver estado en destino |
| A08.02 | Separar recursos públicos y datos privados en caché. | I | 34 | verificar con perfiles compartidos |
| A08.03 | Revisar descubrimiento de versiones. | R | 37 | Ver estado en destino |
| A08.04 | Validar instalación real. | R | 44 | Ver estado en destino |
| A08.05 | Comprobar trabajo sin red. | R | 32 | Ver estado en destino |
| A08.06 | Revisar CSP en inicio y recuperación. | I | 435 | política local y verificación, quedan estilos heredados |
| A08.07 | Evitar recursos críticos externos. | R | 568 | Ver estado en destino |
| A08.08 | Revisar almacenamiento del navegador. | R | A04.01 | Ver estado en destino |
| A08.09 | Versionar archivos y conservar una versión de recuperación. | R | 43 | Ver estado en destino |
| A08.10 | Verificar integridad de recursos antes de activarlos. | I | 34 | versión calculada e inventario, falta validación de cada respuesta |
| A08.11 | Aislar entornos. | R | A04.09 | Ver estado en destino |
| A08.12 | Evitar reactivación de versiones retiradas por seguridad sin arriesgar datos. | P | 42 | Por realizar |
| A08.13 | Preservar datos y compatibilidad al actualizar. | R | 41 | Ver estado en destino |

### 9. Respaldos y recuperación

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A09.01 | Revisar el flujo de respaldo cifrado. | I | 59 | Copia completa entre navegadores y selectiva por institución en ready.spec.js. Falta comprobación física de descargas. |
| A09.02 | Verificar algoritmos y parámetros del respaldo. | I | 443 | revisión de Web Crypto, sin certificación |
| A09.03 | Verificar derivación de clave, sal e IV y variación entre copias. | V | — | recovery.js y protection.spec.js |
| A09.04 | Rechazar contraseña incorrecta sin restaurar datos. | V | — | storage.spec.js |
| A09.05 | Detectar alteración del contenido autenticado y rechazar sobres incompatibles. | V | — | protection.spec.js |
| A09.06 | Probar restauración. | R | 570 | Ver estado en destino |
| A09.07 | Evaluar copias incrementales y su reconstrucción completa. | P | 57 | Por realizar |
| A09.08 | Evaluar respaldo automático. | R | 57 | Ver estado en destino |
| A09.09 | Aplicar retención configurable. | R | 58 | Ver estado en destino |
| A09.10 | Comprobar pérdida del dispositivo. | R | 470 | Ver estado en destino |
| A09.11 | Comprobar corrupción y recuperación. | R | 74 | Ver estado en destino |
| A09.12 | Advertir antes de descargar JSON en claro y ofrecer cancelación. | V | — | protection.spec.js y manual.md |
| A09.13 | Evitar descartar copias necesarias al rotar o eliminar respaldos. | P | 58 | Por realizar |
| A09.14 | Documentar recuperación. | R | 588 | Ver estado en destino |

### 10. Infraestructura futura

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A10.01 | Evaluar la arquitectura antes de sincronizar en remoto. | R | 456 | Ver estado en destino |
| A10.02 | Revisar autenticación. | R | 440 | Ver estado en destino |
| A10.03 | Revisar autorización. | R | 447 | Ver estado en destino |
| A10.04 | Acreditar cifrado en tránsito entre cliente y servidor. | B | 452 | sin servicio remoto habilitado |
| A10.05 | Aislar usuarios e instituciones. | R | 471 | Ver estado en destino |
| A10.06 | Revisar seguridad de las API. | R | A06.20 | Ver estado en destino |
| A10.07 | Evaluar conflictos entre dispositivos. | R | 463 | Ver estado en destino |
| A10.08 | Evitar operaciones duplicadas. | R | 462 | Ver estado en destino |
| A10.09 | Prevenir pérdidas y sobrescrituras. | R | 466 | Ver estado en destino |
| A10.10 | Comparar proveedores. | R | 455 | Ver estado en destino |
| A10.11 | Determinar jurisdicción, ubicación y tratamiento de información. | B | 450 | sin proveedor ni institución responsable elegidos |
| A10.12 | Revisar condiciones, contratos y privacidad. | B | 450 | requiere proveedor e intervención institucional |
| A10.13 | Evaluar recuperación frente a fallos. | R | 470 | Ver estado en destino |
| A10.14 | Prohibir sincronización de datos reales antes de las auditorías. | R | 452 | Ver estado en destino |

### 11. Privacidad y revisión jurídica

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A11.01 | Identificar datos personales tratados. | R | A04.03 | Ver estado en destino |
| A11.02 | Asignar finalidad a cada categoría y campo. | I | 450 | falta validar usos por institución |
| A11.03 | Minimizar la recopilación. | R | A04.13 | Ver estado en destino |
| A11.04 | Revisar tratamiento de información de menores. | B | 449 | requiere evaluación especializada de cada contexto |
| A11.05 | Evitar datos sensibles innecesarios. | I | 450 | documentación inicial, revisar campos libres |
| A11.06 | Incorporar política de privacidad accesible desde la aplicación. | P | 450 | Por realizar |
| A11.07 | Estudiar procedimientos de acceso, rectificación y supresión. | P | 449 | Por realizar |
| A11.08 | Definir plazos de conservación institucionales. | B | 450 | requiere responsable y normativa específica |
| A11.09 | Evaluar eliminación de registros históricos y todas sus réplicas. | P | 450 | Por realizar |
| A11.10 | Revisar qué datos personales viajan en las exportaciones. | I | 450 | cobertura parcial |
| A11.11 | Evaluar riesgos institucionales. | P | 450 | Por realizar |
| A11.12 | Documentar responsabilidades de usuarios y administradores. | I | 450 | quedan asignaciones institucionales |
| A11.13 | Preparar expediente para revisión jurídica. | I | 449 | antecedentes técnicos y fuentes, sin dictamen |
| A11.14 | No declarar cumplimiento normativo definitivo sin revisión especializada. | G | — | Aplicación continua |

### 12. Auditoría y trazabilidad

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A12.01 | Registrar operaciones relevantes. | R | 69 | Ver estado en destino |
| A12.02 | Registrar correcciones académicas. | R | 176 | Ver estado en destino |
| A12.03 | Registrar bajas. | R | 70 | Ver estado en destino |
| A12.04 | Distinguir restauraciones en la auditoría. | I | 69 | faltan casos de recuperación histórica |
| A12.05 | Distinguir importaciones por origen. | I | 69 | registro parcial de operaciones |
| A12.06 | Auditar cambios de configuración sensibles. | P | 69 | Por realizar |
| A12.07 | Evaluar registro de accesos y salidas. | P | 444 | Por realizar |
| A12.08 | Conservar fecha y hora de operación. | R | 70 | Ver estado en destino |
| A12.09 | Atribuir la operación al usuario responsable. | I | 448 | solo simulador |
| A12.10 | Examinar integridad de los registros de auditoría. | P | 448 | Por realizar |
| A12.11 | Documentar los límites de la auditoría local. | R | 73 | Ver estado en destino |
| A12.12 | Evaluar registro independiente resistente a modificaciones. | R | 448 | Ver estado en destino |

### 13. Desarrollo en GitHub

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A13.01 | Añadir comprobaciones automáticas defensivas. | I | 544 | integridad local y permisos, falta análisis continuo de avisos |
| A13.02 | Revisar la configuración de GitHub Actions. | I | 507 | test.yml revisado, fijación de acciones pendiente |
| A13.03 | Verificar los permisos mínimos declarados en el flujo de pruebas vigente. | V | — | test.yml y scripts/components.mjs |
| A13.04 | Evitar publicar secretos. | R | 438 | Ver estado en destino |
| A13.05 | Evaluar protección administrativa de ramas. | R | 545 | Ver estado en destino |
| A13.06 | Establecer revisiones obligatorias según el repositorio. | B | 545 | requiere configuración del propietario |
| A13.07 | Hacer exigibles los controles antes de integrar. | R | 545 | Ver estado en destino |
| A13.08 | Implementar análisis de dependencias. | I | 436 | inventario e integridad disponibles, faltan avisos de seguridad actualizados |
| A13.09 | Generar un inventario reproducible de dependencias de aplicación y pruebas. | V | — | componentes.cdx.json y unit/components.test.mjs |
| A13.10 | Documentar versiones y licencias. | R | 593 | Ver estado en destino |
| A13.11 | Verificar los archivos incorporados manualmente contra la referencia aprobada. | V | — | scripts/components.mjs compara SheetJS y su licencia |
| A13.12 | Establecer mantenimiento y actualización de componentes. | I | 593 | método documentado, falta ciclo de revisión |
| A13.13 | Definir respuesta a incidentes. | I | 450 | procedimiento técnico inicial, falta validación institucional |

### 14. Entrega de seguridad

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A14.01 | Registrar problemas detectados. | I | 433 | revision-seguridad.md, alcance acotado |
| A14.02 | Clasificar gravedad. | R | A02.21 | Ver estado en destino |
| A14.03 | Identificar componentes afectados. | I | 433 | registro inicial |
| A14.04 | Documentar correcciones realizadas. | I | 433 | revisión en curso |
| A14.05 | Reunir evidencias de prueba. | I | 535 | ejecuciones por revisión |
| A14.06 | Volver a comprobar después de corregir. | I | 535 | faltan controles independientes |
| A14.07 | Registrar riesgos residuales. | I | 433 | primera revisión |
| A14.08 | Exponer límites técnicos. | I | 433 | alcance del ensayo |
| A14.09 | Enumerar hallazgos pendientes. | I | 433 | faltan otros módulos |
| A14.10 | Enumerar dependencias externas pendientes. | I | 436 | inventario inicial |
| A14.11 | Definir mantenimiento recomendado. | I | 433 | guía inicial |
| A14.12 | Precisar condiciones para admitir datos reales. | I | 452 | condiciones mínimas, sin aprobación institucional |
| A14.13 | No declarar seguridad absoluta ni ausencia de vulnerabilidades. | G | — | Aplicación continua |

<a id="parte-15"></a>

## II · Identidad visual

### 15. Identidad visual

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A15.01 | Identidad profesional propia, intuitiva y reconocible sin perder productividad docente. | P | 380 | Por realizar |
| A15.02 | Evitar que la interfaz general tenga aspecto de planilla administrativa. | P | 386 | Por realizar |
| A15.03 | Auditar visualmente todas las pantallas. | R | 379 | Ver estado en destino |
| A15.04 | Revisar el funcionamiento de las pantallas y conservar prestaciones. | R | 6 | Ver estado en destino |

### 16. Seis paletas

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A16.01 | Verde petróleo · principal #115E59, secundario #0D9488, fondo #F0F5F4, tarjetas #FFFFFF, texto #183B3A. | I | 381 | Paleta seleccionable en las dos modalidades. Falta matriz de contraste completa por pantalla y estado. |
| A16.02 | Azul ejecutivo · principal #172554, secundario #2563EB, fondo #F1F5F9, tarjetas #FFFFFF, texto #1E293B. | I | 381 | Paleta seleccionable en las dos modalidades. Falta matriz de contraste completa por pantalla y estado. |
| A16.03 | Minimalista nórdico · principal #334155, secundario #64748B, fondo #F5F5F4, tarjetas #FFFFFF, texto #292524. | I | 381 | Paleta seleccionable en las dos modalidades. Falta matriz de contraste completa por pantalla y estado. |
| A16.04 | Verde salvia · principal #3D5945, secundario #65866B, fondo #F1F4EE, tarjetas #FFFFFF, texto #263C2C. | I | 381 | Paleta seleccionable en las dos modalidades. Falta matriz de contraste completa por pantalla y estado. |
| A16.05 | Índigo moderno · principal #3730A3, secundario #6366F1, fondo #F5F3FF, tarjetas #FFFFFF, texto #25234D. | I | 381 | Paleta seleccionable en las dos modalidades. Falta matriz de contraste completa por pantalla y estado. |
| A16.06 | Grafito premium · principal #171C26, secundario #2DD4BF, fondo #10141C, tarjetas #222936, texto #F1F5F9. | I | 404 | Paleta seleccionable en las dos modalidades. Falta matriz de contraste completa por pantalla y estado. |
| A16.07 | Usar verde petróleo como identidad inicial. | V | 381 | Inicio petróleo, elección de las seis paletas y modo oscuro de grafito en ready.spec.js. |
| A16.08 | Aplicar distribución minimalista nórdica por defecto. | P | 380 | Por realizar |
| A16.09 | Usar grafito premium como opción oscura de referencia. | V | 404 | Inicio petróleo, elección de las seis paletas y modo oscuro de grafito en ready.spec.js. |
| A16.10 | Cambiar la paleta en cualquier momento. | V | 381 | Inicio petróleo, elección de las seis paletas y modo oscuro de grafito en ready.spec.js. |
| A16.11 | Adaptar todos los tonos al contraste exigido en cada tema. | P | 400 | Por realizar |

### 17. Fuentes de licencia abierta

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A17.01 | Evaluar licencia y uso de Inter. | V | 382 | Licencias OFL locales, inventario verificado y recursos en el paquete docente. Ver scripts/components.mjs y unit/components.test.mjs. |
| A17.02 | Evaluar licencia y uso de Manrope. | V | 382 | Licencias OFL locales, inventario verificado y recursos en el paquete docente. Ver scripts/components.mjs y unit/components.test.mjs. |
| A17.03 | Evaluar licencia y uso de Roboto. | P | 382 | Por realizar |
| A17.04 | Evaluar licencia y uso de DM Sans. | P | 382 | Por realizar |
| A17.05 | Evaluar licencia y uso de Nunito Sans. | P | 382 | Por realizar |
| A17.06 | Evaluar licencia y uso de Plus Jakarta Sans. | P | 382 | Por realizar |
| A17.07 | Evaluar licencia y uso de Space Grotesk. | P | 382 | Por realizar |
| A17.08 | Inter como propuesta inicial para texto general. | I | 382 | Fuentes locales y cambio de preferencia probado sin red. Falta medir sustitución tipográfica en equipos físicos. |
| A17.09 | Manrope como propuesta inicial para títulos. | I | 382 | Fuentes locales y cambio de preferencia probado sin red. Falta medir sustitución tipográfica en equipos físicos. |
| A17.10 | Habilitar selector de tipografía en configuración. | I | 382 | Fuentes locales y cambio de preferencia probado sin red. Falta medir sustitución tipográfica en equipos físicos. |
| A17.11 | Alojar localmente las fuentes elegidas con sus licencias. | V | 34 | Licencias OFL locales, inventario verificado y recursos en el paquete docente. Ver scripts/components.mjs y unit/components.test.mjs. |
| A17.12 | Optimizar pesos y tamaño, sin descargar familias no utilizadas. | P | 429 | Por realizar |
| A17.13 | Mantener la selección de fuentes sin red. | I | 32 | Fuentes locales y cambio de preferencia probado sin red. Falta medir sustitución tipográfica en equipos físicos. |

### 18. Jerarquía de texto

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A18.01 | Título principal de 26 a 28 px como referencia. | I | 382 | Valores relativos en appearance.css. Control de tamaño y pruebas de textos largos en layout.spec.js. Falta relevamiento de todos los componentes. |
| A18.02 | Títulos de sección de 20 a 22 px. | I | 382 | Valores relativos en appearance.css. Control de tamaño y pruebas de textos largos en layout.spec.js. Falta relevamiento de todos los componentes. |
| A18.03 | Subtítulos de 18 px. | I | 382 | Valores relativos en appearance.css. Control de tamaño y pruebas de textos largos en layout.spec.js. Falta relevamiento de todos los componentes. |
| A18.04 | Texto general de 15 a 16 px. | I | 382 | Valores relativos en appearance.css. Control de tamaño y pruebas de textos largos en layout.spec.js. Falta relevamiento de todos los componentes. |
| A18.05 | Texto de tablas académicas de 14 a 15 px. | I | 395 | Valores relativos en appearance.css. Control de tamaño y pruebas de textos largos en layout.spec.js. Falta relevamiento de todos los componentes. |
| A18.06 | Información secundaria de 12 a 13 px. | I | 382 | Valores relativos en appearance.css. Control de tamaño y pruebas de textos largos en layout.spec.js. Falta relevamiento de todos los componentes. |
| A18.07 | Botones de 15 a 16 px. | I | 383 | Valores relativos en appearance.css. Control de tamaño y pruebas de textos largos en layout.spec.js. Falta relevamiento de todos los componentes. |
| A18.08 | Permitir ajustar el tamaño general. | V | 399 | Se probaron las cuatro escalas del selector y el ajuste del tamaño raíz en ready.spec.js. |
| A18.09 | Adaptar tamaños a pantalla, resolución y accesibilidad. | I | 398 | layout.spec cubre anchos y ampliación, faltan combinaciones de preferencias |

### 19. Semántica de estados

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A19.01 | Aprobado, presente y completado · referencia #15803D. | P | 403 | Por realizar |
| A19.02 | Desaprobado, ausente y riesgo · referencia #B91C1C. | P | 403 | Por realizar |
| A19.03 | Tardanza, advertencia y pendiente · referencia #D97706. | P | 403 | Por realizar |
| A19.04 | Información y justificación · referencia #2563EB. | P | 403 | Por realizar |
| A19.05 | Sin registros e inactivo · referencia #64748B. | P | 403 | Por realizar |
| A19.06 | Ajustar tonos funcionales a contraste por tema. | R | A16.11 | Ver estado en destino |
| A19.07 | Acompañar el color con texto, símbolo o icono. | R | 403 | Ver estado en destino |

### 20. Sistema de diseño

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A20.01 | Centralizar las variables de color. | I | 380 | app.css contiene variables y valores heredados |
| A20.02 | Centralizar tipografías. | P | 380 | Por realizar |
| A20.03 | Centralizar espaciados. | P | 380 | Por realizar |
| A20.04 | Centralizar bordes y radios. | P | 380 | Por realizar |
| A20.05 | Centralizar sombras. | P | 380 | Por realizar |
| A20.06 | Centralizar escalas de tamaños. | P | 380 | Por realizar |
| A20.07 | Unificar iconos con Lucide o alternativa abierta equivalente con licencia comprobada. | P | 383 | Por realizar |
| A20.08 | Botones reutilizables. | I | 383 | btn y estilos comunes, quedan rutas heredadas |
| A20.09 | Tarjetas reutilizables. | I | 380 | estilos comunes, falta catálogo |
| A20.10 | Tablas reutilizables. | I | 395 | grillas y tablas de informes distintas |
| A20.11 | Formularios reutilizables. | I | 389 | componentes parciales en interface.js |
| A20.12 | Ventanas reutilizables. | I | 380 | hay modal común, faltan variantes |
| A20.13 | Menús reutilizables. | I | 384 | navegación base en index.html |
| A20.14 | Notificaciones reutilizables. | I | 392 | avisos locales con estilos pendientes de unificar |
| A20.15 | Biblioteca común de estados visuales. | P | 380 | Por realizar |
| A20.16 | Reglas de animación reutilizables. | P | 380 | Por realizar |
| A20.17 | Aplicar el sistema en cada módulo, sin decoración superflua ni saturación. | G | — | Aplicación continua |

<a id="parte-21"></a>

## III · Dos modalidades de interfaz

### 21. Arquitectura de dos modalidades

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A21.01 | Modalidad A de escritorio modular personalizable. | I | 386 | Una sola interfaz con dos modos en workspace.js. Falta recorrido exhaustivo por dispositivo, estado y módulo. |
| A21.02 | Modalidad B de interfaz contextual inteligente. | I | 386 | Una sola interfaz con dos modos en workspace.js. Falta recorrido exhaustivo por dispositivo, estado y módulo. |
| A21.03 | Compartir exactamente los mismos datos. | V | 17 | Mismos registros y código, doce combinaciones y ambos inicios sin servidor en ready.spec.js. |
| A21.04 | Mantener paridad de funciones. | I | 6 | Una sola interfaz con dos modos en workspace.js. Falta recorrido exhaustivo por dispositivo, estado y módulo. |
| A21.05 | Usar una sola aplicación y arquitectura para ambos modos. | V | 15 | Mismos registros y código, doce combinaciones y ambos inicios sin servidor en ready.spec.js. |
| A21.06 | Reutilizar componentes comunes. | I | 19 | Una sola interfaz con dos modos en workspace.js. Falta recorrido exhaustivo por dispositivo, estado y módulo. |
| A21.07 | Permitir el cambio de modo sin perder el trabajo. | I | 386 | Una sola interfaz con dos modos en workspace.js. Falta recorrido exhaustivo por dispositivo, estado y módulo. |
| A21.08 | Persistir las preferencias específicas de cada modalidad. | I | 386 | Una sola interfaz con dos modos en workspace.js. Falta recorrido exhaustivo por dispositivo, estado y módulo. |
| A21.09 | Habilitar ambas modalidades sin red. | V | 32 | Mismos registros y código, doce combinaciones y ambos inicios sin servidor en ready.spec.js. |
| A21.10 | Adaptar ambas a PC, tablet y celular. | I | 398 | Una sola interfaz con dos modos en workspace.js. Falta recorrido exhaustivo por dispositivo, estado y módulo. |
| A21.11 | Mantener los controles de seguridad en ambos modos. | I | 433 | Una sola interfaz con dos modos en workspace.js. Falta recorrido exhaustivo por dispositivo, estado y módulo. |
| A21.12 | Mantener los controles de accesibilidad en ambos modos. | I | 399 | Una sola interfaz con dos modos en workspace.js. Falta recorrido exhaustivo por dispositivo, estado y módulo. |
| A21.13 | Ofrecer las seis paletas en ambas modalidades. | V | 381 | Mismos registros y código, doce combinaciones y ambos inicios sin servidor en ready.spec.js. |
| A21.14 | Limitar las modalidades principales a estas dos. No crear dos aplicaciones. | G | — | Aplicación continua |

### 22. Escritorio modular personalizable

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A22.01 | Configurar el escritorio inicial. | I | 386 | Configuración y organización en workspace.js. Pendiente validar cada control con arrastre, teclado y tacto reales. |
| A22.02 | Mover tarjetas. | V | 386 | Orden persistido, ancho de tarjeta, plegar y desplegar, restauración del escritorio por botones en ready.spec.js. |
| A22.03 | Redimensionar tarjetas. | V | 386 | Orden persistido, ancho de tarjeta, plegar y desplegar, restauración del escritorio por botones en ready.spec.js. |
| A22.04 | Expandir módulos. | V | 413 | Orden persistido, ancho de tarjeta, plegar y desplegar, restauración del escritorio por botones en ready.spec.js. |
| A22.05 | Contraer módulos. | V | 413 | Orden persistido, ancho de tarjeta, plegar y desplegar, restauración del escritorio por botones en ready.spec.js. |
| A22.06 | Definir orden y disposición propios. | V | 386 | Orden persistido, ancho de tarjeta, plegar y desplegar, restauración del escritorio por botones en ready.spec.js. |
| A22.07 | Configurar accesos rápidos. | I | 387 | Configuración y organización en workspace.js. Pendiente validar cada control con arrastre, teclado y tacto reales. |
| A22.08 | Mostrar y ocultar módulos. | I | 386 | Configuración y organización en workspace.js. Pendiente validar cada control con arrastre, teclado y tacto reales. |
| A22.09 | Elegir indicadores visibles. | I | 326 | Configuración y organización en workspace.js. Pendiente validar cada control con arrastre, teclado y tacto reales. |
| A22.10 | Guardar distribución independiente por institución. | I | 77 | Configuración y organización en workspace.js. Pendiente validar cada control con arrastre, teclado y tacto reales. |
| A22.11 | Guardar automáticamente la distribución. | V | 386 | Orden persistido, ancho de tarjeta, plegar y desplegar, restauración del escritorio por botones en ready.spec.js. |
| A22.12 | Restaurar el diseño inicial. | V | 386 | Orden persistido, ancho de tarjeta, plegar y desplegar, restauración del escritorio por botones en ready.spec.js. |
| A22.13 | Alternativa por teclado y controles simples al arrastre. | I | 401 | Configuración y organización en workspace.js. Pendiente validar cada control con arrastre, teclado y tacto reales. |
| A22.14 | Adaptar la disposición al ancho y resolución. | I | 398 | Configuración y organización en workspace.js. Pendiente validar cada control con arrastre, teclado y tacto reales. |
| A22.15 | Evitar tarjetas superpuestas y disposiciones sin salida. | I | 398 | Configuración y organización en workspace.js. Pendiente validar cada control con arrastre, teclado y tacto reales. |

### 23. Catálogo de tarjetas del escritorio

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A23.01 | Próximas clases. | I | 336 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.02 | Horario docente. | I | 220 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.03 | Asistencia. | I | 128 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.04 | Calificaciones. | I | 151 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.05 | Libro de temas. | I | 191 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.06 | Planificación. | I | 206 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.07 | Calendario. | I | 242 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.08 | Agenda. | I | 241 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.09 | Tareas pendientes. | I | 261 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.10 | Alertas académicas. | I | 344 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.11 | Estudiantes. | I | 95 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.12 | Materias. | I | 81 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.13 | Instituciones. | I | 77 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.14 | Condiciones académicas. | I | 184 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.15 | Documentos. | I | 273 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.16 | Evaluaciones. | I | 158 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.17 | Estadísticas. | I | 338 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.18 | Indicadores de rendimiento. | I | 329 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.19 | Accesos frecuentes. | I | 387 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.20 | Estado de respaldos. | I | 57 | Catálogo en workspace.js. Falta cotejar cada indicador con su pantalla de origen y varios ciclos. |
| A23.21 | Evaluar la utilidad y los datos mínimos de cada tarjeta antes de incorporarla. | P | 408 | Por realizar |
| A23.22 | No exhibir información personal innecesaria en el inicio. | P | 450 | Por realizar |

### 24. Reglas de contexto local

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A24.01 | Considerar la fecha local. | I | 336 | Reglas locales en workspace.js. Falta validar recomendaciones en jornadas completas con excepciones. |
| A24.02 | Considerar la hora local. | I | 336 | Reglas locales en workspace.js. Falta validar recomendaciones en jornadas completas con excepciones. |
| A24.03 | Considerar el horario docente efectivo. | I | 220 | Reglas locales en workspace.js. Falta validar recomendaciones en jornadas completas con excepciones. |
| A24.04 | Considerar la institución seleccionada. | I | 77 | Reglas locales en workspace.js. Falta validar recomendaciones en jornadas completas con excepciones. |
| A24.05 | Considerar la materia y la comisión. | I | 81 | Reglas locales en workspace.js. Falta validar recomendaciones en jornadas completas con excepciones. |
| A24.06 | Incorporar calendario y suspensiones. | I | 241 | Reglas locales en workspace.js. Falta validar recomendaciones en jornadas completas con excepciones. |
| A24.07 | Considerar actividades pendientes. | I | 261 | Reglas locales en workspace.js. Falta validar recomendaciones en jornadas completas con excepciones. |
| A24.08 | Considerar fechas de evaluaciones. | I | 158 | Reglas locales en workspace.js. Falta validar recomendaciones en jornadas completas con excepciones. |
| A24.09 | Considerar planificación. | I | 206 | Reglas locales en workspace.js. Falta validar recomendaciones en jornadas completas con excepciones. |
| A24.10 | Consultar asistencia ya registrada. | I | 143 | Reglas locales en workspace.js. Falta validar recomendaciones en jornadas completas con excepciones. |
| A24.11 | Consultar el libro de temas. | I | 203 | Reglas locales en workspace.js. Falta validar recomendaciones en jornadas completas con excepciones. |
| A24.12 | Consultar calificaciones pendientes. | I | 117 | Reglas locales en workspace.js. Falta validar recomendaciones en jornadas completas con excepciones. |
| A24.13 | Considerar frecuencia de uso con preferencias locales. | I | 387 | Reglas locales en workspace.js. Falta validar recomendaciones en jornadas completas con excepciones. |
| A24.14 | Resolver sugerencias con reglas locales sin depender de inteligencia artificial externa. | G | — | Aplicación continua |

### 25. Sugerencias según la jornada

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A25.01 | Antes de clase, consultar planificación. | I | 206 | Sugerencias de workspace.js sujetas a confirmación. Falta matriz de horarios, tareas y excepciones reales. |
| A25.02 | Al comenzar una clase efectiva, tomar asistencia. | I | 128 | Sugerencias de workspace.js sujetas a confirmación. Falta matriz de horarios, tareas y excepciones reales. |
| A25.03 | Con la asistencia ya registrada, completar el libro de temas. | I | 203 | Sugerencias de workspace.js sujetas a confirmación. Falta matriz de horarios, tareas y excepciones reales. |
| A25.04 | Ante una evaluación próxima, revisarla o prepararla. | I | 250 | Sugerencias de workspace.js sujetas a confirmación. Falta matriz de horarios, tareas y excepciones reales. |
| A25.05 | Con una evaluación realizada, cargar las calificaciones pendientes. | I | 151 | Sugerencias de workspace.js sujetas a confirmación. Falta matriz de horarios, tareas y excepciones reales. |
| A25.06 | Con actividades pendientes, revisar tareas. | I | 261 | Sugerencias de workspace.js sujetas a confirmación. Falta matriz de horarios, tareas y excepciones reales. |
| A25.07 | Al cerrar la jornada, revisar registros incompletos. | I | 352 | Sugerencias de workspace.js sujetas a confirmación. Falta matriz de horarios, tareas y excepciones reales. |
| A25.08 | Al cerrar el cuatrimestre, revisar condiciones académicas. | I | 184 | Sugerencias de workspace.js sujetas a confirmación. Falta matriz de horarios, tareas y excepciones reales. |
| A25.09 | Ante un respaldo pendiente, proponer una copia. | I | 59 | Sugerencias de workspace.js sujetas a confirmación. Falta matriz de horarios, tareas y excepciones reales. |
| A25.10 | Comprobar registros reales, excepciones y calendario antes de sugerir acciones por horario. | I | 336 | Sugerencias de workspace.js sujetas a confirmación. Falta matriz de horarios, tareas y excepciones reales. |

### 26. Hábitos y personalización local

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A26.01 | Evaluar utilidad y privacidad del aprendizaje local de hábitos. | I | 387 | Contadores opcionales por perfil, ayuda y descarte en workspace.js. Falta medir utilidad con uso continuado. |
| A26.02 | Identificar funciones frecuentes. | I | 387 | Contadores opcionales por perfil, ayuda y descarte en workspace.js. Falta medir utilidad con uso continuado. |
| A26.03 | Identificar accesos habituales. | I | 387 | Contadores opcionales por perfil, ayuda y descarte en workspace.js. Falta medir utilidad con uso continuado. |
| A26.04 | Dar prioridad a acciones recurrentes. | I | 387 | Contadores opcionales por perfil, ayuda y descarte en workspace.js. Falta medir utilidad con uso continuado. |
| A26.05 | Adaptar sugerencias según los hábitos habilitados. | I | 387 | Contadores opcionales por perfil, ayuda y descarte en workspace.js. Falta medir utilidad con uso continuado. |
| A26.06 | Permitir desactivar el aprendizaje. | I | 450 | Contadores opcionales por perfil, ayuda y descarte en workspace.js. Falta medir utilidad con uso continuado. |
| A26.07 | Permitir borrar el historial de uso. | I | 450 | Contadores opcionales por perfil, ayuda y descarte en workspace.js. Falta medir utilidad con uso continuado. |
| A26.08 | Restaurar preferencias contextuales. | I | 386 | Contadores opcionales por perfil, ayuda y descarte en workspace.js. Falta medir utilidad con uso continuado. |
| A26.09 | Explicar por qué se recomienda cada acción. | I | 416 | Contadores opcionales por perfil, ayuda y descarte en workspace.js. Falta medir utilidad con uso continuado. |
| A26.10 | Permitir ignorar una sugerencia. | I | 408 | Contadores opcionales por perfil, ayuda y descarte en workspace.js. Falta medir utilidad con uso continuado. |
| A26.11 | Permitir descartar una recomendación incorrecta. | I | 408 | Contadores opcionales por perfil, ayuda y descarte en workspace.js. Falta medir utilidad con uso continuado. |
| A26.12 | Mantener los hábitos en el dispositivo y evitar recopilación externa. | G | — | Aplicación continua |
| A26.13 | Ninguna sugerencia modificará datos académicos automáticamente. | G | — | Aplicación continua |
| A26.14 | Conservar el acceso manual a todas las funciones. | G | — | Aplicación continua |
| A26.15 | Proponer modalidad contextual por defecto y permitir pasar al escritorio. | V | 419 | Inicio contextual predeterminado y cambio de modo comprobados en ready.spec.js. |

<a id="parte-27"></a>

## IV · Movimiento y microinteracciones

### 27. Sistema de movimiento funcional

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A27.01 | Centralizar duraciones. | P | 380 | Por realizar |
| A27.02 | Centralizar curvas de aceleración. | P | 380 | Por realizar |
| A27.03 | Centralizar intensidad. | P | 380 | Por realizar |
| A27.04 | Centralizar desplazamientos. | P | 380 | Por realizar |
| A27.05 | Centralizar escalas. | P | 380 | Por realizar |
| A27.06 | Centralizar transiciones. | P | 380 | Por realizar |
| A27.07 | Centralizar estados de interacción. | P | 380 | Por realizar |
| A27.08 | Usar movimiento funcional y eficiente. | G | — | Aplicación continua |

### 28. Movimiento por componente

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A28.01 | Botones con elevación y respuesta al pulsar · 150 ms. | P | 383 | Por realizar |
| A28.02 | Menú lateral que se expande y contrae · 250 ms. | P | 384 | Por realizar |
| A28.03 | Cambio de pantalla con aparición suave · 200 ms. | P | 386 | Por realizar |
| A28.04 | Ventanas con aparición y desplazamiento · 200 ms. | P | 380 | Por realizar |
| A28.05 | Menús desplegables con apertura progresiva · 180 ms. | P | 380 | Por realizar |
| A28.06 | Interruptores deslizables · 200 ms. | P | 380 | Por realizar |
| A28.07 | Tarjetas con elevación o expansión · 150 ms. | P | 380 | Por realizar |
| A28.08 | Confirmación visual · 200 ms. | P | 393 | Por realizar |
| A28.09 | Aparición progresiva de gráficos · 350 ms. | P | 338 | Por realizar |
| A28.10 | Notificaciones con entrada y salida · 250 ms. | P | 392 | Por realizar |
| A28.11 | Avance visual de barras de progreso · 300 ms. | P | 217 | Por realizar |
| A28.12 | Ajustar los tiempos orientativos según pruebas y preferencias de accesibilidad. | G | — | Aplicación continua |

### 29. Microinteracciones

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A29.01 | Respuesta de los botones al pulsar. | R | A28.01 | Ver estado en destino |
| A29.02 | Transformación de tarjetas en paneles. | P | 380 | Por realizar |
| A29.03 | Expansión desde la posición original. | P | 413 | Por realizar |
| A29.04 | Paneles laterales contextuales. | P | 386 | Por realizar |
| A29.05 | Indicadores dinámicos. | P | 326 | Por realizar |
| A29.06 | Mostrar respuesta visual tras guardar. | P | 393 | Por realizar |
| A29.07 | Mostrar procesamiento en curso. | P | 392 | Por realizar |
| A29.08 | Transiciones entre acciones relacionadas. | P | 380 | Por realizar |
| A29.09 | Reorganizar mediante arrastre. | R | A22.02 | Ver estado en destino |
| A29.10 | Mostrar la posición de destino al arrastrar. | P | 386 | Por realizar |
| A29.11 | Evaluar gestos táctiles. | P | 385 | Por realizar |
| A29.12 | Evaluar vibración opcional en dispositivos compatibles. | P | 385 | Por realizar |
| A29.13 | Respuesta visual accesible ante errores. | P | 392 | Por realizar |
| A29.14 | Transiciones entre paletas. | P | 381 | Por realizar |
| A29.15 | Transiciones entre modalidades. | P | 386 | Por realizar |
| A29.16 | No desplazar controles inesperadamente ni provocar errores de interacción. | G | — | Aplicación continua |
| A29.17 | Confirmar el guardado solo al terminar con éxito la operación. | G | — | Aplicación continua |

### 30. Preferencias de movimiento

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A30.01 | Opción rápida con efectos mínimos. | I | 380 | Cuatro niveles en appearance.css. Falta auditoría de movimiento por componente. |
| A30.02 | Opción equilibrada con efectos discretos. | I | 380 | Cuatro niveles en appearance.css. Falta auditoría de movimiento por componente. |
| A30.03 | Opción fluida con transiciones más expresivas. | I | 380 | Cuatro niveles en appearance.css. Falta auditoría de movimiento por componente. |
| A30.04 | Opción desactivada sin movimiento no esencial. | I | 380 | Cuatro niveles en appearance.css. Falta auditoría de movimiento por componente. |
| A30.05 | Equilibrada como opción inicial. | I | 419 | Cuatro niveles en appearance.css. Falta auditoría de movimiento por componente. |
| A30.06 | Respetar reducción de movimiento del sistema. | I | 399 | app.css contiene una regla, faltan los cuatro ajustes |
| A30.07 | Las operaciones no esperan a que termine una animación. | G | — | Aplicación continua |
| A30.08 | Priorizar CSS y mecanismos nativos, sin bibliotecas pesadas innecesarias. | G | — | Aplicación continua |

<a id="parte-31"></a>

## V · Usabilidad

### 31. Navegación

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A31.01 | Simplificar los menús. | I | 384 | menú base, falta revisión de ambos modos |
| A31.02 | Reducir pasos innecesarios. | R | 388 | Ver estado en destino |
| A31.03 | Mantener posición consistente de acciones. | R | 390 | Ver estado en destino |
| A31.04 | Incorporar navegación contextual. | I | 386 | Buscador con Ctrl + K, selección y salida probados en ready.spec.js. Faltan acciones menos frecuentes. |
| A31.05 | Incorporar buscador global en modo local. | I | 101 | Buscador con Ctrl + K, selección y salida probados en ready.spec.js. Faltan acciones menos frecuentes. |
| A31.06 | Accesos frecuentes. | R | 387 | Ver estado en destino |
| A31.07 | Evaluar un conjunto de atajos de teclado. | I | 401 | Buscador con Ctrl + K, selección y salida probados en ready.spec.js. Faltan acciones menos frecuentes. |
| A31.08 | Rutas claras de regreso. | I | 390 | revisión incompleta de formularios |
| A31.09 | Recordar preferencias de navegación. | P | 386 | Por realizar |
| A31.10 | Revisar y corregir pantallas sin salida evidente. | P | 390 | Por realizar |
| A31.11 | Garantizar acceso manual a todas las herramientas. | G | A26.14 | Aplicación continua |

### 32. Formularios

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A32.01 | Reducir campos innecesarios. | R | 389 | Ver estado en destino |
| A32.02 | Agrupar información relacionada. | R | 409 | Ver estado en destino |
| A32.03 | Mostrar opciones avanzadas cuando se necesiten. | R | 413 | Ver estado en destino |
| A32.04 | Incorporar validaciones inmediatas. | I | 434 | validaciones actuales parciales |
| A32.05 | Explicar errores de forma comprensible. | R | 392 | Ver estado en destino |
| A32.06 | Proteger frente a pérdida accidental de cambios. | I | 556 | faltan todos los formularios |
| A32.07 | Conservar borradores donde corresponda. | I | 556 | Borrador de asistencia cifrado y sin red en ready.spec.js. No se generalizó a todos los formularios. |
| A32.08 | Guardar y continuar. | R | 152 | Ver estado en destino |
| A32.09 | Guardar y volver. | R | 153 | Ver estado en destino |
| A32.10 | Confirmar operaciones irreversibles. | R | 393 | Ver estado en destino |
| A32.11 | Deshacer cuando sea seguro. | R | 71 | Ver estado en destino |

### 33. Tablas y grillas

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A33.01 | Mejorar la legibilidad de las grillas. | R | 395 | Ver estado en destino |
| A33.02 | Mantener encabezados fijos. | R | 396 | Ver estado en destino |
| A33.03 | Fijar columnas cuando aporte contexto. | I | 397 | primera columna de grillas editables |
| A33.04 | Facilitar edición de calificaciones y asistencia. | R | 154 | Ver estado en destino |
| A33.05 | Navegar la grilla con teclado. | R | 156 | Ver estado en destino |
| A33.06 | Permitir búsqueda en las tablas aplicables. | I | 101 | existe en el padrón, ampliar al resto |
| A33.07 | Permitir filtrado de tablas. | I | 103 | cobertura parcial por módulo |
| A33.08 | Permitir ordenamiento. | I | 102 | orden del padrón implementado |
| A33.09 | Mantener controles consistentes. | R | 390 | Ver estado en destino |
| A33.10 | Evitar columnas comprimidas. | I | 395 | layout.spec y tablero, faltan otras vistas |
| A33.11 | Evitar palabras partidas en cualquier tabla. | I | 398 | layout.spec y comprobaciones de tablero |
| A33.12 | Usar fichas individuales en pantallas pequeñas. | I | 398 | tarjetas móviles del tablero |
| A33.13 | Mantener las acciones principales visibles. | I | 397 | faltan estados de formularios y pantallas pequeñas |

### 34. Alcance del buscador global

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A34.01 | Localizar estudiantes. | V | 101 | Búsqueda de alumno con el servidor detenido y acceso por teclado en ready.spec.js. |
| A34.02 | Localizar materias. | I | 81 | Buscador de workspace.js. Revisión pendiente por tipo de registro y permisos. |
| A34.03 | Localizar instituciones. | I | 77 | Buscador de workspace.js. Revisión pendiente por tipo de registro y permisos. |
| A34.04 | Localizar documentos. | I | 287 | Buscador de workspace.js. Revisión pendiente por tipo de registro y permisos. |
| A34.05 | Localizar actividades. | I | 241 | Buscador de workspace.js. Revisión pendiente por tipo de registro y permisos. |
| A34.06 | Localizar evaluaciones. | I | 158 | Buscador de workspace.js. Revisión pendiente por tipo de registro y permisos. |
| A34.07 | Localizar funciones. | I | 387 | Buscador de workspace.js. Revisión pendiente por tipo de registro y permisos. |
| A34.08 | Buscar registros académicos permitidos. | I | 471 | Buscador de workspace.js. Revisión pendiente por tipo de registro y permisos. |
| A34.09 | Evaluar búsqueda de acciones como «Tomar asistencia de Minería». | I | 387 | Buscador de workspace.js. Revisión pendiente por tipo de registro y permisos. |
| A34.10 | Consultar el índice sin red. | V | 32 | Búsqueda de alumno con el servidor detenido y acceso por teclado en ready.spec.js. |
| A34.11 | Restringir resultados, sugerencias y acciones según los permisos vigentes. | P | 471 | Por realizar |

### 35. Ayuda y orientación

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A35.01 | Ayudas según la pantalla y acción. | I | 394 | ayudas puntuales existentes |
| A35.02 | Explicaciones breves junto al control. | I | 416 | faltan pantallas heredadas |
| A35.03 | Estados vacíos informativos. | R | 394 | Ver estado en destino |
| A35.04 | Mensajes de error claros. | R | 392 | Ver estado en destino |
| A35.05 | Orientación inicial opcional. | I | 386 | la guía actual es exclusiva de ensayo |
| A35.06 | Mantener los tutoriales opcionales. | G | — | Aplicación continua |
| A35.07 | Facilitar el uso con distintos niveles de competencia digital. | P | 408 | Por realizar |

### 36. Metas de uso con personas reales

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A36.01 | Llegar a asistencia desde inicio en dos clics o menos. | P | 388 | Por realizar |
| A36.02 | Llegar a calificaciones desde inicio en dos clics o menos. | P | 388 | Por realizar |
| A36.03 | Encontrar a un estudiante en menos de diez segundos. | P | 101 | Por realizar |
| A36.04 | Registrar una clase sencilla en menos de treinta segundos. | P | 191 | Por realizar |
| A36.05 | Consultar el horario en un clic. | P | 220 | Por realizar |
| A36.06 | Consultar alertas en un clic. | P | 344 | Por realizar |
| A36.07 | Completar las tareas básicas sin manual. | P | 408 | Por realizar |
| A36.08 | Verificar las metas con personas y documentar dispositivo, sesión, tiempos y errores. | G | — | Aplicación continua |

<a id="parte-37"></a>

## VI · Dispositivos

### 37. Computadora

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A37.01 | Menú lateral desplegable. | P | 384 | Por realizar |
| A37.02 | Grillas amplias. | I | 395 | grillas existentes, falta contraste entre modalidades |
| A37.03 | Aprovechar el espacio horizontal. | P | 398 | Por realizar |
| A37.04 | Usar atajos de teclado. | R | A31.07 | Ver estado en destino |
| A37.05 | Ofrecer paneles simultáneos cuando sean útiles. | P | 386 | Por realizar |
| A37.06 | Incorporar ventanas contextuales. | P | 386 | Por realizar |
| A37.07 | Escritorio modular completo en PC. | R | A21.01 | Ver estado en destino |

### 38. Tablet

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A38.01 | Distribución adaptativa para tablet. | I | 398 | faltan dispositivos físicos |
| A38.02 | Controles táctiles de tablet. | I | 399 | pruebas parciales de tamaño |
| A38.03 | Ajustar los menús a tablet. | P | 398 | Por realizar |
| A38.04 | Comprobar tablet en vertical y horizontal. | P | 398 | Por realizar |
| A38.05 | Redimensionar tarjetas para tablet. | P | 398 | Por realizar |
| A38.06 | Simplificar la navegación táctil en tablet. | P | 385 | Por realizar |

### 39. Celular

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A39.01 | Navegación inferior para funciones habituales. | I | 385 | Navegación inferior y dos inicios en simulación móvil. Falta la revisión física de esta edición. |
| A39.02 | Tarjetas y fichas para celular. | R | A33.12 | Ver estado en destino |
| A39.03 | Controles táctiles adecuados. | I | 385 | pendiente ensayo por equipo |
| A39.04 | Formularios móviles simplificados. | I | 389 | cobertura parcial |
| A39.05 | Adaptación al giro vertical y horizontal. | I | 398 | grilla comprobada en navegador |
| A39.06 | Evitar desbordamiento horizontal innecesario. | I | 397 | tablero y grilla comprobados, faltan vistas |
| A39.07 | Evitar texto cortado. | R | A33.11 | Ver estado en destino |
| A39.08 | Evitar botones inaccesibles. | I | 385 | pruebas parciales de foco |
| A39.09 | Adaptar el escritorio modular al teléfono. | I | 398 | Navegación inferior y dos inicios en simulación móvil. Falta la revisión física de esta edición. |
| A39.10 | Adaptar la interfaz contextual al teléfono. | I | 398 | Navegación inferior y dos inicios en simulación móvil. Falta la revisión física de esta edición. |
| A39.11 | Revalidar el tablero académico vertical, sus fichas, columnas y Detalle. | F | 398 | pruebas automatizadas y antecedente Android, falta constancia del dispositivo y versión |
| A39.12 | Comprobar asistencia en teléfono. | F | 398 | uso general satisfactorio en celular, falta validar el acceso nuevo a la última lista |
| A39.13 | Comprobar calificaciones en teléfono. | F | 398 | foco y borrador probados al cambiar tamaño |
| A39.14 | Comprobar ficha en teléfono. | F | 398 | capturas con datos ficticios |
| A39.15 | Comprobar libro de temas en teléfono. | F | 398 | pruebas en navegador |
| A39.16 | Comprobar horario en teléfono. | F | 398 | pruebas en navegador |
| A39.17 | Comprobar agenda en teléfono. | F | 398 | pruebas en navegador |
| A39.18 | No cerrar la incidencia de legibilidad del tablero móvil sin verificarla en el equipo afectado. | G | A39.11 | Aplicación continua |

<a id="parte-40"></a>

## VII · Personalización

### 40. Configuración de apariencia

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A40.01 | Unificar las preferencias de apariencia en una sección accesible. | I | 380 | Panel central en appearance.js. Falta cobertura de accesibilidad, opciones combinadas y equipos físicos. |
| A40.02 | Seleccionar una de las dos modalidades. | R | A21.07 | Ver estado en destino |
| A40.03 | Seleccionar cualquiera de las seis paletas. | R | A16.10 | Ver estado en destino |
| A40.04 | Activar modo claro. | V | 404 | Cambio de iluminación incluyendo la automática, densidad, movimiento y restablecimiento en ready.spec.js. |
| A40.05 | Activar modo oscuro. | V | 404 | Cambio de iluminación incluyendo la automática, densidad, movimiento y restablecimiento en ready.spec.js. |
| A40.06 | Activar modo automático según el sistema. | V | 404 | Cambio de iluminación incluyendo la automática, densidad, movimiento y restablecimiento en ready.spec.js. |
| A40.07 | Seleccionar tipografía. | R | A17.10 | Ver estado en destino |
| A40.08 | Ajustar tamaño del texto. | R | A18.08 | Ver estado en destino |
| A40.09 | Densidad compacta. | V | 380 | Cambio de iluminación incluyendo la automática, densidad, movimiento y restablecimiento en ready.spec.js. |
| A40.10 | Densidad normal. | V | 380 | Cambio de iluminación incluyendo la automática, densidad, movimiento y restablecimiento en ready.spec.js. |
| A40.11 | Densidad amplia. | V | 380 | Cambio de iluminación incluyendo la automática, densidad, movimiento y restablecimiento en ready.spec.js. |
| A40.12 | Selector de los cuatro niveles de movimiento. | V | 380 | Cambio de iluminación incluyendo la automática, densidad, movimiento y restablecimiento en ready.spec.js. |
| A40.13 | Configurar accesos rápidos. | R | A22.07 | Ver estado en destino |
| A40.14 | Configurar escritorio modular. | R | A22.01 | Ver estado en destino |
| A40.15 | Configurar sugerencias contextuales. | I | 386 | Panel central en appearance.js. Falta cobertura de accesibilidad, opciones combinadas y equipos físicos. |
| A40.16 | Configurar vibración opcional. | R | A29.12 | Ver estado en destino |
| A40.17 | Contraer y ampliar menús. | I | 384 | Panel central en appearance.js. Falta cobertura de accesibilidad, opciones combinadas y equipos físicos. |
| A40.18 | Previsualizar cambios de apariencia. | I | 380 | Panel central en appearance.js. Falta cobertura de accesibilidad, opciones combinadas y equipos físicos. |
| A40.19 | Restaurar la configuración inicial. | V | 380 | Cambio de iluminación incluyendo la automática, densidad, movimiento y restablecimiento en ready.spec.js. |

### 41. Persistencia de preferencias

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A41.01 | Guardado automático de preferencias. | V | 17 | Se probó el guardado de preferencias, transferencia de diseño sin padrón y comparación de registros en ready.spec.js. |
| A41.02 | Mantener preferencias al cerrar y volver a abrir. | I | 17 | Recarga conservada. Falta el cierre completo del proceso en equipos físicos. |
| A41.03 | Preservarlas al actualizar. | P | 41 | Por realizar |
| A41.04 | Mantener configuraciones por institución cuando corresponda. | R | A22.10 | Ver estado en destino |
| A41.05 | Estudiar exportación e importación de preferencias. | V | 62 | Se probó el guardado de preferencias, transferencia de diseño sin padrón y comparación de registros en ready.spec.js. |
| A41.06 | Probar que cambiar la apariencia no modifica datos académicos. | V | 50 | Se probó el guardado de preferencias, transferencia de diseño sin padrón y comparación de registros en ready.spec.js. |

<a id="parte-42"></a>

## VIII · Accesibilidad

### 42. Accesibilidad transversal

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A42.01 | Usar WCAG 2.2 AA como referencia y registrar resultados por criterio. | P | 399 | Por realizar |
| A42.02 | Verificar contraste. | R | 400 | Ver estado en destino |
| A42.03 | Verificar legibilidad. | R | 400 | Ver estado en destino |
| A42.04 | Comprobar navegación por teclado. | R | 401 | Ver estado en destino |
| A42.05 | Probar lectores de pantalla. | F | 399 | falta revisión humana por sistema |
| A42.06 | Comprobar foco visible. | R | 402 | Ver estado en destino |
| A42.07 | Verificar ampliación de texto. | I | 399 | layout.spec, falta comprobación física y de variantes |
| A42.08 | Comprobar tamaño y separación de controles táctiles. | I | 399 | pruebas de navegador parciales |
| A42.09 | Revisar formularios accesibles. | I | 399 | faltan estados condicionales y errores dinámicos |
| A42.10 | Etiquetas descriptivas y nombres accesibles. | I | 399 | quality.spec cubre parte del flujo |
| A42.11 | Movimiento reducido. | R | A30.06 | Ver estado en destino |
| A42.12 | Estados visuales comprensibles sin depender del color. | R | 403 | Ver estado en destino |
| A42.13 | Alternativas accesibles a gestos. | P | 401 | Por realizar |
| A42.14 | Alternativas accesibles al arrastre. | R | A22.13 | Ver estado en destino |
| A42.15 | Mantener toda la funcionalidad sin distinguir colores. | R | 403 | Ver estado en destino |
| A42.16 | Aplicar y contrastar los 15 principios originales del 407 al 421. | I | 407 | mantener sus estados individuales y medir con usuarios los cuatro postergados |

<a id="parte-43"></a>

## IX · Investigación y referencias

### 43. Investigación de sistemas de diseño

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A43.01 | Evaluar Material Design. | P | 380 | Por realizar |
| A43.02 | Evaluar Material 3 Expressive. | P | 380 | Por realizar |
| A43.03 | Evaluar Fluent Design. | P | 380 | Por realizar |
| A43.04 | Evaluar Carbon Design System. | P | 380 | Por realizar |
| A43.05 | Evaluar GOV.UK Design System. | P | 380 | Por realizar |
| A43.06 | Evaluar Lucide y su licencia. | P | 383 | Por realizar |
| A43.07 | Comparar otros componentes abiertos solo si aportan valor. | P | 578 | Por realizar |

### 44. Referencias de experiencia

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A44.01 | Notion como referencia conceptual de organización y personalización. | G | — | Aplicación continua |
| A44.02 | Apple como referencia de continuidad y fluidez. | G | — | Aplicación continua |
| A44.03 | Linear como referencia de rapidez de navegación y búsqueda. | G | — | Aplicación continua |
| A44.04 | Material Design expresivo como referencia de movimiento y respuesta. | G | — | Aplicación continua |
| A44.05 | AulaDoc como referencia de actividad docente real. | G | — | Aplicación continua |
| A44.06 | Limitarse a las dos modalidades elegidas. | G | A21.14 | Aplicación continua |
| A44.07 | Utilizar referencias únicamente para componentes concretos. | G | — | Aplicación continua |
| A44.08 | Conservar identidad original y verificar licencias antes de incorporar código. | G | — | Aplicación continua |

<a id="parte-45"></a>

## X · Rendimiento y estabilidad

### 45. Rendimiento y estabilidad

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A45.01 | Medir antes y después de los cambios. | R | 431 | Ver estado en destino |
| A45.02 | Reducir dependencias innecesarias. | R | 8 | Ver estado en destino |
| A45.03 | Optimizar gráficos. | P | 422 | Por realizar |
| A45.04 | Optimizar fuentes. | R | A17.12 | Ver estado en destino |
| A45.05 | Evaluar carga diferida. | R | 423 | Ver estado en destino |
| A45.06 | Optimizar animaciones. | P | 424 | Por realizar |
| A45.07 | Reducir procesamiento repetitivo. | R | 424 | Ver estado en destino |
| A45.08 | Reducir memoria adicional. | R | 429 | Ver estado en destino |
| A45.09 | Evaluar consumo energético. | P | 432 | Por realizar |
| A45.10 | Evitar bloqueos durante tareas extensas. | I | 428 | falta presupuesto de procesamiento y medición móvil |
| A45.11 | Mantener uso en equipos modestos. | R | 432 | Ver estado en destino |
| A45.12 | Preservar funcionamiento offline. | R | 32 | Ver estado en destino |

<a id="parte-46"></a>

## XI · Pruebas y validación

### 46. Pruebas visuales

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A46.01 | Auditar todas las pantallas. | R | 379 | Ver estado en destino |
| A46.02 | Probar ambas modalidades con los mismos datos. | V | 406 | Prueba funcional de opciones y combinaciones en ready.spec.js. La regresión visual integral permanece abierta en A46.10. |
| A46.03 | Probar las seis paletas. | V | 406 | Prueba funcional de opciones y combinaciones en ready.spec.js. La regresión visual integral permanece abierta en A46.10. |
| A46.04 | Cubrir las doce combinaciones base de paleta y modalidad. | V | 406 | Prueba funcional de opciones y combinaciones en ready.spec.js. La regresión visual integral permanece abierta en A46.10. |
| A46.05 | Probar modo claro y oscuro. | V | 406 | Prueba funcional de opciones y combinaciones en ready.spec.js. La regresión visual integral permanece abierta en A46.10. |
| A46.06 | Probar las tipografías disponibles. | V | 406 | Prueba funcional de opciones y combinaciones en ready.spec.js. La regresión visual integral permanece abierta en A46.10. |
| A46.07 | Probar tamaños de texto configurables. | V | 406 | Prueba funcional de opciones y combinaciones en ready.spec.js. La regresión visual integral permanece abierta en A46.10. |
| A46.08 | Probar densidades. | V | 406 | Prueba funcional de opciones y combinaciones en ready.spec.js. La regresión visual integral permanece abierta en A46.10. |
| A46.09 | Probar modalidades de movimiento. | V | 406 | Prueba funcional de opciones y combinaciones en ready.spec.js. La regresión visual integral permanece abierta en A46.10. |
| A46.10 | Ejecutar regresión visual. | I | 406 | mediciones de layout y capturas parciales, faltan todas las variantes |
| A46.11 | Generar capturas comparables antes y después. | I | 406 | tablero y grillas anteriores, faltan los nuevos modos |

### 47. Pruebas de funcionamiento

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A47.01 | Comprobar compatibilidad de funciones existentes. | R | 6 | Ver estado en destino |
| A47.02 | Cambiar entre modalidades sin perder el estado. | V | 513 | Se verificaron ambos modos, el orden persistido, preferencias y restauración en ready.spec.js. |
| A47.03 | Verificar persistencia de preferencias. | V | 513 | Se verificaron ambos modos, el orden persistido, preferencias y restauración en ready.spec.js. |
| A47.04 | Verificar reorganización y restauración del escritorio. | V | 513 | Se verificaron ambos modos, el orden persistido, preferencias y restauración en ready.spec.js. |
| A47.05 | Verificar sugerencias contextuales y sus motivos. | I | 513 | Sugerencias incorporadas. Falta verificar cada motivo frente al calendario. |
| A47.06 | Probar funcionamiento offline. | R | 517 | Ver estado en destino |
| A47.07 | Probar actualización de versiones. | R | 519 | Ver estado en destino |
| A47.08 | Verificar integridad de datos. | R | 515 | Ver estado en destino |
| A47.09 | Probar respaldos. | R | 516 | Ver estado en destino |
| A47.10 | Probar restauraciones. | R | 570 | Ver estado en destino |
| A47.11 | Verificar importación. | R | 520 | Ver estado en destino |
| A47.12 | Verificar exportación. | R | 521 | Ver estado en destino |

### 48. Protocolo físico

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A48.01 | Comprobar en PC. | F | 547 | constancia de equipo y pasos pendiente |
| A48.02 | Comprobar en notebook. | F | 547 | constancia de equipo y pasos pendiente |
| A48.03 | Comprobar en tablet. | F | 547 | falta prueba dedicada |
| A48.04 | Comprobar en Android. | F | 547 | reapertura informada en celular, resolución de la dificultad de navegación por verificar |
| A48.05 | Comprobar otros equipos compatibles, incluido iPhone cuando esté disponible. | F | 547 | requiere dispositivo |
| A48.06 | Pantallas pequeñas. | F | 547 | falta constancia física |
| A48.07 | Equipos de prestaciones limitadas. | R | 432 | Ver estado en destino |
| A48.08 | Conexiones lentas. | F | 547 | falta ensayo con condiciones registradas |
| A48.09 | Ausencia completa de red. | F | 547 | falta comprobación física de arranque en frío |
| A48.10 | Diferenciar las simulaciones de las pruebas físicas. | G | — | Aplicación continua |
| A48.11 | Registrar verificaciones que requieran intervención del usuario. | R | 547 | Ver estado en destino |

### 49. Pruebas de usabilidad

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A49.01 | Medir clics por operación y modalidad. | P | 388 | Por realizar |
| A49.02 | Medir tiempos de ejecución por operación. | P | 388 | Por realizar |
| A49.03 | Identificar errores frecuentes. | P | 392 | Por realizar |
| A49.04 | Evaluar comprensión de iconos. | P | 383 | Por realizar |
| A49.05 | Evaluar comprensión de mensajes. | P | 392 | Por realizar |
| A49.06 | Evaluar navegación sin ayuda. | P | 385 | Por realizar |
| A49.07 | Comparar escritorio e interfaz contextual con tareas equivalentes. | P | 386 | Por realizar |
| A49.08 | Evaluar facilidad de aprendizaje. | P | 408 | Por realizar |
| A49.09 | Identificar funciones difíciles de localizar. | P | 387 | Por realizar |
| A49.10 | Corregir problemas observados y repetir las tareas afectadas. | P | 390 | Por realizar |

<a id="parte-50"></a>

## XII · Documentación y entrega

### 50. Documentación

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A50.01 | Actualizar registro maestro. | R | A01.04 | Ver estado en destino |
| A50.02 | Registrar orden de desarrollo y reglas transversales. | V | — | secciones 52 y 53 y control del plan |
| A50.03 | Actualizar arquitectura. | R | 584 | Ver estado en destino |
| A50.04 | Actualizar documentación de seguridad. | I | 450 | revision-seguridad.md, pendiente auditoría integral |
| A50.05 | Actualizar manual de usuario. | R | 585 | Ver estado en destino |
| A50.06 | Preparar manual de configuración de apariencia. | P | 585 | Por realizar |
| A50.07 | Actualizar historial de versiones. | R | 590 | Ver estado en destino |
| A50.08 | Mantener registro de pruebas. | R | 546 | Ver estado en destino |
| A50.09 | Mantener registro de hallazgos y riesgos. | I | 433 | S01 a S05 y riesgos pendientes |
| A50.10 | Documentar sistema de diseño. | P | 380 | Por realizar |
| A50.11 | Documentar sistema de movimiento. | P | 380 | Por realizar |
| A50.12 | Documentar funcionamiento y cambio de ambas modalidades. | P | 386 | Por realizar |

### 51. Contenidos del informe consolidado

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A51.01 | Estado de partida. | I | 599 | 695a774 y ejecución 49694465265 |
| A51.02 | Mejoras implementadas. | I | 599 | documentadas por revisión |
| A51.03 | Mejoras verificadas. | I | 599 | resultados separados por revisión |
| A51.04 | Cambios en GitHub. | I | 599 | historial de dev-v070 |
| A51.05 | Capturas de antes y después. | R | A46.11 | Ver estado en destino |
| A51.06 | Resultados de seguridad. | R | A14.06 | Ver estado en destino |
| A51.07 | Resultados de accesibilidad de la ampliación. | P | 599 | Por realizar |
| A51.08 | Resultados de rendimiento de la ampliación. | P | 599 | Por realizar |
| A51.09 | Resultados de usabilidad con usuarios reales. | P | 599 | Por realizar |
| A51.10 | Dependencias incorporadas. | R | A13.09 | Ver estado en destino |
| A51.11 | Licencias. | R | 593 | Ver estado en destino |
| A51.12 | Problemas detectados. | R | A14.01 | Ver estado en destino |
| A51.13 | Problemas corregidos. | R | A14.04 | Ver estado en destino |
| A51.14 | Riesgos residuales. | R | A14.07 | Ver estado en destino |
| A51.15 | Enumerar requisitos pendientes con identificador. | V | — | registro de ampliación comprobado |
| A51.16 | Enumerar requisitos bloqueados y su causa. | V | — | registro de ampliación comprobado |
| A51.17 | Detallar pruebas físicas necesarias. | R | 600 | Ver estado en destino |
| A51.18 | Calcular avance con evidencia y denominadores separados. | V | — | check-plan y resumen del registro |
| A51.19 | Distinguir propuestas, avances parciales y resultados verificados. | G | — | Aplicación continua |

<a id="parte-52"></a>

## XIII · Orden de prioridades

### 52. Orden obligatorio de prioridades

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A52.01 | Seguridad informática y revisión de riesgos. | O | — | Prioridad 1 |
| A52.02 | Protección e integridad de datos. | O | — | Prioridad 2 |
| A52.03 | Respaldos y recuperación. | O | — | Prioridad 3 |
| A52.04 | Estabilidad general. | O | — | Prioridad 4 |
| A52.05 | Sistema de diseño unificado. | O | — | Prioridad 5 |
| A52.06 | Rediseño estético. | O | — | Prioridad 6 |
| A52.07 | Escritorio modular personalizable. | O | — | Prioridad 7 |
| A52.08 | Interfaz contextual inteligente. | O | — | Prioridad 8 |
| A52.09 | Paletas y tipografías. | O | — | Prioridad 9 |
| A52.10 | Movimiento y microinteracciones. | O | — | Prioridad 10 |
| A52.11 | Personalización. | O | — | Prioridad 11 |
| A52.12 | Manejo intuitivo. | O | — | Prioridad 12 |
| A52.13 | Adaptación a dispositivos. | O | — | Prioridad 13 |
| A52.14 | Accesibilidad. | O | — | Prioridad 14 |
| A52.15 | Funcionalidades académicas pendientes. | O | — | Prioridad 15 |
| A52.16 | Optimización de rendimiento. | O | — | Prioridad 16 |
| A52.17 | Sincronización entre dispositivos. | O | — | Prioridad 17 |
| A52.18 | Gestión institucional. | O | — | Prioridad 18 |
| A52.19 | Validación integral. | O | — | Prioridad 19 |
| A52.20 | Preparación para publicación. | O | — | Prioridad 20 |
| A52.21 | Controlar accesibilidad, seguridad e integridad en todas las etapas. | G | — | Aplicación continua |

<a id="parte-53"></a>

## Condiciones finales

### 53. Condiciones finales

| ID | Criterio | Estado | Relación | Evidencia, límite o siguiente control |
| --- | --- | :---: | --- | --- |
| A53.01 | Conservar el desarrollo previo. | R | 6 | Ver estado en destino |
| A53.02 | No eliminar funcionalidades sin autorización. | G | — | Aplicación continua |
| A53.03 | No modificar producción sin autorización y validación. | G | A01.12 | Aplicación continua |
| A53.04 | No utilizar datos personales reales en pruebas. | R | 451 | Ver estado en destino |
| A53.05 | No contratar servicios pagos sin autorización. | G | A01.13 | Aplicación continua |
| A53.06 | No sacrificar seguridad por estética. | G | — | Aplicación continua |
| A53.07 | No perjudicar rendimiento por animaciones. | G | — | Aplicación continua |
| A53.08 | No comprometer el uso offline. | R | 32 | Ver estado en destino |
| A53.09 | Evitar duplicación innecesaria de código. | R | 19 | Ver estado en destino |
| A53.10 | No cerrar tareas sin evidencia. | G | — | Aplicación continua |
| A53.11 | No declarar seguridad absoluta. | G | A14.13 | Aplicación continua |
| A53.12 | No declarar cumplimiento normativo sin revisión especializada. | G | A11.14 | Aplicación continua |
| A53.13 | Resolver decisiones técnicas reversibles y justificadas con autonomía. | G | — | Aplicación continua |
| A53.14 | Consultar solo ante bloqueo real, riesgo relevante, decisión irreversible, costo o autorización necesaria. | G | — | Aplicación continua |
| A53.15 | Guardar los avances en commits identificables. | G | — | Aplicación continua |
| A53.16 | Mantener documentación al día. | R | 12 | Ver estado en destino |
| A53.17 | Continuar progresivamente con todos los requisitos técnicamente viables. | G | — | Aplicación continua |
| A53.18 | Registrar de forma explícita lo que no se pueda completar y su motivo. | G | — | Aplicación continua |
