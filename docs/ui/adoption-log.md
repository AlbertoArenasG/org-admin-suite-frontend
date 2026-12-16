# Registro de Adopción de UI

## Estado

Registro creado el 1 de septiembre de 2026. El catálogo interno valida patrones
y las vistas de negocio registran sus adopciones de forma explícita. Ambas
categorías viven aquí para mantener una trazabilidad única.

## Registro

Las futuras entradas deben incluir:

- Fecha de adopción.
- Módulo, vista o componente afectado.
- Guideline, patrón o componente de referencia.
- Spec o iniciativa relacionada.
- Compatibilidad temporal pendiente, si existe.

### 2026-11-24 - Cinco vistas de seguimiento para clientes

- Alcance: `/dashboard/portal/services`.
- Adopción: `DashboardTableWorkspace`, `DataTable`, diálogo de filtros y la
  composición de cinco vistas de `multi-view-workspace`; calendario y Gantt
  reutilizan la presentación y consultan el alcance propio del portal.
- Spec: `client-access-five-views`.
- Compatibilidad temporal: ninguna.

## Catálogo Oficial

### 2026-09-08 - DataTable Catalog Preview

- Alcance: `/dashboard-playground/catalog/data-table`.
- Patrón: `DataTable` compartido con TanStack v9, densidad global, settings,
  estados de respuesta y paginación controlada.
- Spec: `generic-data-table-foundation`.
- Propósito: validar el componente promovido con tokens y temas reales; no es
  una adopción de módulo de negocio ni importa Component Lab.

### 2026-09-13 - Resource Form Catalog Preview

- Alcance: `/dashboard-playground/catalog/resource-forms` y
  `src/components/resource-form/`.
- Patrón: composición neutral de detalle editable con frame, secciones,
  acciones globales/locales y hosts `Dialog` o `Drawer`.
- Spec: `editable-resource-form-foundation`.
- Propósito: validar superficies, densidad, estados simulados, temas,
  responsive, teclado y foco antes de adoptar el primer formulario de negocio.
- Compatibilidad temporal: resuelta el 15 de septiembre con el detalle
  editable de Usuario.

### 2026-09-16 - Toast Catalog

- Alcance: `/dashboard-playground/catalog/toasts`.
- Patrón: recetas de feedback inmediato, promesas remotas y contenido
  expandible con información accionable sobre Sileo.
- Iniciativa: catálogo vivo de UI.
- Compatibilidad temporal: ninguna.

### 2026-09-28 - Loader de Navegación Global

- Alcance: `RouteChangeLoader` en Next Dashboard.
- Adopción: variante `dither` de BeUI dentro del overlay de navegación global;
  conserva la barra de progreso, delay y tiempos mínimos ya establecidos.
- Iniciativa: experiencia de carga global.
- Compatibilidad temporal: `bars` y `dot-matrix` permanecen disponibles en la
  frontera vendor, sin consumidores activos.

## Vistas De Negocio

### 2026-11-11 - Conversión de recolección a servicios a clientes

- Alcance: `/dashboard/service-packages-records/[recordId]/convert` y acción por
  fila en la tabla de recolecciones.
- Adopción: ruta de Next Dashboard con acceso `READ` y `CONVERT`, `Stepper`,
  `ResourceFormFrame` y campos compartidos. El origen se muestra junto al
  formulario en escritorio y antes de él en móvil. Cada equipo selecciona sus
  fotos de manera independiente; Redux administra opciones y conversión remota.
- Contrato compartido: `DataTableRowAction.disabled` es opcional y permite
  mostrar como no disponible la conversión de un origen ya utilizado sin
  alterar las acciones existentes.
- Spec: `service-package-record-conversion-frontend`.
- Compatibilidad temporal: ninguna.

### 2026-11-05 - Ciclo de facturación de registros de servicio

- Alcance: detalle y lista de `/dashboard/billing/customer-service-records`, y
  envío a facturación en `/dashboard/customer-service-records`.
