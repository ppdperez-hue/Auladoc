# Protección de datos, seguridad y componentes

> **22/12/2026 · Edición docente privada, RC2.** [Primer uso, validación y límites](inicio-docente.md) · [Guía de uso](uso-22dic.md). El ensayo guiado y la versión pública siguen separados. Las evidencias anteriores corresponden al corte indicado en cada sección.

## Actualización local del 22/12

El [perfil privado](inicio-docente.md) cifra registros, borrador, instantáneas internas, papelera e historial. La frase y el código de recuperación protegen por separado la clave de datos. La pantalla de bloqueo descarta la clave activa. El navegador puede mantener formularios en memoria. El retardo por errores de ingreso es local a la sesión. Una sesión desbloqueada y un dispositivo comprometido quedan fuera de esta protección. Para dejar el equipo, cerrá la sesión del perfil y bloqueá el sistema.

Las preferencias visuales y ciertos identificadores locales permanecen fuera del contenido cifrado. Copiar una base al perfil no cifra ni borra los datos que ya existían en el espacio original. El respaldo externo tiene su propia contraseña. Sin esa contraseña, ni el código del perfil ni el acceso al sitio permiten abrir el archivo. Se mantienen pendientes la revisión institucional y el análisis independiente de seguridad.

**Alcance de la revisión del 14 de diciembre de 2026.** Esta revisión técnica identifica controles y decisiones pendientes. La aprobación jurídica, normativa académica y de seguridad de una institución requiere evaluación propia. Usar datos ficticios en la candidata y en el piloto.

## Datos y controles de la aplicación docente

- **Datos**. Nombres, DNI, legajo, contacto, inscripción, cursada, asistencia, notas, situación académica, intervenciones y avisos. Registrar solo lo necesario y evitar datos médicos, diagnósticos o información familiar innecesaria en observaciones libres. Un justificativo puede contener datos sensibles.
- **Ubicación y acceso**. La base reside en IndexedDB del origen y perfil. Quien acceda al mismo perfil puede entrar. LocalStorage conserva el original de migración. Una ruta distinta del mismo dominio puede compartir acceso a los datos. Usar perfil o dominio separados. Bloqueá el equipo, actualizá el navegador y evitá una PC pública o un perfil compartido. No hay contraseña de entrada al modo docente.
- **Validación**. Los datos importados se revisan antes de confirmar. Se controlan identificadores, pertenencia, duplicados, fechas y notas. Se escapan los textos incorporados a vistas y se limitan los enlaces de documentos a HTTP o HTTPS. El informe individual evita scripts, DNI, observaciones internas y otras fichas. Revisar su texto libre antes de entregarlo. Es posible que el docente incluya datos de terceros en un mensaje.
- **Aplicación**. Los scripts y recursos esenciales se sirven desde el mismo origen. La política de contenido restringe scripts y conexiones. El HTML heredado requiere todavía estilos en línea. La apertura de un enlace externo consulta a su proveedor. Evitar enlaces públicos a listas de alumnos.
- **Importación**. Usar fuentes de confianza. Se limita el tamaño del archivo tabular a 5 MB y se comprueba la cantidad de filas. El archivo JSON admite hasta 100 MB. Los límites de memoria del dispositivo y la expansión de un XLSX comprimido siguen siendo relevantes. La exportación CSV trata defensivamente los inicios de fórmula. Revisar con el programa destino.
- **Cifrado**. El JSON con contraseña emplea Web Crypto, derivación PBKDF2 con SHA-256, 600.000 iteraciones, sal aleatoria de 16 bytes y AES-GCM de 256 bits con IV aleatorio de 12 bytes. La frase de al menos 12 caracteres no se guarda como credencial. Usá una frase larga y única y guardala por separado. Se probó rechazo de contraseña equivocada. El cifrado solo cubre esa descarga. Las copias simples, Excel, PDF, HTML, IndexedDB y localStorage requieren protección del sistema.
- **Historial**. Sirve para recuperación local. El propietario del equipo puede alterar o eliminar el almacenamiento. El piloto limita modificaciones del registro SQL con disparadores, pero quien administra la base sigue teniendo control. Para uso institucional se propone un registro de solo adición independiente, con identidad del actor, organización, operación, hora del servidor y versiones, exportación firmada a un custodio separado y verificaciones periódicas.

## Tratamiento y derechos

