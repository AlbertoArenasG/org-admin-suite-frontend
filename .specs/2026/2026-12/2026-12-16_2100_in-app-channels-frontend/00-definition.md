# Canales en Next Dashboard

Definition status: completed
Implementation ready: yes — ciclo completo autorizado por el usuario el 16 de diciembre de 2026
Implementation status: completed
Validation status: completed — confirmada por el usuario el 16 de diciembre de 2026
Spec status: completed

## Objetivo

Integrar los canales, entradas, permisos, administración y avisos in-app del backend existente en Next Dashboard con una composición de lectura cómoda y consistente con el tema actual.

## Alcance

- Nuevo contexto Colaboración en el rail. Pane contextual con canales activos dinámicos y archivados identificados dentro de Canales; no añadir niveles de navegación.
- Lectura disponible para miembros autenticados sin permiso READ. VIEW_ALL y VIEW_ARCHIVED amplían la visibilidad según el API. Acciones de administración solo con su permiso específico.
- Vista de entradas con salto a una entrada enlazada, tramo anterior/posterior, reconocimiento de lectura al abrir canal y scroll interno. En móvil, el sheet existente sigue siendo el dueño de la navegación.
- Creación, edición (nombre inmutable), archivo, reactivación y eliminación lógica. Selector de usuarios internos y tipos de evento; permitir nombre duplicado y canales sin miembros/eventos.
- Bandeja de avisos solo cuando existan, con enlaces por IDs y nombre legible de canal. Cada canal decide si genera avisos; la lectura de canal y de aviso conserva el contrato backend.
- Estados de carga, vacío, error, responsive y traducciones ES/EN. Documentación viva y handoff actualizados.

## Fuera de alcance

Mensajes manuales, chat, reacciones, hilos, SSE, usuarios externos en el selector inicial, migraciones y modificaciones al backend. La validación manual la hace el usuario.

## Criterios

1. Un miembro sin permisos administrativos entra a su canal, ve entradas y las marca leídas. Un usuario sin membresía ni VIEW_ALL no lee ese canal.
2. Colaboración aparece para la sesión autenticada, muestra canales dinámicos y conteos sin duplicados; archivados requieren VIEW_ARCHIVED.
3. Abrir un aviso conduce a la entrada precisa aun si es antigua, con contexto y carga bidireccional. Canal archivado sin acceso muestra respuesta de acceso adecuada.
4. Crear/editar/archivar/reactivar/eliminar respeta permisos y errores del API. El nombre no se edita.
5. La composición mantiene proporciones, tokens semánticos y navegación responsive de Next Dashboard.

## Decisiones abiertas

Ninguna bloqueante.
