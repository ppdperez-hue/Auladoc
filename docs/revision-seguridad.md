# Seguridad y protección de datos · 16/12/2026

> **22/12/2026 · Edición docente privada, RC2.** [Primer uso, validación y límites](inicio-docente.md) · [Guía de uso](uso-22dic.md). El ensayo guiado y la versión pública siguen separados. Las evidencias anteriores corresponden al corte indicado en cada sección.

Esta revisión defensiva de desarrollo parte de `695a774`. Se usaron instancias locales y registros inventados. No certifica seguridad, no habilita datos reales ni sustituye un dictamen legal. La entrega completa del bloque I sigue abierta. La evaluación en línea por HTML sigue pausada.

## Límites de confianza y datos

| Zona | Finalidad | Qué debe protegerse | Control y límite |
| --- | --- | --- | --- |
| Perfil docente | Padrón, asistencia y evaluación | Nombres, identificación, contacto, notas, actas, intervenciones, comunicaciones | IndexedDB y copias del mismo origen. La base docente local no está cifrada. Acceder al perfil desbloqueado puede exponerla. El navegador permite borrar el almacenamiento. |
| Migración | Comprobar el traslado y recuperar la versión anterior | Copia previa de localStorage, preferencias | Se conserva el original. No usar un PIN como prueba de cifrado. Evitar compartir el perfil, separar orígenes y no borrar el original sin verificar una copia externa. |
| Archivos de entrada | Importar planillas, restaurar o consultar | Contenido entregado por terceros y copias locales | Validar antes de aplicar. Un archivo bien formado puede contener datos erróneos. Una vista previa no acredita su procedencia. |
| Archivos de salida | Portabilidad y recuperación | JSON, CSV, XLSX, impresión y archivos descargados | Los archivos comunes se leen fuera del perfil. La protección por contraseña se limita al respaldo completo solicitado con esa opción. Revisar destinatarios y campos antes de entregar. |
| Recursos PWA | Inicio y recuperación sin red | Código, versión, caché de la aplicación | Se separan aplicación y datos. El catálogo de recursos y su versión no sustituyen una firma. Las instalaciones en otras rutas del mismo origen no aíslan los datos. |
| Piloto institucional | Practicar cuentas y conflicto con datos sintéticos | Códigos de un uso, sesión, cola local | Servidor local independiente. Al cerrarlo se pierden las claves. La cola de práctica no cifra la base docente. No se ofrece acceso institucional real. |

No registrar diagnósticos, motivos familiares u otros datos sensibles innecesarios en campos libres. Para menores, finalidad, minimización, legitimación, responsables, consulta, rectificación, eliminación y custodia deben revisarse con la institución y asesoramiento especializado antes de usar datos personales. El plazo de retención de instantáneas no establece el del legajo.

## Registro de revisión

Se usa prioridad interna por impacto probable y alcance. No se atribuyen CVE, puntuaciones CVSS ni una prueba de intrusión. El resultado local indica únicamente el control descrito.

