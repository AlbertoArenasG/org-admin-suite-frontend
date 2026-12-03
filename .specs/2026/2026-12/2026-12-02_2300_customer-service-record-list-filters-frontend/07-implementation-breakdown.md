# Slices

1. Administración: tipos, serialización URL/API, adaptación del período y diálogo. Cierre: parámetros completos y tipado correcto.
2. Facturación: estado/URL/API, opciones remotas, diálogo y fechas mapeadas. Cierre: mismo patrón de filtros y alcance propio.
3. Traducciones y documentación viva, typecheck/lint/build, revisión de contradicciones y matriz manual preparada. Cierre: listo para validación del usuario.

## Resultado de implementación

- Slice 1: completada. Filtros administrativos, URL, GET, selector de período y contacto dependiente.
- Slice 2: completada. Filtros de facturación, opciones derivadas, URL, GET y cuatro fechas vigentes.
- Slice 3: completada en código y documentación. Typecheck y ESLint enfocado pasan; build compila y falla en prerender de rutas ajenas al cambio. Matriz manual preparada para el usuario.
