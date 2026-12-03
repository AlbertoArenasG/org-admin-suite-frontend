# Decisiones

- Reusar `TableFilterDialog`, `TableFilterSelect`, `TableFilterDateRange` y el `Input` existente; no ampliar contratos genéricos por este módulo.
- Mantener un solo período activo como en administración; la API permite más, pero la UI continúa su patrón actual.
- Separar filtros y opciones de facturación de los administrativos. Reusar catálogos compartidos de clientes y contactos; consultar tipos de servicio de forma local a facturación sin exigir acceso a proveedores.
- Persistir filtros en Zustand y URL; Redux conserva resultados y opciones remotas. Los controles del diálogo son borradores locales hasta Aplicar.
- Fechas de facturación solo vigentes. Calendario y Gantt no reciben estos filtros en esta iteración.
