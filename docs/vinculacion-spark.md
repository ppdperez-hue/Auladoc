# AulaDoc 2027 · Ensayo privado entre computadora y celular

**23/12/2026 · RC2 de integración · Solo datos ficticios.** El ensayo utiliza una dirección separada. No borres la instalación anterior, no copies tu base docente real y no desinstales la aplicación que ya utilizabas.

[Abrir el ensayo privado](https://auladoc-sync-privado.ochremoss8192.chatgpt.site/) · [Reglas listas para copiar](../sync/firestore.rules) · [Informe técnico y estado](integracion-2027.md)

## Qué necesitás

- La cuenta de ChatGPT propietaria del ensayo para abrir el sitio. Dentro de AulaDoc, la misma cuenta de Google en cada dispositivo para Firebase.
- Una frase de acceso al perfil privado y el código de recuperación que genera cada equipo. La frase de **sincronización** se comparte entre tus equipos. Elegí una frase larga, exclusiva y diferente de la anterior. Guardá ambas y los códigos fuera de los dispositivos.
- Una contraseña distinta para cada respaldo exportado. Nunca envíes por chat estas contraseñas, los códigos, tokens, archivos de servicio o credenciales administrativas.
- Hacé la configuración inicial en PC. El proyecto y las reglas se preparan una sola vez.

## 1. Crear el proyecto sin costo

1. Entrá en [Firebase Console](https://console.firebase.google.com/) con la cuenta de Google que vas a usar. Creá un proyecto nuevo exclusivo para este ensayo, con un nombre como **AulaDoc ensayo 2027**. Si ya existe uno exclusivo y vacío, usalo. Omití Analytics, herramientas de IA, Hosting y servicios adicionales.
2. Comprobá que el plan indique **Spark** y que no haya una cuenta de facturación asociada. Si se pide tarjeta, créditos de prueba, facturación o Blaze, detené la configuración. No vincules un proyecto de Google Cloud que ya tenga facturación.
3. En la descripción general del proyecto, elegí **Agregar app → Web** (icono `</>`). Registrá AulaDoc. Dejá Hosting desmarcado. En la configuración web ubicá **projectId**, **apiKey** y **appId**. Conservalos para copiarlos directamente en AulaDoc. El dominio de autenticación debe ser el estándar `projectId.firebaseapp.com`. No hace falta descargar nada ni compartir esos valores.
4. En **Authentication → Método de acceso**, habilitá solamente Google, elegí el correo de asistencia que pide Google y guardá. En **Authentication → Configuración → Dominios autorizados**, agregá exactamente `auladoc-sync-privado.ochremoss8192.chatgpt.site`, sin protocolo ni barra. No agregues comodines.
5. En **Firestore Database → Crear base de datos**, elegí la edición **Standard**, la base **(default)**, modo nativo y **modo de producción**. Dejá bloqueado el acceso. No uses modo de prueba. No actives bases adicionales, copias programadas del proveedor, recuperación a un punto en el tiempo ni eliminación por TTL.
6. La ubicación de Firestore no se puede cambiar en esa misma base. Para datos ficticios desde Mendoza, considerá Santiago (`southamerica-west1`) si está disponible. Es una propuesta por proximidad y requiere decisión del propietario. Antes de usar datos personales, hace falta revisar responsable, finalidad, conservación y transferencia internacional. Authentication procesa sus datos en Estados Unidos aunque se elija otra región para Firestore.
7. En la pestaña **Reglas** copiá **todo** [firestore.rules](https://github.com/ppdperez-hue/Auladoc/blob/dev-sync-integration/sync/firestore.rules) con el botón de copiar contenido de GitHub. Pegalo en el editor del proyecto de ensayo y publicá las reglas. No modifiques un proyecto compartido. Si hay un error, conservá la denegación de acceso. Todavía nadie tiene permiso desde la app.

## 2. Instalar y autorizar al primer equipo

1. Abrí [el sitio de ensayo](https://auladoc-sync-privado.ochremoss8192.chatgpt.site/) con conexión, sin incógnito. Si hace falta, entrá con la cuenta propietaria de ChatGPT. En Chrome o Edge usá **Instalar aplicación**. En Android, usá Chrome y el menú de instalación o de agregar a inicio. En iPhone o iPad usá Safari y **Compartir → Agregar a inicio**. Abrí después desde el icono y usá siempre esa instalación para esta prueba.
2. Creá un **perfil privado vacío** y anotá su código de recuperación. Desbloquealo. En **Menú → Instalación** comprobá que la app esté disponible sin conexión antes de desconectarte. Si el botón ofrece instalarla, completá la instalación primero. En esta etapa dejá vacío el espacio original sin cifrar.
3. Abrí **Menú → Sincronización**. También podés entrar por **Privacidad y perfiles**. Copiá solo los tres campos públicos de la web de Firebase y presioná **Preparar Google → Ingresar con Google**. Permití la ventana emergente de Google para el sitio si el navegador lo pide. Seleccioná tu cuenta y comprobá el correo que aparece.
4. El panel muestra el **UID**. En Firebase, entrá en **Authentication → Usuarios**, comprobá que el correo y el UID coincidan y copiá el UID exacto. No es el correo, el ID de proyecto ni el identificador de la app.
5. Volvé a **Firestore Database → Datos → Iniciar colección**. Usá `config` como ID de colección y `owner` como ID manual del documento. Agregá un campo de nombre `uid`, tipo **string** (cadena), valor igual a tu UID exacto. Guardá. El resultado es el documento `config/owner`. No se crea desde la aplicación. Verificá que no queden espacios al copiar.
6. Volvé a AulaDoc. Escribí y repetí la frase de **sincronización**, marcá la confirmación de ensayo con Spark y pulsá **Vincular perfil**. Confirmá que elegiste el proyecto correcto. Esperá **Sincronizado**, con cero pendientes y cero conflictos. No cargues datos reales.

## 3. Vincular el celular o una tablet

Instalá la misma dirección privada. Creá otro **perfil privado vacío**, anotá su propio código y desbloquealo. Repetí los pasos de conexión con los mismos tres campos de Firebase, **la misma cuenta de Google y la misma frase de sincronización**. El UID ya está autorizado. Confirmá la descarga y esperá **Sincronizado**. Si el dispositivo ya tiene registros, pasá a un perfil vacío. No borres datos para forzar la vinculación.

El primer equipo puede estar apagado una vez que confirmó su envío. El trabajo guardado sin conexión se conserva en el dispositivo de origen hasta que vuelva a abrirse la app con ese perfil desbloqueado y tenga red. Si se pierde ese dispositivo antes de enviar y sin respaldo, la nube no tiene esos cambios.

## 4. Trabajar y resolver incidentes

- Terminá los formularios con **Guardar**. Un borrador de lista es local. Para transferir la lista hay que confirmar **Guardar asistencia**. Si al cerrar y volver a abrir no encontrás la asistencia, usá **Inicio → Ver última lista** o **Listas de asistencia → Materia → Fecha → Ver**. Desde el celular también podés usar **Listas**.
- La app espera a que no haya formularios, diálogos o grillas abiertos. Con la app activa consulta al guardar, al volver a la ventana, al recuperar conexión y periódicamente, normalmente cada 90 segundos. También tenés **Sincronizar ahora**. Un envío en varios lotes puede tardar más. No depende de tareas permanentes con la app cerrada.
- Si dice **Conflicto**, tocá **Revisar conflictos**. Compará los campos de este equipo y el servidor. Una versión puede indicar “Eliminado”. Elegí solo lo que verificaste. Para varias bajas relacionadas usá **Aplicar selección**. Si otra persona o equipo cambió un dato mientras lo veías, volvé a comparar. Confirmá el resultado en el otro equipo.
- Si dice **Acceso denegado**, revisá proyecto, método Google, correo verificado, dominio, UID, documento de autorización y reglas. No abras la base. Si dice **Cuota agotada**, seguí guardando localmente, hacé una copia cifrada y consultá **Uso** en Firebase. No habilites facturación. La estimación es por equipo. Puede diferir de la oficial.
- Si una referencia relacionada impide sincronizar, descargá antes un paquete con pendientes en cada dispositivo. Revisá las últimas altas y bajas vinculadas en Historial y Papelera. No fuerces una restauración sobre el original.
- **Pausar** conserva las operaciones. **Reanudar** habilita de nuevo el envío automático. **Cerrar sesión de Google** desconecta esta sesión y conserva el vínculo y la cola. Para volver, usá **Preparar Google** e ingresá de nuevo. **Desvincular este equipo** solo se permite sin pendientes. Conserva los datos académicos del equipo y del servidor separados. Para recibir otra vez, usá un perfil nuevo y vacío.
- **Bloquear** protege el acceso en este equipo. Si perdés un dispositivo, protegé primero tu cuenta de Google y la de ChatGPT. Desde la consola del propietario, retirá temporalmente el documento de autorización del ensayo para denegar nuevas operaciones remotas de todos los dispositivos. No hay borrado remoto de lo que ya quedó en el equipo perdido. No elimines el usuario de Firebase para intentar recuperarlo.

## 5. Copias, actualización y recuperación

**Respaldo** genera un archivo cifrado independiente. Guardalo fuera del equipo. Existen también copias internas, papelera, historial y exportaciones cifradas por institución o materia. La sincronización incluye la situación actual, no reemplaza las copias anteriores. Al recuperar un archivo, verificá los datos en otro perfil privado vacío y sin vínculo antes de considerar un reemplazo.

**Descargar con pendientes** conserva además la cola, decisiones recientes, revisiones y conflictos. En el destino vacío, ingresá con el propietario, elegí **Recuperar con pendientes**, indicá el archivo, su contraseña y la frase original de sincronización. Se requiere el mismo perfil remoto accesible. La recuperación comienza en pausa, con otro ID de equipo. Compará antes de reanudar. No mantengas el origen y el destino editando simultáneamente una cola recuperada.

Si perdés la frase de sincronización, no se recupera con Google. Si aún tenés un perfil accesible, generá una copia académica cifrada independiente. Sin dispositivo accesible, frase o copia recuperable no hay garantía de recuperación. La contraseña de una copia tampoco se restablece. El código de recuperación del perfil local solo sirve para ese perfil en ese navegador mientras se conserve su almacenamiento.

Antes de actualizar, sincronizá, comprobá pendientes y guardá una copia cifrada. Cerrá formularios. Usá **Buscar actualización → Actualizar AulaDoc**. Si falla, usá **Recuperar versión** si hay versión anterior disponible. Evitá editar un perfil vinculado desde una versión que desconozca la cola. Conservá el navegador y sus datos hasta verificar la recuperación.

## 6. Lista de aceptación física de Pablo

Anotá por paso **bien**, **falló** o **pendiente**, con fecha, equipo y navegador. Ante una diferencia, detené la prueba de ese dato, conservá ambas copias y anotá el paso y el mensaje sin enviar información personal.

- [ ] 1. Instalé y abrí la dirección de ensayo en PC y celular. El modo sin conexión figura disponible.
- [ ] 2. Vinculé perfiles privados vacíos con la misma cuenta de Google y frase de sincronización.
- [ ] 3. Creé la institución ficticia “Escuela de prueba 2027”.
- [ ] 4. Creé “Materia de ensayo” con fechas y días de clase válidos.
- [ ] 5. Creé cuatro estudiantes ficticios A, B, C y D. Comprobé el padrón en el otro equipo.
- [ ] 6. En el celular guardé una lista con P, A, J y T. Esperé cero pendientes y cerré la app.
- [ ] 7. En PC abrí la lista y cotejé los cuatro estados y su fecha.
- [ ] 8. En la PC guardé dos notas, 0 y 8, y una clase en Libro de temas. Esperé confirmación y apagué la PC.
- [ ] 9. En el celular comprobé ambas notas, incluido el cero, y la clase.
- [ ] 10. Activé modo avión y comprobé que el celular no tuviera Wi-Fi.
- [ ] 11. Guardé otra lista en una fecha distinta y vi el pendiente.
- [ ] 12. Cerré y reabrí desde el icono sin red. Desbloqueé el perfil y revisé las dos listas.
- [ ] 13. Recuperé conexión. Dejé el perfil abierto en Inicio, sin pulsar sincronización manual.
- [ ] 14. Vi cero pendientes y comprobé en la PC que la segunda lista llegó una vez.
- [ ] 15. Pausé el celular. Cambié la nota de 8 a 7 allí y a 9 en PC. Tras confirmarse la PC, reanudé el celular.
- [ ] 16. Vi las dos versiones, elegí la correcta y comprobé que ambos equipos coincidieran.
- [ ] 17. Verifiqué cuatro estudiantes, dos listas, dos notas y una clase, sin duplicados. Probé sincronizar manualmente.
- [ ] 18. Creé una copia cifrada independiente y la conservé fuera del dispositivo.
- [ ] 19. Restauré la copia en un tercer perfil vacío, sin vincular, y comparé los registros.
- [ ] 20. Comprobé Spark y ausencia de facturación. Revisé el uso oficial en la consola.

La aceptación física anterior del 22/12 no cubre esta integración. Aun con estos veinte pasos aprobados, quedan la revisión de seguridad, la decisión institucional sobre tratamiento de datos y la autorización expresa antes de producción.

## Referencias de configuración

[Planes de Firebase](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) · [Cuotas y precios de Firestore](https://firebase.google.com/docs/firestore/pricing) · [Registro web](https://firebase.google.com/docs/web/setup) · [Google Authentication](https://firebase.google.com/docs/auth/web/google-signin) · [Creación de la base](https://firebase.google.com/docs/firestore/quickstart) · [Ubicaciones](https://firebase.google.com/docs/firestore/locations) · [Seguridad y privacidad](https://firebase.google.com/support/privacy).
