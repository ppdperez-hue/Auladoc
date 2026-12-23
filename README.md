# AulaDoc · v0.7.0 RC2

> **23/12/2026 · Cierre funcional 2027 en curso.** En `dev-sync-integration` se validaron los flujos con Firebase emulado. Solo datos ficticios. La versión pública no cambió. Las mejoras secundarias quedan en pausa. [Ensayo privado](https://auladoc-sync-privado.ochremoss8192.chatgpt.site/) · [Configuración sin facturación y prueba física](docs/vinculacion-spark.md) · [Informe y condiciones abiertas](docs/integracion-2027.md) · [Evidencia](docs/evidencia-sync-23dic.txt) · [Registro de sincronización](docs/registro-sincronizacion.md)

> **22/12/2026 · Edición docente privada, RC2.** [Primer uso, validación y límites](docs/inicio-docente.md) · [Guía de uso](docs/uso-22dic.md). El ensayo guiado y la versión pública siguen separados. Las evidencias anteriores corresponden al corte indicado en cada sección.

Aplicación de gestión docente para PC y celular. La rama [dev-v070](https://github.com/ppdperez-hue/Auladoc/tree/dev-v070) contiene la candidata para pruebas. [El sitio habitual](https://ppdperez-hue.github.io/Auladoc/) conserva v0.6.8.9. La versión 1.0 sigue pendiente de validación.

La RC2 incorpora sedes y aulas con padrón propio, historial de mesas de examen, controles de cierre y recuperación, grillas móviles, comparación de asistencia y libro, trayectoria local, cambio de comisión, papelera protegida y seguimiento por cohortes. También incluye selección y copiado de bloques, referencias de celdas en importaciones, asistencia desde la inscripción como opción, recesos por intervalo, avance por horas y comparación de ciclos en el tablero. Consultá el [detalle de verificación](docs/informe.md) y el [resultado de la rama](https://github.com/ppdperez-hue/Auladoc/actions?query=branch%3Adev-v070).

## Plan ampliado · 16/12/2026

Se mantienen los [600 requisitos originales](docs/registro-maestro.md). La [ampliación](docs/ampliacion.md) distingue criterios propios, referencias, reglas y prioridades. La primera revisión incluye advertencia para JSON en claro, comprobación previa de archivos, protección de la página de rescate e inventario de componentes. Las dos modalidades y las seis paletas siguen en el plan de desarrollo. No se activó sincronización remota.

[Controles y riesgos](docs/revision-seguridad.md) · [Inventario](docs/componentes.cdx.json) · [Pruebas nuevas y metas de uso](docs/pruebas-ampliacion.md)

## Probar en cinco minutos

1. Descargá el [ZIP de desarrollo](https://github.com/ppdperez-hue/Auladoc/archive/refs/heads/dev-v070.zip) y extraelo. Para reproducir una auditoría elegí el ZIP del commit concreto.
2. Con Node.js 22 actualizado, abrí la terminal dentro de la carpeta que contiene `index.html`. Ejecutá `node scripts/serve.mjs`. Para usar AulaDoc no necesitás instalar paquetes de npm.
3. Abrí [AulaDoc local](http://127.0.0.1:4173/Auladoc/) en Chrome o Edge. Mantené esa dirección. Creá una institución, una materia y dos alumnos inventados. Usá **Instalación** para comprobar el estado sin conexión.
4. Descargá un respaldo desde **Menú → Respaldos locales** antes de probar una restauración. Trabajá con un perfil de navegador de prueba y datos ficticios. Los navegadores, perfiles, puertos y dispositivos tienen almacenes independientes.

## Documentación

| Necesidad | Guía |
| --- | --- |
| Instalar, actualizar, dar clase y recuperar datos | [Manual para docentes](docs/manual.md) |
| Comprobar PC, Android e iOS | [Pruebas manuales de Pablo](docs/pruebas-manuales.md) |
| Revisar cambios, evidencia y límites de la entrega | [Informe de revisión](docs/informe.md) |
| Consultar los 600 puntos por número | [Registro maestro](docs/registro-maestro.md) |
| Mantener, probar y revertir | [Arquitectura y publicación](docs/arquitectura.md) |
| Seguridad, datos personales, licencias y costos | [Protección de datos y dependencias](docs/seguridad.md) |
| Probar roles y conflictos con cuentas sintéticas | [Piloto institucional y sincronización](docs/sync-design.md) |

## Desarrollo

```sh
npm ci --ignore-scripts
npx playwright install --with-deps chromium firefox webkit
npm test
```

Usá una máquina de pruebas. La instalación de los navegadores requiere red. `npm run test:unit` ejecuta los controles de cálculo y permisos sin navegador. `npm run test:chromium` incluye el perfil táctil. Si editás recursos de la aplicación, ejecutá `node scripts/check.mjs --write` y volvé a correr la suite. Los cambios en esta rama activan [GitHub Actions](https://github.com/ppdperez-hue/Auladoc/actions?query=branch%3Adev-v070). El flujo carece de pasos de publicación.

La PWA del docente conserva los datos en el navegador. El piloto opcional usa otro servidor local, sin acceso al padrón docente. La evaluación online por HTML permanece pausada.
