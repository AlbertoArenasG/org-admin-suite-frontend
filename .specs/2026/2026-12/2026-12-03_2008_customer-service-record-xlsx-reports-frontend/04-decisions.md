# Decisiones

1. Componer una acción especializada en cada tabla mediante `toolbar.trailing`; `DataTable` permanece genérico. Así conservamos su contrato y la ubicación de los filtros.
2. Usar el endpoint de cada módulo y sus filtros aplicados, no la página visible ni el alcance del otro módulo.
3. La descarga es una interacción efímera: estado local, sin thunk/slice porque no hay colección remota ni resultado compartido.
4. Reusar el cliente HTTP para token/401/errores. El nombre del servidor se utilizará cuando el navegador pueda leerlo; mientras CORS no exponga `Content-Disposition`, habrá un nombre alternativo.
