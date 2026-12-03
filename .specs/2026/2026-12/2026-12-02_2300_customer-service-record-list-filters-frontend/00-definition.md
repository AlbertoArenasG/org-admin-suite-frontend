# Filtros de listados de servicio a clientes

- Definition status: completed
- Implementation ready: yes — el usuario autorizó el ciclo completo el 2 de diciembre de 2026.
- Implementation status: completed
- Validation status: completed — el usuario confirmó las validaciones manuales.
- Spec status: completed

## Resultado y alcance

Integrar el contrato vigente de filtros de backend en los listados administrativo y de facturación de Next Dashboard. Mantener la búsqueda global existente y ampliar el diálogo de filtros con folio, cliente, contacto, estado operativo, tipo de servicio, equipo y referencias vigentes. El selector de período conserva un campo de fecha por vez; administración tendrá siete campos y facturación esos siete más cuatro fechas vigentes de facturación. Facturación mantiene su alcance SUBMITTED/INVOICED.

Las cinco vistas administrativas comparten el listado: tabla, lista y Kanban reflejan los filtros; calendario y Gantt conservan su consulta por rango independiente. No añadir filtros al portal externo ni reportes. No cambiar el componente genérico de filtros, permisos ni rutas.

## Criterios

1. Los filtros y la búsqueda se reflejan en la URL, se restauran al abrir un enlace, se envían al GET correspondiente y pueden limpiarse.
2. Contacto depende del cliente elegido; cambiar cliente limpia el contacto. Las opciones de cliente, contacto y tipo de servicio respetan los permisos ya derivados.
3. Un período abierto funciona con solo desde o solo hasta; al elegir otro campo de fecha se reemplaza el anterior.
4. Facturación ofrece fechas de emisión, entrega, pago estimado y pago real de datos vigentes y conserva la restricción de estados.
5. Los estados de carga, error y vacío mantienen el patrón actual de DataTable; ambos idiomas, temas y viewport móvil son utilizables.

Decisiones abiertas: ninguna. El usuario confirmó la validación manual.
