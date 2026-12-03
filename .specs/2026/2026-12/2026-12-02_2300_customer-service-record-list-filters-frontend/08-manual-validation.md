# Matriz de validación manual

**Responsable:** usuario. **Estado:** completado por confirmación del usuario. No se adjuntó evidencia individual por escenario.

- [x] Administración: la búsqueda global encuentra folio, cliente, proveedor, nombre, identificador, marca y modelo del equipo, serie y referencias vigentes; los filtros individuales se combinan con ella.
- [x] Administración: filtrar por cliente y contacto, tipo de servicio, estado operativo y de facturación. Cambiar cliente limpia el contacto. Probar un usuario sin READ de proveedores: el acceso al listado y los catálogos siguen el permiso esperado.
- [x] Administración: filtrar cada fecha disponible con ambos límites, solo Desde y solo Hasta. Cambiar de campo sustituye el período anterior.
- [x] Administración: tabla, lista y Kanban reflejan los filtros aplicados; calendario y Gantt mantienen sus consultas por rango y funcionan al cambiar de vista.
- [x] Facturación: los mismos filtros de texto, cliente, contacto, estado operativo y tipo de servicio funcionan sin solicitar opciones de proveedores. El estado de facturación ofrece solo enviados y facturados.
- [x] Facturación: probar las cuatro fechas de facturación vigentes con ambos límites y con un límite abierto. Verificar que las archivadas no influyen en el resultado.
- [x] Ambos listados: refrescar con filtros activos, abrir enlace compartido y usar atrás/adelante del navegador; la URL y los controles recuperan los criterios. Limpiar filtros y búsqueda restaura el listado.
- [x] Ambos listados: estado vacío, fallo de opciones y fallo de listado muestran reintento o salida apropiada sin perder criterios.
- [x] Permisos: READ autorizado permite acceso; sin READ se bloquea por el boundary de Next Dashboard. Los catálogos derivados solo se piden cuando corresponde.
- [x] Responsivo, temas claro/oscuro, español/inglés, teclado y lector de pantalla: los filtros y las fechas se pueden operar y entender.
