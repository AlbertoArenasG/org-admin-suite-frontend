# Análisis

NextDashboardShell ya separa rail, pane, canvas y scroll. El pane recibe entradas estáticas; la lista de canales será una composición dinámica acotada al contexto Colaboración. El boundary actual exige un permiso directo; se amplía explícitamente para permitir una vista autenticada, con autorización efectiva de lectura en el API y permisos de mutación en la interfaz.

El backend entrega listas paginadas de canales y una ventana cronológica por ancla o cursor. `PATCH /read` reconoce todas las entradas al abrir el canal; `GET` no modifica lecturas. La bandeja incluye `channel_name`, `channel_id` e ID de entrada.
