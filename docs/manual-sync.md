# AulaDoc · Consulta de asistencia y ensayo de sincronización

> **22/12/2026 · Sin pruebas.** [Recuperación de la cola y resolución conjunta de conflictos](continuidad-22dic.md). Los recuentos y evidencias anteriores conservan su fecha de corte.

21/12/2026 · [Resultados](informe-sync.md) · [Registro por requisito](registro-sincronizacion.md) · [Manual general](manual.md)

## Volver a la lista desde el celular

En el ensayo privado de la rama general, abrí **Inicio → Ver última lista**. Aparecen la fecha, la materia y los estados de cada estudiante. Buscá por nombre o filtrá por presente, ausente, justificado, tardanza o sin registro. Un alumno sin marca queda identificado como tal.

- Para otra fecha, usá **Historial de asistencia → Ver lista**. Si habías consultado otra lista y la revisión local no cambió, **Retomar consulta** vuelve a esa fecha.
- La última lista guardada puede corresponder a una corrección de una clase anterior. Si una copia antigua carece de esa referencia, Inicio identifica la asistencia más reciente por fecha.
- Para modificar, elegí **Editar esta lista**. Una cursada cerrada permite consulta. Si todavía no hay listas, primero guardá la asistencia de una materia.
- En la guía con datos de ejemplo puede aparecer **Ver lista del 31/03/2025**. Si la instalación conserva la edición anterior, terminá cualquier formulario, guardá un respaldo y usá **Menú → Buscar actualización**.