- Adopción: `DashboardViewAccessBoundary` y `useDashboardViewAccess` conservan
  la separación READ/UPDATE. Los nuevos datos del ciclo se presentan mediante
  `ResourceFormFrame` y `ResourceFormSection`; orden de compra, complementos y
  snapshots utilizan la composición documental existente. El diálogo de envío
  especializado incorpora las indicaciones y las precarga desde el detalle.
  Redux conserva recursos remotos, opciones, historial y comentarios; React
  mantiene borradores y confirmaciones de cada sección. No cambia el contrato
  de `Dialog`, `DataTable` ni `CustomerServiceRecordDocumentForm`.
- Spec: `customer-service-record-billing-lifecycle-frontend`.
- Compatibilidad temporal: los comentarios externos quedan visibles solo en
  facturación; el portal cliente conserva su contrato actual.

### 2026-10-27 - Cronograma de Registros de Servicio

- Alcance: cinco vistas en la ruta principal `/dashboard/customer-service-records`; la ruta anterior `/roadmap` redirige a la principal.
- Adopción: `DashboardViewAccessBoundary` con `CUSTOMER_SERVICE_RECORDS/READ`, [receta de espacio de trabajo con varias vistas](recipes/multi-view-workspace.md), cinco vistas del bloque Kibo aislado y DataTable administrativo reutilizado. Gantt y Calendario consumen el endpoint temporal; Lista y Kanban usan el listado paginado existente. Estado remoto en Redux y vista/periodo en Zustand.
- Refinamiento posterior: el Gantt consulta el endpoint por ventanas paginadas de 42 días, precarga ventanas vecinas, retiene una caché acotada alrededor del área visible y renderiza solo las filas cercanas al scroll vertical. El desplazamiento horizontal se limita a ventanas confirmadas; al llegar a datos aún no disponibles muestra el estado de carga.
- Spec: `customer-service-record-roadmap` (cerrada por aceptación expresa del usuario el 2026-10-27; refinamiento visual posterior fuera de la spec).

### 2026-10-24 - Facturación de Registros de Servicio a Clientes

- Alcance: listado y detalle administrativos de `/dashboard/customer-service-records`, y listado y detalle de `/dashboard/billing/customer-service-records`.
- Adopción: grupo de navegación Facturación debajo de Operación, rutas con `DashboardViewAccessBoundary` y permisos independientes; listado nuevo con `DashboardTableWorkspace`, `DataTable`, `TableFilterDialog`, estado de tabla por módulo y paginación compartida.
- Detalle: `DashboardPageComposition`, header compacto con equipo y cliente, `ResourceFormRoute` con navegación, frames de lectura y `DocumentCollection`. El editor de factura conserva `AttachmentUploadDialog` y sus previsualizadores; la coordinación específica de facturación guarda la factura y después cambia el estado cuando el usuario elige esa acción.
- Administración: columna y filtro de estado de facturación, acción explícita de envío con confirmación y último aviso en el detalle. El portal externo conserva su presentación.
- Spec: `customer-service-record-billing-frontend`.
- Compatibilidad temporal: ninguna.

### 2026-10-13 - Contexto de Equipo en Detalles de Registros de Servicio

- Alcance: `/dashboard/customer-service-records/[recordId]` y
  `/dashboard/portal/services/[recordId]`.
- Adopción: `PageHeader` compacto dentro de `DashboardPageComposition`, antes
  del `DashboardPageContentScroller`, para mantener visible la identidad del
  equipo mientras se recorren las secciones del recurso.
- Contenido: nombre del equipo como título y marca, modelo e identificación
  como metadata; no contiene acciones ni estado local de edición.
- Compatibilidad temporal: ninguna.

### 2026-09-29 - Listado de Recepción, Recolección y Entrega

