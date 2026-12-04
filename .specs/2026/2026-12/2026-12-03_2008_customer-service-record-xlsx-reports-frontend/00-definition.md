# Descarga XLSX de registros de servicio

Definition status: completed
Implementation ready: yes
Implementation status: completed
Validation status: completed — matriz completa confirmada por el usuario
Spec status: completed

## Objetivo

Permitir descargar los reportes **Servicios** y **Cuentas por cobrar** desde las tablas de administración y facturación. El archivo se genera en el API en cada solicitud y se entrega en esa misma operación.

## Alcance y aceptación

- Integrar los endpoints de exportación ya implementados en backend, con la búsqueda y los filtros aplicados en el listado del módulo correspondiente. Exportar todas las coincidencias, sin limitar a la página visible.
- Mostrar la acción en la barra de ambas tablas de Next Dashboard, únicamente bajo el acceso READ que ya protege cada ruta. El API vuelve a autorizar la petición.
- Mostrar estado de descarga, impedir dobles solicitudes y comunicar errores. Un listado vacío puede producir un XLSX con encabezados.
- Descargar bytes XLSX con nombre de archivo del servidor cuando sea legible; usar un nombre local estable cuando CORS no exponga `Content-Disposition`.
- Mantener ES/EN, teclado, estados de foco, tamaños de pantalla y composición actual. No cambiar DataTable, la navegación, los filtros ni las otras tres vistas administrativas.
- No se agregan permisos, rutas, endpoints, datos persistidos ni pruebas automatizadas. La validación manual corresponde al usuario.

## Decisiones abiertas

Ninguna crítica. La implementación se basa en el contrato vigente del handoff del API.
