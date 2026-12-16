# Canales en Next Dashboard

## Composición

El rail conserva el contexto Colaboración como una sección del shell. El pane lateral presenta la lista dinámica de canales, búsqueda local de los cargados, carga paginada, conteos y archivados. La ruta del canal usa su ID; el nombre es una etiqueta y se puede repetir. El canvas muestra un encabezado compacto y un historial con scroll propio. En móvil se reutiliza el sheet de navegación existente.

## Acceso y estado

La vista requiere sesión, y el API decide la lectura por membresía o los permisos VIEW_ALL y VIEW_ARCHIVED. Crear, editar, archivar, reactivar y eliminar se muestran solo con sus permisos directos. Los usuarios internos se eligen desde la capacidad derivada USERS/READ_OPTIONS. El catálogo de eventos usa IN_APP_EVENT_TYPES/READ_OPTIONS.

El estado remoto se concentra en `features/in-app-channels` con Redux Toolkit; los estados efímeros del formulario, menú, búsqueda y scroll viven en los componentes. Al cerrar sesión se limpia el estado remoto de canales y avisos.

## Entradas y avisos

La ventana de entradas usa `anchor_entry_id`, `older_than` y `newer_than` para saltar a una entrada antigua y continuar en ambas direcciones. El enlace profundo es `/dashboard/channels/{channelId}?entry={entryId}`. Abrir un canal reconoce sus entradas si el usuario es miembro; VIEW_ALL solo permite leer. La campanita lista avisos paginados y muestra un enlace por canal con nombre legible e identidad por ID. No hay sondeo continuo ni notificaciones push en esta versión.

Los enlaces al recurso original se construyen en frontend según `origin` y las rutas accesibles por permiso; el API no conoce rutas del cliente. Los textos usan ES/EN y las superficies toman los tokens semánticos de Next Dashboard.

Al abrir un enlace `?entry=`, el canvas espera la ventana anclada devuelta por el API, centra la entrada y la resalta durante unos segundos. El efecto respeta movimiento reducido. `content` se presenta como texto simple; `formatted_content` se interpreta como Markdown sin HTML libre. Cuando existe `metadata.follow_up_status`, se muestra una insignia con la etiqueta y el color guardados al publicar la entrada. Los avisos anteriores a este formato conservan su presentación anterior.