- Alcance: `/dashboard/service-packages-records`.
- Adopción: listado administrativo con `DashboardViewAccessBoundary`,
  `DashboardTableWorkspace` y `DataTable` remoto de una sola línea. Integra
  búsqueda por URL, `TableFilterDialog` para tipo de servicio, paginación,
  preferencias globales persistidas de filas por página y densidad, y enlace
  explícito de orden al detalle.
- Acciones: el contrato compartido de tabla habilita `Ver detalle` mediante
  menú, clic derecho y doble clic seguro; `Eliminar` aparece solo con
  `SERVICE_PACKAGES/DELETE` y compone `DestructiveConfirmationDialog`.
- Spec: `service-package-records-list-next-dashboard-migration`.
- Compatibilidad temporal: ninguna.

### 2026-09-29 - Detalle de Recepción, Recolección y Entrega

- Alcance: `/dashboard/service-packages-records/[recordId]`.
- Adopción: detalle administrativo de solo lectura con `DashboardViewAccessBoundary`, shell Next Dashboard, breadcrumb dinámico, `ResourceFormRoute` y tres frames navegables para información general, equipos y archivos recolectados.
- Documentos: colección plana `DocumentCollection` con preview reutilizable de imágenes/PDF y descarga mediante URLs protegidas del contrato backend.
- Spec: `service-package-record-next-detail`.
- Compatibilidad temporal: ninguna dentro del alcance del detalle.

### 2026-09-28 - Carpetas Animadas en Colecciones Documentales

- Alcance: detalle administrativo y portal de acceso a cliente de registros de
  servicio, incluidas sus colecciones de equipo.
- Adopción: carpeta visual controlada de React Bits dentro de
  `DocumentCollectionItem`; el hover y foco desplazan sutilmente la carpeta,
  mientras que el estado expandido la abre y muestra dentro sus adjuntos cuando
  existen. La interacción, tooltip y semántica siguen perteneciendo al
  activador de la colección.
- Extensión: en modo edición, DnD Kit ordena una secuencia única de adjuntos
  existentes y pendientes mediante handle; al guardar conserva esa secuencia
  al resolver los nuevos IDs cargados.
- Refinamiento: en edición y con adjuntos, la carpeta expone sus papeles; en
  lectura se mantienen dentro de la carpeta abierta.
- Iniciativa: refinamiento visual de adjuntos.
- Compatibilidad temporal: ninguna.

### 2026-09-26 - Documentos de Registro de Servicio

- Alcance: `/dashboard/customer-service-records/[recordId]`.
- Adopción: quinta sección con un `ResourceFormFrame` y cuatro
  `ResourceFormSection` `bare` para las colecciones documentales. Cada sección
  conserva su formulario, acciones, diálogo genérico de selección de adjuntos
  en memoria, progreso visual local, carga al guardar, galería reutilizable de
  imágenes y visor `inline` reutilizable para PDFs por documento.
- Spec: `customer-service-record-documents-migration`.
- Compatibilidad temporal: limpieza de huérfanos y preview de formatos distintos
  a imágenes y PDFs permanecen fuera de este alcance.

### 2026-09-25 - Proveedor y Seguimiento de Registro de Servicio

- Alcance: `/dashboard/customer-service-records/[recordId]`.
- Adopción: cuarto bloque independiente de `ResourceForm`, con proveedor
  opcional, retorno, fecha estimada calculada y reglas repetibles de seguimiento
  persistidas en la mutación propia de `customer-service-records`.
- Spec: `customer-service-record-provider-follow-up-migration`.
- Compatibilidad temporal: adjuntos y documentos mantienen una migración
  posterior; no hay dependencia de features de proveedores o grupos.

### 2026-09-25 - Equipo de Registro de Servicio

- Alcance: `/dashboard/customer-service-records/[recordId]`.
- Adopción: un único `ResourceFormFrame` con cuatro formularios y
  `ResourceFormSection` hermanos: datos principales, evidencia de recepción,
  evidencia de entrega y reportes. Cada subsección conserva estado, acciones y
  mutación parcial propios; las colecciones usan `DocumentCollectionList` para
  evitar frames anidados.
