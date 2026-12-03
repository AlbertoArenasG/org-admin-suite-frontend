# Diseño técnico

## Contrato

El backend define parámetros y respuesta en `org-admin-suite-api/docs/frontend/customer-service-record-list-filters-handoff.md`. El frontend conserva `search`, paginación y permisos de cada listado. Filtros textuales usan valores parciales; IDs y códigos usan catálogos. El período admite `_from`, `_to` o ambos. No se solicitan facturas archivadas.

## Registro de Artefactos

| Artefacto                                    | Tipo               | Ubicación                                                                                       | Responsabilidad                               | Dependencias     | Estado |
| -------------------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------- | --------------------------------------------- | ---------------- | ------ |
| `CustomerServiceRecordsListFilters`          | tipos              | `src/features/customer-service-records/types.ts`                                                | Contrato de filtros y fechas                  | backend          | modify |
| `customerServiceRecordsQuery`                | mapper URL         | `src/utils/customerServiceRecordsQuery.ts`                                                      | Parse/build de filtros                        | tipos            | modify |
| `fetchCustomerServiceRecords`                | thunk              | `src/features/customer-service-records/customerServiceRecordsThunks.ts`                         | Serializar GET admin                          | API client       | modify |
| `customerServiceRecordsFilterAdapter`        | adapter UI         | `src/components/customer-service-records/customerServiceRecordsFilterAdapter.ts`                | Borrador y período                            | filtros          | modify |
| `CustomerServiceRecordsFilterDialog`         | vista              | `src/components/customer-service-records/CustomerServiceRecordsFilterDialog.tsx`                | Controles admin                               | TableFilter      | modify |
| `FetchBillingCustomerServiceRecordsParams`   | tipos              | `src/features/billing-customer-service-records/types.ts`                                        | Contrato billing                              | backend          | modify |
| `billingCustomerServiceRecordsQuery`         | mapper URL         | `src/utils/billingCustomerServiceRecordsQuery.ts`                                               | Parse/build billing                           | filtros          | modify |
| `useBillingCustomerServiceRecordsTableStore` | Zustand            | `src/components/billing-customer-service-records/useBillingCustomerServiceRecordsTableStore.ts` | Estado de filtros                             | URL              | modify |
| `billingCustomerServiceRecordsThunks`        | thunks             | `src/features/billing-customer-service-records/billingCustomerServiceRecordsThunks.ts`          | GET y opciones de tipo                        | API client       | modify |
| `billingCustomerServiceRecordsSlice`         | Redux              | `src/features/billing-customer-service-records/billingCustomerServiceRecordsSlice.ts`           | Estado remoto de opciones                     | thunks           | modify |
| `BillingCustomerServiceRecordsFilterDialog`  | vista              | `src/components/billing-customer-service-records/BillingCustomerServiceRecordsFilterDialog.tsx` | Controles billing                             | TableFilter      | modify |
| Controladores y tablas de ambos listados     | composición        | `src/components/{customer-service-records,billing-customer-service-records}/`                   | Coordinar filtros, catálogos, URL y acciones  | Redux, Zustand   | modify |
| Mappers y locales ES/EN                      | contrato y textos  | `src/features/customer-service-records/customerServiceRecordMappers.ts`, `src/locales/{es,en}/` | Mapear fechas y traducir etiquetas            | respuesta API    | modify |
| Guía de filtros                              | documentación viva | `docs/ui/`                                                                                      | Documentar adopción y límites de los listados | patrón DataTable | modify |

No se modifica el genérico `TableFilterDialog` ni las rutas/guards de Next Dashboard.

## Validación

Typecheck, lint enfocado y build para contrato/estilos; matriz manual para URL, ambos módulos, permisos, fechas abiertas, vista móvil y temas. Ejecuta la matriz el usuario. No crear ni ejecutar suites automatizadas.
