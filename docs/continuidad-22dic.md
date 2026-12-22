# AulaDoc · Continuidad del laboratorio de sincronización

**22 de diciembre de 2026 · dev-sync · Cambios sin ejecutar ni validar**

El punto de partida fue [1ccfaf9](https://github.com/ppdperez-hue/Auladoc/commit/1ccfaf97e9c311e6e54acd1582fc127fa5aba348). El [cambio 858a605](https://github.com/ppdperez-hue/Auladoc/commit/858a6053e268bdc128913cd02f57bd79d3a0b294) queda aislado de la aplicación docente de `dev-v070` y de producción. No se habilitó ningún proveedor, no se ingresaron credenciales y no se contrataron servicios. La cuenta del laboratorio es ficticia y su transporte permanece local.

## Qué se agregó

| Referencias | Cambio en el código | Estado de este corte |
| --- | --- | --- |
| S10, S18.14, S18.17 y S19.12 | Paquete de continuidad que incorpora la base académica actual, operaciones pendientes, conflictos, datos de vinculación, revisiones y posición de descarga | Implementación pendiente de validación |
| S07.13 y S07.14 | Alternativa para extraer únicamente la base académica con la contraseña del archivo al perder la frase original | Parcial. La frase de sincronización sigue siendo necesaria para continuar la réplica |
| S12 y S19.04 | Elección explícita de varias versiones y resolución en una transacción local | Parcial. Sigue pendiente la atomicidad en el proveedor |
| S15 y S24 | Recuperación en un equipo vacío con nueva identidad de equipo, pausa activa y automatización desactivada | Implementación pendiente de validación |
| S20, S21 y S25 | Regresión, comprobaciones físicas e integración de las ramas | Aplazadas a la fase de validación |

La [matriz de 384 entradas](registro-sincronizacion.md) y el [informe anterior](informe-sync.md) conservan su corte. Los resultados anteriores corresponden al código anterior. En este bloque se omitieron pruebas y CI por instrucción del responsable.

## Operación prevista en la interfaz

Usar exclusivamente los datos ficticios y el entorno aislado del [manual](manual-sync.md). La base local del laboratorio permanece legible al cerrar la sincronización. Los perfiles privados de la rama docente todavía no están integrados con este entorno.

**Conservar pendientes**

1. Finalizar cualquier edición y volver al inicio. En el panel desbloqueado elegir **Descargar con pendientes**.
2. Elegir y repetir una contraseña de 12 caracteres o más. Usar una contraseña distinta de la frase de sincronización. Conservar ambas por separado del archivo.
3. El archivo contiene el último estado de los datos del laboratorio y su cola. No incluye la frase, el historial completo de cambios, la papelera ni las instantáneas antiguas. El límite de esta edición es de 100 MiB por archivo y 50.000 operaciones. Una descarga iniciada no acredita que el archivo haya quedado guardado o sea restaurable.
4. Conservar el origen y la copia previa. No reutilizar la copia para abrir dos réplicas simultáneas con los mismos cambios pendientes.

**Recuperar en un perfil nuevo**

1. Desde el laboratorio sin vincular elegir **Recuperar con pendientes**. Se requiere una instalación de datos vacía en su primera revisión.
2. Seleccionar el paquete, indicar su contraseña y la frase original. Revisar el recuento y confirmar el destino. El código comprueba estructura, propietario, protocolo, orden, revisiones y correspondencia entre las últimas operaciones locales y la copia académica.
3. La recuperación está diseñada para iniciar en pausa. Revisar primero los datos y la disponibilidad del mismo servidor de laboratorio. El servidor temporal se puede haber vaciado. No se debe forzar un envío a un servidor desconocido o recreado.
4. Ante la pérdida de la frase, elegir **Recuperar solo datos académicos**. Se abre la vista previa habitual del reemplazo. Esa vía deja fuera operaciones pendientes, metadatos y conflictos. Conservar el paquete por si se recupera la frase. Si falta la contraseña del paquete tampoco se puede abrir su contenido.

**Resolver conflictos relacionados**

En **Revisar conflictos**, comparar los datos y las eliminaciones de cada registro. Para resolver varios juntos, seleccionar en cada uno la versión local, la del servidor o dejarlo pendiente. Aplicar la selección conjunta de hasta 50 registros. Los botones individuales siguen disponibles para decidir sobre una sola fila.

La réplica solicita las versiones actuales antes de confirmar. Si detecta un cambio, requiere volver a comparar. Las reservas de cuota y una versión remota más reciente pueden quedar registradas aunque se suspenda la decisión. El conjunto de datos y la cola se aplican mediante el enlace de IndexedDB. El envío posterior de versiones locales sigue siendo por operación. Las versiones y los recibos del servidor conservan sus reglas anteriores.

## Límites y próximos pasos

- `sync/emergency.mjs` contiene el formato interno y los controles de continuidad. `sync/replica.mjs` gestiona la recuperación y las decisiones. `sync/panel.mjs`, `sync/lab/bootstrap.mjs` y `sync/lab/server.mjs` conectan el panel y el transporte del laboratorio.
- Falta validar copias alteradas, fallos de almacenamiento, reanudación, conflictos entre eliminaciones y registros dependientes, pérdida de una confirmación, permisos y comportamiento en dos dispositivos. No hay evidencia de esta revisión en ejecución.
- La recuperación del acceso remoto, la rotación de las claves de sincronización y la autenticación real siguen pendientes. No hay una cuenta de Google o un proyecto remoto habilitado. La base y la cola de producción permanecen fuera de este alcance.
- Antes de reunir las ramas se deberá resolver el almacenamiento compartido, los nuevos datos privados y borradores, la compatibilidad de los respaldos y las diferencias de caché. Mantener aislada la referencia previa para volver al código anterior. No abrir con ese código una base que ya tenga operaciones nuevas pendientes.

