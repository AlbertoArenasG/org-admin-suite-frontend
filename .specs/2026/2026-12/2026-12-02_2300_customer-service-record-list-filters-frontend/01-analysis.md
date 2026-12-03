# Análisis

La lista administrativa ya usa `TableFilterDialog`, Redux para datos remotos, Zustand para filtros y URL para navegación. Facturación usa el mismo diálogo genérico pero solo estado de facturación. La consulta y el contrato del backend ya aceptan los nuevos filtros; sus catálogos de clientes, usuarios relacionados y tipos de servicio tienen acceso derivado desde ambos módulos. La carga administrativa de tipos incluye proveedores, por lo que facturación necesitará su propia consulta de tipos sin proveedores.

El contacto es un catálogo relacionado al cliente. Los campos de texto libre se mostrarán como inputs filtrables concretos en el diálogo. La búsqueda global seguirá disponible en la barra de DataTable. La respuesta de facturación añadió tres fechas además de pago estimado; se mapearán sin alterar columnas actuales.

Riesgos: hidratación URL/estado, cambio de cliente con contacto anterior, controles numerosos en móvil, filtro remoto incompleto. Se verifican con typecheck, lint enfocado y validación manual del usuario.
