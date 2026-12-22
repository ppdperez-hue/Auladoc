# Validación de la edición docente privada

22 de diciembre de 2026 · v0.7.0 RC2 · Rama dev-v070

Se habilitó una edición local de **Mi aula** en un sitio independiente con acceso exclusivo para el propietario. Se verificaron los permisos después de la publicación. Se mantuvieron el ensayo anterior, GitHub Pages, la rama principal y el laboratorio de sincronización sin cambios. La ubicación del acceso docente se entrega en privado.

## Verificación final en GitHub

La [ejecución 32 de GitHub Actions](https://github.com/ppdperez-hue/Auladoc/actions/runs/51103025224) terminó correctamente sobre [83afc67](https://github.com/ppdperez-hue/Auladoc/commit/83afc67018a51c851656d40aa26acf2cce3e0e6a). En una sola ejecución pasaron **14 de 14 pruebas unitarias y 508 de 508 pruebas de navegador**, 127 por configuración, sin fallos. El registro confirma la misma versión de caché publicada en el acceso privado. Los cambios posteriores son exclusivamente de documentación.

La [ejecución 31](https://github.com/ppdperez-hue/Auladoc/actions/runs/51101849509) había reproducido el fallo de contraste en la vista de materia. La corrección y su comprobación específica se incluyen en la ejecución 32. El entorno de GitHub informó además una advertencia de mantenimiento por la versión de Node de las acciones de checkout y setup-node. Sigue pendiente actualizar esas acciones en un cambio de infraestructura separado.

## Resultado local reproducible

Se usaron datos inventados en navegadores aislados. La aplicación se probó con Node.js 24 y Playwright 1.56.1 en Linux. Se obtuvieron **14 pruebas unitarias aprobadas y 508 combinaciones de caso y navegador con resultado final satisfactorio**. Son 127 casos en Chromium, Firefox, WebKit y Chromium móvil simulado. El total reúne dos tandas con controles repetidos contabilizados una sola vez. No equivale a 508 funciones independientes ni a una certificación del dispositivo.

| Tanda local | Qué se ejecutó | Resultado |
| --- | --- | --- |
| Comprobación de recursos | Versión del caché, sintaxis, manifiesto, íconos, inventario, registro maestro y ampliación | 44 recursos esenciales y 8 componentes comprobados |
| Pruebas de unidad | npm run test:unit | 14 de 14 |
| General | npm test con cuatro trabajadores | 494 de 496. Quedó el contraste durante la entrada de la pantalla en WebKit y en móvil |
| Cierre | Playwright sobre layout, quality, ready y pwa con un puerto local alternativo | 96 de 96, incluidos los dos fallos previos y 12 combinaciones nuevas |
| Repetición dirigida | Arranque, contraste del encabezado y accesibilidad, dos pasadas en las cuatro configuraciones | 24 de 24, ya incluidas en el cierre |

Para repetir todos los casos desde la raíz, instalá las versiones fijadas y los motores de Playwright. El comando de validación local es `npm test`. La ejecución remota del [código final en GitHub Actions](https://github.com/ppdperez-hue/Auladoc/actions/runs/51103025224) se consulta por separado. El resultado anterior corresponde al entorno local.

## Correcciones y alcance

- [0597045](https://github.com/ppdperez-hue/Auladoc/commit/059704519c70a76b204ff6e85e6db33525e35fd1) agregó los pasos iniciales, el indicador de perfil, el acceso alternativo y la distribución del espacio docente. Se ajustaron etiquetas y grillas al ampliar texto, además del ancho de las opciones largas en WebKit.
- Se corrigió el control de licencias al incorporar las fuentes Inter y Manrope. Cuatro pruebas que buscaban nombres en toda la página ahora verifican la tarjeta visible de la institución. Antes coincidían también con entradas del selector.
- [83afc67](https://github.com/ppdperez-hue/Auladoc/commit/83afc67018a51c851656d40aa26acf2cce3e0e6a) eliminó la pérdida transitoria de contraste. El control de origen de red compara las solicitudes con el servidor configurado. Antes confundía el cambio del puerto 4173 al 4174 con una conexión externa.
- Las pruebas nuevas abarcan alta privada, bloqueo manual, inactividad con reloj simulado, frase incorrecta, recuperación, cierre de sesión, borrador sin conexión, consulta de listas, acciones desde teclado, paletas, diseño sin padrón y seguimiento documental. Se restauró un respaldo cifrado completo en otro navegador vacío y otro parcial por institución.
- Se verificó la identidad de los 49 archivos de distribución con las fuentes del repositorio. El paquete tiene la caché `da26674d2eafcaf66af2`, el Service Worker, la entrada alternativa y las licencias de los componentes locales. La vista previa indicó disponibilidad sin conexión. La prueba del sitio en el teléfono del propietario sigue abierta.

## Qué falta para una liberación general

La aplicación es de uso local. Falta confirmar instalación y descargas en equipos físicos, revisar políticas institucionales, condiciones académicas y seguridad con los responsables y completar la infraestructura autorizada de cuentas, permisos y sincronización. El acceso privado al sitio no sincroniza la información entre equipos. El registro de asistencia mantiene una lista por materia y fecha. No se habilitó evaluación en línea. El plan ampliado conserva sus verificaciones físicas pendientes.

[Guía del primer día](inicio-docente.md) · [Plan maestro](registro-maestro.md) · [Ampliación](ampliacion.md) · [Protocolos físicos](pruebas-manuales.md)

## Cobertura de navegador por archivo

Se indica la última tanda que cubrió cada archivo. El detalle de las acciones y comprobaciones se encuentra en el enlace de cada fila.

| Archivo | Tanda | Casos | Pasaron |
| --- | --- | ---: | ---: |
| [academic.spec.js](../tests/academic.spec.js) | General | 10 | 40 |
| [archive-guard.spec.js](../tests/archive-guard.spec.js) | General | 4 | 16 |
| [attendance-review.spec.js](../tests/attendance-review.spec.js) | General | 3 | 12 |
| [calendar-range.spec.js](../tests/calendar-range.spec.js) | General | 3 | 12 |
| [campuses.spec.js](../tests/campuses.spec.js) | General | 3 | 12 |
| [catalog.spec.js](../tests/catalog.spec.js) | General | 4 | 16 |
| [cycles.spec.js](../tests/cycles.spec.js) | General | 4 | 16 |
| [dashboard.spec.js](../tests/dashboard.spec.js) | General | 5 | 20 |
| [ensayo.spec.js](../tests/ensayo.spec.js) | General | 5 | 20 |
| [exchange.spec.js](../tests/exchange.spec.js) | General | 7 | 28 |
| [followup.spec.js](../tests/followup.spec.js) | General | 8 | 32 |
| [history-volume.spec.js](../tests/history-volume.spec.js) | General | 2 | 8 |
| [indicators.spec.js](../tests/indicators.spec.js) | General | 2 | 8 |
| [layout.spec.js](../tests/layout.spec.js) | Cierre | 3 | 12 |
| [module-json.spec.js](../tests/module-json.spec.js) | General | 4 | 16 |
| [pilot.spec.js](../tests/pilot.spec.js) | General | 6 | 24 |
| [preview.spec.js](../tests/preview.spec.js) | General | 1 | 4 |
| [protection.spec.js](../tests/protection.spec.js) | General | 3 | 12 |
| [pwa.spec.js](../tests/pwa.spec.js) | Cierre | 6 | 24 |
| [quality.spec.js](../tests/quality.spec.js) | Cierre | 7 | 28 |
| [ready.spec.js](../tests/ready.spec.js) | Cierre | 8 | 32 |
| [reschedule.spec.js](../tests/reschedule.spec.js) | General | 5 | 20 |
| [sittings.spec.js](../tests/sittings.spec.js) | General | 3 | 12 |
| [storage.spec.js](../tests/storage.spec.js) | General | 11 | 44 |
| [trajectory.spec.js](../tests/trajectory.spec.js) | General | 6 | 24 |
| [workload.spec.js](../tests/workload.spec.js) | General | 4 | 16 |
| **Total** | | **127** | **508** |