El acceso se verificó en [dev-v070](https://github.com/ppdperez-hue/Auladoc/tree/fa335b726167a2900ff9937cda6f878f80a659dd). La rama de sincronización sigue separada. Abrir la aplicación en otro teléfono, otro perfil o con otro origen no recupera automáticamente lo que guardó el dispositivo anterior. No borres los datos del navegador para actualizar.

## Qué está disponible

La edición de uso habitual y el ensayo privado siguen guardando información local. La sincronización que se describe a continuación es un laboratorio técnico de la rama **dev-sync**, con información inventada. No pide una cuenta de Google, no se instala en producción y no habilita un servidor externo.

**No tenés que configurar nada ahora.** Para trasladar datos de prueba entre instalaciones independientes, conviene conservar una copia JSON cifrada y ensayar la restauración en un perfil vacío.

## Instalar el laboratorio en una PC de desarrollo

Usá una copia de la rama dev-sync en una carpeta separada, Node 24.12 o posterior de la serie 24 y un perfil de navegador de pruebas. En la raíz ejecutá lo siguiente.

```sh
node sync/lab/server.mjs
```

El proceso ofrece dos orígenes locales. Abrí [el primer perfil](http://127.0.0.1:43171/Auladoc/) y [el segundo perfil](http://127.0.0.1:43172/Auladoc/) en esa PC. Ambos usan un único servidor simulado en memoria. Cada puerto tiene su propia base local. Son direcciones del equipo de pruebas, sin acceso desde otra PC o celular. No se sirven claves de Firebase ni se habilita el Service Worker del laboratorio.

1. En el primer perfil creá una institución, una materia y dos alumnos inventados. Tomá una lista con una tardanza y una ausencia justificada. Volvé al inicio.
2. Abrí **Sincronización · laboratorio local**. Definí una frase ficticia de 12 caracteres o más, exclusiva para el ensayo. Dejá vacío el campo de vinculación. Al desbloquear por primera vez, los registros locales quedan preparados para su envío al simulador.
3. Pulsá **Sincronizar ahora**. Si hay más de 40 cambios, repetí hasta terminar. Revisá pendientes, conflictos y última sincronización completa.
4. Abrí **Ver código de vinculación**. Copiá el código de forma privada y cerrá el panel. Contiene la sal y una comprobación cifrada, sin la frase. Evitá enviarlo por chat o guardarlo junto con la frase.
5. En el segundo perfil vacío usá la misma frase y pegá el código. Desbloqueá y sincronizá. Comprobá la materia y la lista. Registrá una nota igual a cero en ese perfil y sincronizá ambos nuevamente. La nota debe conservarse como cero.
6. Usá **Pausar** para trabajar localmente con el perfil desbloqueado. **Reanudar** vuelve a permitir los envíos. La opción **Al reconectar** se activa expresamente y funciona con la página abierta. Cerrá formularios antes de recibir cambios. La conexión a la red por sí sola no confirma que el servidor responda.
7. Con cambios incompatibles, abrí **Revisar conflictos**. Compará ambos valores. **Conservar este equipo** prepara una nueva revisión. **Conservar servidor** adopta la otra versión. La decisión alcanza todas las revisiones locales indicadas para ese registro. Si el otro equipo volvió a cambiarlo, compará de nuevo. Sincronizá ambos al terminar.

**Bloquear sincronización** descarta la referencia a la clave y limpia los campos del panel. También existe un cierre por inactividad de diez minutos. La base académica local sigue legible. Para evitar escrituras desconectadas de la cola, hay que desbloquear el perfil vinculado antes de volver a guardar. La aplicación habitual, sin vínculo, sigue funcionando localmente.

## Respaldar, recuperar y salir

- Antes de migrar, reemplazar o descartar un perfil, usá **Respaldo cifrado** y guardá el archivo fuera de ese equipo. Conservá la frase del respaldo separada de él. El JSON común contiene datos legibles.
- Para recuperar una copia, abrila en una instalación local independiente y vacía. Revisá la vista previa, restaurá, cerrá y volvé a abrir. Compará instituciones, materias, alumnos, listas y calificaciones. El JSON académico no incluye credenciales, recibos, cola ni cursores. No sirve para clonar el estado del transporte.
- Para reingresar al mismo perfil, ingresá su frase. Para agregar un segundo perfil necesitás el código del primero y la misma frase. Si falla el desbloqueo, conservá la base y revisá la frase y el perfil. Perder ambos mecanismos de acceso impide reconstruir los datos remotos cifrados del ensayo. No hay recuperación de clave mediante Google.
- Si se agota el espacio o el navegador informa una falla de guardado, verificá el último registro confirmado y exportá una copia. La operación fallida puede requerir que vuelvas a cargarla. No elimines la base, la caché o los pendientes como primera medida.
- Si se alcanza el límite preventivo, seguí trabajando localmente, exportá y esperá a que se renueve el presupuesto estimado. Nunca habilites facturación para reanudar un ensayo.
- El servidor de prueba pierde su contenido al finalizar el proceso. Un perfil que ya estaba vinculado detecta la ausencia del servidor anterior y se frena. Para un nuevo ensayo usá perfiles de prueba nuevos y una copia académica verificada. Nunca borres ni reutilices el origen de producción.

## Protocolo físico posterior, todavía sin habilitar

El protocolo de [18 pasos S21](registro-sincronizacion.md#s21--pruebas-físicas-que-deberá-realizar-el-propietario) queda reservado para una candidata de dos equipos y un servicio de ensayo aprobados. La ejecución requiere cuenta de pruebas, origen aislado, ninguna forma de pago y únicamente datos ficticios.

| Etapa | Acción futura | Comprobación |
|---|---|---|
| 1–3 | Instalar o actualizar en PC y celular. Vincular la misma cuenta de prueba. | Misma versión, perfiles independientes y acceso limitado a ese titular. |
| 4–6 | Crear institución, materia y dos alumnos ficticios. | Cantidades y nombres idénticos tras sincronizar. |
| 7–10 | Guardar asistencia desde el celular y consultarla en PC. Guardar 0 en PC y comprobarlo en el celular. | Tardanza y justificación independientes, cero distinto de una celda vacía. |
| 11–13 | Sin red, editar la lista. Cerrar, reabrir y reconectar. | La edición sobrevive y se confirma una sola vez. |
| 14–16 | Cambiar la misma nota en ambos equipos. Elegir una versión y volver a sincronizar. | Se ven ambas versiones y se conserva exactamente la elegida, sin duplicados. |
| 17–18 | Restaurar una copia en un perfil vacío y revisar las cuotas y el plan. | Mismos totales, sin facturación ni costos. |

Anotá fecha, versión, equipo, navegador, paso y resultado. Si algo falla, conservá el respaldo y evitá nuevas escrituras sobre la prueba afectada. Las capturas deben ocultar cualquier dato personal y el código de vinculación.
