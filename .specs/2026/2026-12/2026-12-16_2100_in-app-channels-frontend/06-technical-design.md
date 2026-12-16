# Diseño técnico

## Composición

`AppSidebar` conserva el rail y el pane; Colaboración inyecta una sección dinámica en el pane, manteniendo el sheet móvil. `/dashboard/channels` y `/dashboard/channels/[channelId]` usan NextDashboardShell y canvas de altura disponible. La vista tiene encabezado compacto, flujo cronológico scrolleable y estados de carga/vacío/error.

## Contrato

Listas `GET /v1/in-app-channels`, `/all`, `/archived`; conteos `/unread-counts`; ventana `/:id/entries/window`; `PATCH /:id/read`; CRUD/status; `GET /v1/users/options?is_internal_staff=true`; `GET /v1/in-app-event-types/options`; bandeja `/v1/in-app-notifications`. Se consume el envelope mediante `jsonRequest` y se respeta su paginación.

## Acceso

`DashboardViewAccessBoundary` acepta explícitamente un modo de entrada autenticada. El host ya usa `AuthGuard`; los endpoints de lectura resuelven membresía, VIEW_ALL y VIEW_ARCHIVED. `useDashboardViewAccess().can()` gobierna acciones y opciones.

## UI

Tokens actuales `--workspace-*`, `--module-*`, `--control-*`, `--dashboard-navigation-*`; ninguna paleta local. Scroll de entradas dentro del canvas. Controles con foco y nombre accesible. Móvil usa sheet existente y flujo de una columna.