Se contrastaron los requisitos con el [texto actualizado de la Ley 25.326](https://www.argentina.gob.ar/normativa/nacional/ley-25326-64790/actualizacion) y las [medidas recomendadas por la AAIP en la Resolución 47/2018](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-47-2018-312662/texto).

| Tema | Aplicación práctica y decisión pendiente |
| --- | --- |
| Finalidad, calidad e información, arts. 4 a 6 | Definir responsable, finalidad docente, base habilitante, información al titular y consentimiento cuando corresponda. Evitar datos excesivos. Registrar correcciones. |
| Datos sensibles, art. 7 | Evitar información innecesaria de salud u otros datos sensibles. Derivar documentación reservada al circuito institucional habilitado. |
| Seguridad y confidencialidad, arts. 9 y 10 | Definir perfiles, capacitación, bloqueo de equipos, custodia de copias, respuesta ante incidentes y pruebas periódicas. |
| Cesión y transferencia internacional, arts. 11 y 12 | Evaluar destinatarios, permisos, contratos, jurisdicción y garantías antes de usar una nube o compartir datos con otra institución. |
| Información, acceso y rectificación, arts. 13 a 16 | Establecer un canal institucional con verificación de identidad, registro y seguimiento de solicitudes. La ficha individual ayuda a revisar la información. |
| Registro y prestación de servicios, arts. 21 y 25 | Evaluar las obligaciones aplicables al responsable, naturaleza del archivo y proveedor. Revisar por separado tratamiento de datos de menores y normativa provincial. |

La institución debe determinar los plazos de conservación del legajo y de los registros oficiales. Los límites técnicos de instantáneas no fijan plazos legales. Para una baja, conservar la historia conforme a la finalidad autorizada. Si corresponde suprimir información, contemplar el registro activo, copias locales y externas, descargas, historiales y archivos compartidos. Eliminar un registro en AulaDoc puede enviarlo a Papelera. Los grupos con alumnos, notas, listas y mensajes individuales quedan fuera de la rotación ordinaria de la papelera y pueden ocupar espacio adicional hasta su recuperación. Aún no existe purga selectiva completa de todos los respaldos. Para retirar un perfil de prueba, verificá previamente que no contenga datos necesarios ni otras aplicaciones. El borrado del almacenamiento del sitio es irreversible sin copia externa.

Ante un incidente, detener el uso de la copia afectada, conservar evidencia mínima protegida, comunicar el hecho por el canal institucional autorizado y revisar accesos y acciones antes de restaurar. Los incidentes de producción se tratan con procedimientos y responsables designados.

## Dependencias y licencias

| Componente | Verificación y criterio |
| --- | --- |
| SheetJS Community Edition 0.20.3 | Se sustituyó la carga remota de 0.18.5 por [copia local](../vendor/xlsx.full.min.js) y [licencia Apache 2.0](../vendor/LICENSE). Se contrastó el SHA-256 con la distribución oficial. Esta copia admite Excel sin conexión. |
| [Playwright](https://github.com/microsoft/playwright) 1.56.1 | Apache 2.0. Solo pruebas. Paquete y contenedor fijados a la misma versión. Se reemplazó la versión anterior tras revisar el aviso sobre la descarga de navegadores. |
| [axe-core](https://github.com/dequelabs/axe-core) 4.11.1 | MPL 2.0. Solo pruebas automáticas de accesibilidad. No se carga en la PWA. |
| [Dexie](https://dexie.org/docs/) | Simplifica consultas y versiones de IndexedDB. Se mantuvo la API nativa para evitar otra dependencia y conservar una transacción compartida de datos y recuperación. Reevaluar si se trasladan más consultas al índice. |
| [Vitest](https://vitest.dev/guide/features) y Node | El ejecutor integrado de Node cubre los casos actuales sin un compilador o paquete adicional. SQLite del piloto está integrado en Node. |

SHA-256 de `vendor/xlsx.full.min.js` comprobado contra `package/dist/xlsx.full.min.js` del tarball oficial de SheetJS CE 0.20.3.

```text
cc015130aa8521e7f088f88898eba949ccdcbfb38df0bd129b44b7273c3a6f41
```

Se revisaron [seguridad de SheetJS](https://docs.sheetjs.com/docs/miscellany/security/), [GHSA-4r6h-8v6p-xvw6](https://github.com/advisories/GHSA-4r6h-8v6p-xvw6) y [GHSA-5pgg-2g8v-p4x9](https://github.com/advisories/GHSA-5pgg-2g8v-p4x9). Los rangos publicados alcanzan versiones anteriores a 0.19.3 y 0.20.2, respectivamente. La revisión de npm terminó sin hallazgos en el árbol instalado de pruebas. El archivo distribuido en vendor se revisa por separado. La ausencia de alertas conocidas no descarta riesgos futuros. Antes de actualizar dependencias hay que revisar origen, integridad, licencia, cambios y regresiones de lectura y escritura.

## Investigación de software libre

El informe RC1 recuperado identificaba Classi, Cuaderno FP, Gibbon y Cuaderno del Profesor como antecedentes funcionales de gestión, planificación, seguimiento y documentación. Se recuperaron las necesidades y se implementaron con las estructuras de AulaDoc. [Gibbon](https://gibbonedu.org/download/) mantiene una distribución completa de gestión escolar. Su alcance y despliegue son mayores que los requeridos para esta herramienta local. El informe anterior no identifica inequívocamente versión y licencia de todos los otros proyectos. No se incorporó código de esas aplicaciones. Para reutilizarlo en el futuro se deberá fijar repositorio y versión, licencia compatible, historial de mantenimiento, avisos de seguridad y prueba aislada. No se certificó la calidad integral de esos proyectos.

No se contrató infraestructura. Los escenarios de costos y acceso externo están en [Sincronización e integraciones](sync-design.md).

## Actualización del 16/12/2026

[Hallazgos S01 a S05, límites del análisis y pasos de mantenimiento](revision-seguridad.md) · [Inventario de componentes](componentes.cdx.json). Las verificaciones de formato y de integridad local no equivalen a una auditoría de seguridad integral.
