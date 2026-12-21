# Sincronización y gestión institucional · práctica aislada

## Ensayo de réplica personal · diciembre de 2026

El [informe actualizado](informe-sync.md) describe el protocolo 2 y las pruebas de IndexedDB, Firestore emulado, perfiles y conflictos. El [laboratorio de dos puertos](manual-sync.md) y el siguiente piloto institucional son ensayos independientes. Ninguno está habilitado en producción.

## Qué se puede usar hoy

La aplicación docente usa IndexedDB en cada dispositivo. No enlaza cuentas, no sube padrones ni envía datos por red. La alternativa actual para trasladar una base ficticia es un respaldo con contraseña, restaurado después de revisar su alcance. No hay combinación automática entre dos bases reales.

El directorio [pilot](../pilot/) implementa un servicio de prueba con SQLite en memoria en un puerto local aleatorio. Permite ejercitar autenticación por código temporal, autorización en el servidor, lecturas limitadas y conflictos de una nota por inscripción. No lee la base docente, no ofrece importación de usuarios ni acepta campos libres del padrón. El servicio se borra al detener el proceso. No se debe exponer en Internet ni conectar a datos reales.

### Probar el piloto

1. En la carpeta raíz, con Node 22 actualizado que incluya `node:sqlite` o Node 24, ejecutá `node pilot/server.mjs`. En Node 22 puede aparecer el aviso de SQLite experimental. Copiá la dirección de la consola en una pestaña. Será distinta a la de la PWA.
2. Ingresá el código temporal de Docente. Abrí otra pestaña y utilizá el segundo código del mismo docente. Cada código admite un ingreso en 15 minutos. La sesión vive en memoria durante 30 minutos como máximo. Si recargás, necesitás un código nuevo.
3. Modificá a 8 la primera nota en una pestaña. Sin refrescar la segunda, probá poner 9. Revisá el conflicto y elegí conservar la actual o confirmar tu reemplazo. El servidor vuelve a comprobar la revisión. Para probar la cola, desconectá la pestaña desde las herramientas del navegador y guardá una nota ficticia. Al volver a conectar hay un reintento. También podés usar **Actualizar**. Esperá el aviso de que el pendiente se guardó antes de cerrar.
4. Para probar el reingreso, desconectá la primera pestaña, registrá un cero y esperá a ver **Pendientes cifrados**. Cerrá esa pestaña. Volvé a conectarte, ingresá desde el mismo navegador con el tercer código de Docente y comprobá el cero o resolvé el conflicto que aparezca.
5. Cerrá sesión. Probá como Estudiante A y compará con Directivo. Cerrá el proceso con Ctrl+C. Los códigos y el conjunto de prueba pierden vigencia.

### Pendientes del simulador

Antes de enviar una calificación o un retiro, el navegador guarda en IndexedDB el cambio con su identificador único y la versión de partida. **Actualizar**, la reconexión o un nuevo ingreso del mismo docente reintentan el envío. Si se pierde la respuesta, el servidor reconoce la operación y evita una segunda modificación. Ante un conflicto, **Conservar actual** mantiene la versión del servidor. **Aplicar mi cambio** pide confirmación y vuelve a cotejar esa versión. Con un cambio intermedio hay que decidir de nuevo.

La base de práctica `AulaDocPiloto` guarda en `pendientes` el lote cifrado con AES-GCM, un vector aleatorio y una revisión. La revisión y el identificador opaco del docente se autentican junto con el contenido. Al escribir, una sola transacción contrasta la revisión leída con la existente. Si otra pestaña se adelantó, la pantalla pide actualizar. No se conserva un código de acceso o sesión en el disco. La clave se entrega a la sesión de ese docente y existe solo durante esa ejecución local. Al cambiar de rol, los pendientes previos se ocultan. Si el lote no puede verificarse, se frena el envío y se conserva para diagnóstico.

Cuando se confirma todo el lote se borra su entrada. Al parar el proceso, cualquier lote sin enviar queda ilegible. Para retirar esos restos, borrá el almacenamiento **solo del origen local del piloto**. La base SQLite es efímera. Esta práctica no sirve como copia externa, no cifra el espacio docente de la aplicación y no ofrece recuperación entre equipos. La implementación está limitada a resultados ficticios de una evaluación por matrícula. Queda pendiente el resto de las entidades, la administración duradera de claves y el servicio institucional.

### Permisos comprobados en el entorno de práctica

| Rol | Lectura | Escritura |
| --- | --- | --- |
| Docente | Solo sus cursos y matrículas de su institución | Calificación existente o nueva, de 0 a 10, o retiro controlado |
| Estudiante | Materia, nota y estado propios | Ninguna |
| Directivo y Secretaría | Promedios, inscripciones, bajas y faltantes por carrera y materia de su institución | Ninguna |
| Bedelía | Nombres, materias y estado de inscripción, sin notas | Ninguna |
| Administrador | Cantidad de cuentas por rol de su institución | Ninguna en esta demostración |

El servidor deriva la identidad de la sesión, restringe el origen y verifica institución, inscripción y curso del docente antes de cada cambio. Los identificadores, versiones y marcas de eliminación se omiten en la respuesta estudiantil. [El esquema SQL](../pilot/schema.sql) separa escuelas, integrantes, materias, matrículas, calificaciones y operaciones. Un UUID asociado a quien actúa sirve para reconocer reintentos. Se verifica la huella de la operación. Un ID repetido con contenido diferente se rechaza. La nota y la operación se registran en la misma transacción. La baja conserva versión para impedir que una edición vieja la reponga. Las pruebas cubren rechazo, repetición, conflicto, nueva modificación durante la decisión y cierre de sesión.

## Arquitectura de destino

