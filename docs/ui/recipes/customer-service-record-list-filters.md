# Filtros de registros de servicio a clientes

Los listados administrativo y de facturación usan el diálogo genérico `TableFilterDialog` y sus controles de selección y período. Los componentes de cada módulo definen los campos; el diálogo genérico no conoce reglas de negocio.

- La barra de búsqueda se envía como `search`. El backend busca en folio, tipo de servicio, cliente, proveedor, datos del equipo y referencias vigentes. La tabla administrativa, lista y Kanban comparten el resultado filtrado. Calendario y Gantt conservan su propia consulta por rango.
- Los datos escritos por el usuario, como folio, equipo, identificador, marca, modelo, serie y referencias vigentes, se consultan desde la búsqueda global. El diálogo ofrece filtros de catálogo, estados y fechas. Cliente determina las opciones del contacto y cambiarlo limpia el contacto del borrador.
- El período admite un campo de fecha activo y extremos abiertos. Administración ofrece fechas de solicitud, recepción, compromiso con cliente, retorno estimado del proveedor, salida y retorno reales del proveedor, y entrega real al cliente. Facturación añade emisión, entrega de factura, pago estimado y pago real de la factura vigente.
- Facturación consulta su endpoint y mantiene su alcance a registros `SUBMITTED` o `INVOICED`. Su lista de tipos de servicio usa la capability derivada correspondiente y no solicita opciones de proveedores.
- Redux mantiene filas y opciones remotas; Zustand mantiene filtros, búsqueda, paginación y columnas. Los controladores coordinan ambos y sincronizan los criterios con la URL. Limpiar criterios restablece búsqueda y filtros.

El contrato de parámetros y respuesta está en `org-admin-suite-api/docs/frontend/customer-service-record-list-filters-handoff.md`.
