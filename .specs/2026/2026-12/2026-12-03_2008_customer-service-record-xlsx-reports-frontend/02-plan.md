# Plan

1. Reusar los builders de consulta de cada tabla y obtener una query de exportación sin paginación ni orden de pantalla.
2. Añadir soporte de respuesta binaria al cliente HTTP existente, conservando autenticación, idioma e interpretación de errores JSON.
3. Crear la acción de descarga específica para estos reportes y componerla en ambas barras de tabla.
4. Añadir mensajes ES/EN, documentar el comportamiento y verificar typecheck, lint enfocado y build. La validación manual queda para el usuario.