1. **Cuenta y pertenencia**. Separar espacio personal e institucional y asociar una identidad verificada a múltiples membresías. Usar ID interno e identificador del emisor, sin usar DNI o correo como clave de autorización. Una dirección de correo compartida no demuestra pertenencia.
2. **Modelo relacional**. Institución → sede → carrera → oferta por ciclo y comisión → matrícula. La materia y el docente se relacionan por asignación. Separar sesión de clase, marca de asistencia por matrícula, unidad, evaluación, intento, corrección y condición confirmada. Cada entidad tiene organización, UUID, versión, fecha de cambio y marca de retiro. Usar claves compuestas y unicidad en la base para impedir cruces de organizaciones. Agenda y actividades personales pertenecen exclusivamente a su titular. Las observaciones internas nunca se incluyen por defecto en la proyección estudiantil.
3. **Persistencia sin red**. Al habilitar una cuenta, utilizar base separada por titular y organización. Registrar en una transacción el cambio local y su operación pendiente con versión de partida. Vincular la cola al propietario y dispositivo. No reutilizar las operaciones de otra cuenta tras cerrar sesión. La cola duradera de la aplicación personal sigue desactivada.
4. **Transporte**. Con sesión válida y conectividad, enviar lotes pequeños por HTTPS y reintentar con espera creciente. Confirmar solo operaciones que el servidor reconoció. Traer desde un cursor monotónico cambios y bajas, descartar duplicados y avanzar el cursor junto con la escritura local. Detener la cola si expiran permisos o credenciales. Avisar al docente de cambios pendientes o en conflicto.
5. **Conflictos**. Si se modifica el mismo registro, devolver la versión autorizada y pedir una resolución explícita. Conservar la propuesta local hasta el acuse. No usar el reloj del celular para decidir. Mantener bajas hasta que todos los dispositivos autorizados hayan confirmado o se requiera una carga completa.
6. **Operación**. Separar pruebas y producción. Versionar migraciones, aplicar permisos mínimos, probar restauración aislada, revocación de dispositivos y rotación de claves. Activar copias externas cifradas con fecha, huella y responsable. Acordar plazo máximo de recuperación y pérdida tolerable de datos. Simular la pérdida de un equipo y validar conteos y relaciones antes de permitir sincronización real.

## Alternativas de plataforma

La primera candidata para un ensayo controlado es PostgreSQL por los vínculos entre matrícula, materia, cursada y evaluación y las restricciones transaccionales. La [licencia de PostgreSQL](https://www.postgresql.org/about/licence/) permite evaluar alojamiento propio. El mantenimiento exige administrar parches, certificados, copias y disponibilidad.

| Alternativa | Límites de referencia consultados | Implicancia para AulaDoc |
| --- | --- | --- |
| [Supabase](https://supabase.com/pricing) con PostgreSQL | Gratis con 500 MB de base y 50.000 usuarios activos mensuales. Pro anunciado desde USD 25 al mes, con consumos adicionales posibles. | Probar políticas por fila, límites de espacio, pausas y recuperación. Los adjuntos y las copias pueden agotar la capacidad. |
| [Firebase y Firestore](https://firebase.google.com/docs/firestore/quotas) | Cuota sin cargo de 1 GiB, 50.000 lecturas, 20.000 escrituras y 20.000 eliminaciones diarias, sujeta a condiciones. | Los tableros y escuchas de muchas materias pueden multiplicar lecturas. Requiere un modelo documental y reglas específicas de acceso. |
| Instalación local actual | Sin nuevo abono ni contratación. | El dispositivo aporta espacio y disponibilidad. No resuelve la pérdida física por sí solo. |

Son referencias para estimar, sin alta de cuentas ni elección contractual. Antes de decidir se debe medir una carga representativa y revisar precios, ubicación de datos y condiciones vigentes. Con Supabase se exigiría [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) con denegación predeterminada, políticas para lectura y escritura, controles de pertenencia y pruebas negativas por rol. Ninguna clave privilegiada se entrega al navegador.

## Integraciones evaluadas

- [OpenID Connect de Google](https://developers.google.com/identity/openid-connect/openid-connect) podría aportar identidad. El servidor deberá verificar emisor, audiencia, caducidad y estado de la sesión. Se propone doble factor para roles con acceso amplio, sesiones revocables, renovación limitada y cookies seguras. El alta y la asignación de permisos seguirán bajo control de la institución.
- [Drive](https://developers.google.com/workspace/drive/api/guides/api-specific-auth) puede ser un destino opcional para copias protegidas con selección de archivos y alcance reducido, por ejemplo `drive.file`. Hoy se guardan enlaces. Se aplazan los binarios hasta resolver cuota, tamaño de respaldos, duplicados, adjuntos borrados y tratamiento de documentos personales.
- [Sheets](https://developers.google.com/workspace/sheets/api/limits) se considera un canal de intercambio. Una integración debería leer por lotes, mapear encabezados, mostrar diferencias, pedir confirmación para escribir y respetar cuotas. La base transaccional queda separada de la planilla. Hoy se admiten los archivos XLSX y CSV que se exporten desde las plataformas.
- [Calendar](https://developers.google.com/workspace/calendar/api/guides/auth) podría usar un calendario específico y permisos acotados. Actualmente se exporta ICS por evento. Faltan identidad remota, permisos, reconciliación de cambios y pruebas de entrega con la aplicación cerrada.
- Los mensajes para correo y WhatsApp quedan como borradores y registros manuales. Las plataformas educativas requieren una exportación autorizada o una API institucional. No se comparten credenciales ni se extrae información de portales restringidos.

Para habilitar datos reales faltan una fuente institucional autorizada de identidades, configuración de infraestructura, revisión de permisos y protección de datos, pruebas de recuperación, autorización y un plan de mantenimiento.
