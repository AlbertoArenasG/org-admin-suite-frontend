# Análisis

- Administración usa `CustomerServiceRecordsTable` y `buildCustomerServiceRecordsQuery`; facturación usa `BillingCustomerServiceRecordsTable` y `buildBillingCustomerServiceRecordsQuery`. Los controladores exponen `appliedSearch` y `filters` vigentes.
- Cada ruta ya está envuelta en `DashboardViewAccessBoundary` con READ de su módulo. `DataTable` ofrece `toolbar.trailing` para componer acciones sin ampliar el contrato genérico.
- `jsonRequest` administra token, idioma y 401 pero no binarios. La exportación requiere una pequeña extensión binaria de ese cliente.
- El API ofrece `GET .../exports/services|receivables`, devuelve XLSX directo y errores JSON. La configuración CORS actual no expone `Content-Disposition`; la UI necesita nombre alternativo hasta que se exponga ese header.
- El archivo descargado es efímero y no requiere Redux ni Zustand. Su estado de espera es React local. No debe alterar los resultados de la tabla.
