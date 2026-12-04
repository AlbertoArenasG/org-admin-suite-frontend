# Diseño técnico

## Contrato y flujo

- `services` y `receivables` se solicitan con GET al endpoint de exportación del módulo, token de sesión, idioma y parámetros de filtros aplicados. El API devuelve XLSX o error JSON.
- El botón de la barra abre un menú con ambos formatos. En espera, se deshabilita y muestra progreso indeterminado; al recibir bytes crea una URL temporal de Blob y dispara una descarga. Los errores muestran mensaje localizado; 401 usa invalidación de sesión existente.
- Los parámetros de exportación nacen del mismo builder que la tabla. Se eliminan `page`, `limit` y ordenamiento porque el backend exporta todas las coincidencias en orden propio.
- Responsivo: botón compacto y menú Radix existentes; foco y teclado los maneja la primitiva. No modifica scroll, altura ni columnas.

## Registro de Artefactos

| Artefacto                                                          | Tipo                                | Ubicación                                                                                | Responsabilidad                                             | Dependencias                       | Estado         |
| ------------------------------------------------------------------ | ----------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------- | -------------- |
| `binaryRequest`                                                    | cliente API                         | `src/lib/api-client.ts`                                                                  | Obtener Blob y manejar errores/401 del API                  | `ApiError`, `buildHeaders`, sesión | modify         |
| `buildCustomerServiceRecordsExportQuery`                           | adaptador de consulta               | `src/utils/customerServiceRecordsQuery.ts`                                               | Producir filtros de exportación administrativa              | builder de listado                 | modify         |
| `buildBillingCustomerServiceRecordsExportQuery`                    | adaptador de consulta               | `src/utils/billingCustomerServiceRecordsQuery.ts`                                        | Producir filtros de exportación de facturación              | builder de listado                 | modify         |
| `downloadCustomerServiceRecordReport`                              | integración de módulo               | `src/features/customer-service-record-reports/downloadCustomerServiceRecordReport.ts`    | Solicitar y descargar uno de los dos XLSX                   | `binaryRequest`, endpoints del API | new            |
| `CustomerServiceRecordReportDownload`                              | componente compartido especializado | `src/components/customer-service-record-reports/CustomerServiceRecordReportDownload.tsx` | Menú y feedback de descarga                                 | dropdown, button, toast, sesión    | new            |
| `CustomerServiceRecordsTable`                                      | tabla administrativa                | `src/components/customer-service-records/CustomerServiceRecordsTable.tsx`                | Componer exportación y filtros activos                      | controlador, READ de ruta          | modify         |
| `BillingCustomerServiceRecordsTable`                               | tabla de facturación                | `src/components/billing-customer-service-records/BillingCustomerServiceRecordsTable.tsx` | Componer exportación y filtros activos                      | controlador, READ de ruta          | modify         |
| `customerServiceRecords.json` ES/EN                                | traducciones                        | `src/locales/{es,en}/customerServiceRecords.json`                                        | Etiquetas y feedback administrativo                         | i18next                            | modify         |
| `billingCustomerServiceRecords.json` ES/EN                         | traducciones                        | `src/locales/{es,en}/billingCustomerServiceRecords.json`                                 | Etiquetas y feedback de facturación                         | i18next                            | modify         |
| Guía de reportes                                                   | documentación viva                  | `docs/ui/recipes/customer-service-record-report-download.md`                             | Describir adopción y límites de la descarga                 | handoff API, tablas                | new            |
| `DataTable`, rutas y boundaries                                    | UI/acceso                           | rutas y componentes vigentes                                                             | Mantener tabla y READ                                       | Next Dashboard                     | reuse          |
| Slices, stores, schemas, tokens, estilos, assets, legacy y pruebas | no aplica                           | —                                                                                        | No se requieren por el estado efímero y composición vigente | —                                  | not_applicable |

No hay experimentos ni limpieza diferida en el alcance.