- Spec: `customer-service-record-equipment-migration`.
- Compatibilidad temporal: la interfaz no habilita múltiples equipos.

### 2026-09-25 - Cliente y Compromiso de Entrega de Registro de Servicio

- Alcance: `/dashboard/customer-service-records/[recordId]`.
- Adopción: segundo bloque independiente de `ResourceForm`, con navegación
  semántica por anclas y scroll spy, permisos locales de edición, y opciones y
  mutación propiedad de `customer-service-records`.
- Spec: `customer-service-record-customer-delivery-migration`.
- Compatibilidad temporal: los refinamientos visuales se evaluarán en una spec
  posterior; proveedor, equipos y documentos conservan su migración incremental.

### 2026-09-25 - Detalles Generales de Registro de Servicio

- Alcance: `/dashboard/customer-service-records/[recordId]`.
- Adopción: `Next Dashboard` con boundary de acceso, breadcrumb global
  dinámico de folio y `ResourceForm` para el bloque independiente de detalles
  generales en lectura y edición.
- Specs: `customer-service-record-general-details-migration`,
  `editable-resource-form-foundation` y `next-dashboard-view-access-foundation`.
- Compatibilidad temporal: los bloques de cliente, proveedor, equipos y
  documentos se migrarán de forma incremental en specs posteriores.

### 2026-09-23 - Fundamento de Acceso de Vistas Next Dashboard

- Alcance: `/dashboard/portal/services`, `/dashboard/customer-service-records`
  y `/dashboard/users/[userId]`.
- Adopción: `DashboardViewAccessBoundary` declara el permiso `READ` de entrada
  y `useDashboardViewAccess` resuelve capacidades internas del mismo módulo.
- Guideline: [`dashboard-shell/guidelines.md`](./dashboard-shell/guidelines.md),
  sección `Acceso De Vista`.
- Spec: `next-dashboard-view-access-foundation`.
- Compatibilidad temporal: las rutas legacy permanecen fuera del patrón hasta
  adoptar Next Dashboard de forma explícita.

### 2026-09-22 - Tabla Administrativa de Registros de Servicio

- Alcance: `/dashboard/customer-service-records`.
- Adopción: `TableFilterDialog` con cinco selectores configurables, un período
  multicampo de aplicación exclusiva y confirmación explícita de borrador.
- Spec: `table-filter-dialog-foundation`.
- Compatibilidad temporal: URLs históricas con varios períodos se conservan
  hasta que una confirmación explícita las sustituye por un único período.

### 2026-09-09 - Seguimiento de Servicios del Portal

- Alcance: `/dashboard/portal/services`.
- Adopción: `Next Dashboard` con `DashboardTableWorkspace` y `DataTable` para
  la colección remota de servicios accesibles al cliente.
- Specs: `dashboard-shell-migration` y `generic-data-table-foundation`.
- Compatibilidad temporal: ninguna.

### 2026-09-15 - Detalle Editable de Usuario

- Alcance: `/dashboard/users/[userId]`.
- Adopción: `Next Dashboard` con breadcrumbs de recurso y `ResourceForm` para
  lectura y edición; usa campos responsive, skeleton estructural y feedback de
  mutación local en las acciones del formulario. El diálogo de cambio de
  contraseña conserva feedback local durante guardado o error y confirma éxito
  mediante toast después de cerrarse.
- Specs: `dashboard-shell-migration` y `editable-resource-form-foundation`.
- Compatibilidad temporal: ninguna.

# 2026-12-16 — Canales dentro de Next Dashboard

Se incorpora [la receta de canales](recipes/in-app-channels.md): navegación dinámica en el pane de Colaboración, historial con ventana cronológica y enlaces profundos, administración por permisos y bandeja de avisos en la barra global. Se conservan el rail, el sheet móvil, los tokens y los límites de scroll del shell actual.