| ID | Prioridad | Observación y componente | Cambio comprobable | Riesgo residual |
| --- | --- | --- | --- | --- |
| S01 | Alta | El botón de copia y otros JSON permitían descargar datos legibles sin advertencia previa. | `app.js` pide confirmar y permite cancelar. Indica cómo generar la copia completa protegida. | Las copias en claro y las hojas de cálculo siguen siendo legibles. No se cifra lo ya descargado. |
| S02 | Media | La restauración cifrada pedía contraseña antes de revisar la estructura del sobre. | `import-guard.js` verifica versión, tipo, longitudes y codificación de sal e IV. `recovery.js` rechaza la autenticación fallida antes de restaurar. | La validez del sobre no implica que su contenido sea correcto. La contraseña perdida no se recupera. |
| S03 | Alta | El tamaño en disco y las dimensiones de la hoja se verificaban sin acotar la expansión declarada antes de leer el XLSX. | Se comprueban formato, directorio, coherencia de entradas y elementos de libro. Máximo de 5.000.000 bytes de entrada, 1.024 entradas y 50 MiB declarados. Se exige CSV textual. | Los metadatos no garantizan un límite de memoria real. Faltan aislamiento del procesamiento y mediciones con equipos modestos. Para libros no admitidos, exportar sólo la hoja necesaria. |
| S04 | Media | La página de recuperación carecía de la política explícita de recursos de la portada. | `rescate.html` restringe scripts y demás recursos al origen previsto. El control de compilación revisa ambas páginas. | El control estático no certifica los encabezados HTTP de cada despliegue. Persisten estilos en línea en la aplicación principal. |
| S05 | Media | Faltaba un inventario comprobable y un control independiente de cambios en los archivos locales de SheetJS. | [Inventario CycloneDX](componentes.cdx.json) y huellas fijadas de la biblioteca y su licencia. Se comprueba el flujo de prueba con permiso de lectura. | Se toma como referencia el archivo del corte anterior. Compararlo con él detecta cambios posteriores y no acredita por sí solo la procedencia. Falta cotejo externo y fuente continua de avisos. |

## Pruebas y mantenimiento

- Ejecutar `node scripts/check.mjs`, `node --test unit/*.test.mjs` y `npm test` con los navegadores del proyecto. El control de componentes forma parte de la comprobación habitual. [Pruebas del inventario](../unit/components.test.mjs) comprueban que un archivo o licencia recortados no coincidan. [Pruebas de protección](../tests/protection.spec.js) cubren cancelación, sal e IV distintos entre copias, archivo incompleto, integridad, falta de cambios en la base y planilla válida comprimida. [Almacenamiento](../tests/storage.spec.js) verifica contraseña incorrecta y recuperación. [PWA](../tests/pwa.spec.js) incluye operación sin red y reversión.
- El inventario incluye una dependencia de la aplicación y cinco paquetes directos o transitivos de pruebas del archivo de bloqueo. No cuenta el sistema operativo, el contenedor ni los navegadores. No se instaló ninguna herramienta nueva. Para actualizar, documentar fuente, licencia y versión. Comparar el paquete con el origen autorizado y revisar diferencias de forma independiente antes de cambiar huellas. Regenerar con `node scripts/components.mjs --write`, revisar el inventario, ejecutar `node scripts/check.mjs --write` y correr la batería. Nunca actualizar la huella automáticamente ante un fallo.
- [Directrices de mantenimiento y respuesta](seguridad.md). Ante una posible exposición, detener la transferencia, resguardar evidencias mínimas, informar por el canal institucional, determinar alcance, revocar accesos afectados y comprobar la recuperación en un perfil aislado. Evitar incluir archivos o identidades en incidencias públicas.

## Alcance restante y fuentes

Quedan pendientes una matriz de requisitos por control, validación independiente de roles y orígenes, tratamiento y recuperación de claves, verificación de dependencias con avisos actualizados, retención y eliminación, revisión de formatos históricos, responsable institucional, acuerdos con proveedores, procedimiento de incidentes y autorización expresa. El piloto no habilita sincronización real. Para las herramientas propuestas se debe revisar utilidad, licencia, condiciones de repositorios privados y costo antes de habilitarlas. No se autoriza un servicio remoto por el solo hecho de incorporarlo al plan.

- [OWASP Top 10](https://owasp.org/Top10/) y [ASVS](https://owasp.org/www-project-application-security-verification-standard/) orientan la matriz de control pendiente. Se tomaron como referencias [manejo de archivos](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) y [almacenamiento protegido](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html).
- [Ley 25.326, texto actualizado](https://www.argentina.gob.ar/normativa/nacional/ley-25326-64790/actualizacion) y [Resolución AAIP 47/2018](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-47-2018-312662/texto). Referencias para revisar finalidad, seguridad, custodia y derechos con responsables de la institución.
- [CycloneDX 1.6](https://cyclonedx.org/docs/1.6/json/) para el inventario y [GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions) para revisar los permisos del flujo.
