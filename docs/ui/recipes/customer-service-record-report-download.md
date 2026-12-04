# Descarga de reportes XLSX de registros de servicio

Las tablas de registros de servicio de **administración** y **facturación** ofrecen dos formatos: Servicios y Cuentas por cobrar. Cada acción consulta el endpoint de exportación de su módulo y descarga el XLSX generado por el API en ese momento; el frontend no almacena el reporte.

## Integración

- La acción vive en `toolbar.trailing` de las dos tablas de Next Dashboard. `DataTable` permanece sin lógica de descarga.
- La solicitud usa `appliedSearch` y los filtros vigentes del controlador del listado. No envía página ni tamaño de página: se exportan todas las coincidencias del alcance del módulo. El orden de las filas lo determina el API.
- La ruta de administración exige READ de `CUSTOMER_SERVICE_RECORDS`; la de facturación, READ de `BILLING_CUSTOMER_SERVICE_RECORDS`. La UI oculta la acción sin READ y el API autoriza la petición.
- `binaryRequest` comparte token, idioma y tratamiento de 401 con el cliente HTTP. El archivo se descarga con una URL temporal de Blob. El estado de carga es local al botón y los errores se muestran mediante toast.
- El API envía el nombre del archivo en `Content-Disposition`. Actualmente CORS no expone ese header al navegador cuando la API está en otro origen, de modo que la UI utiliza el mismo patrón como alternativa: `servicios-AAAA-MM-DD.xlsx` o `cuentas-por-cobrar-AAAA-MM-DD.xlsx`; en facturación agrega `-facturacion` antes de la fecha. Si el API llega a exponerlo, la UI usará el nombre recibido sin otro cambio.

Contratos: `org-admin-suite-api/docs/frontend/customer-service-record-xlsx-reports-handoff.md` y [spec frontend](../../../.specs/2026/2026-12/2026-12-03_2008_customer-service-record-xlsx-reports-frontend/00-definition.md).
