import type { TableFilterDateRangeValue } from '@/components/table-filter';
import type {
  CustomerServiceRecordOperationalStatus,
  CustomerServiceRecordBillingStatus,
  CustomerServiceRecordsListFilters,
} from '@/features/customer-service-records';

export type CustomerServiceRecordsDateFieldId =
  | 'requestedAt'
  | 'receivedAt'
  | 'estimatedCustomerDeliveryAt'
  | 'providerEstimatedReturnAt'
  | 'deliveredToProviderAt'
  | 'returnedFromProviderAt'
  | 'deliveredToCustomerAt';

type CustomerServiceRecordsDateFilterKey =
  | 'requestedAtFrom'
  | 'requestedAtTo'
  | 'receivedAtFrom'
  | 'receivedAtTo'
  | 'estimatedCustomerDeliveryAtFrom'
  | 'estimatedCustomerDeliveryAtTo'
  | 'providerEstimatedReturnAtFrom'
  | 'providerEstimatedReturnAtTo'
  | 'deliveredToProviderAtFrom'
  | 'deliveredToProviderAtTo'
  | 'returnedFromProviderAtFrom'
  | 'returnedFromProviderAtTo'
  | 'deliveredToCustomerAtFrom'
  | 'deliveredToCustomerAtTo';

export interface CustomerServiceRecordsFilterDialogValue {
  serviceNumberDisplay: string | null;
  customerUserId: string | null;
  assetName: string | null;
  assetIdentifier: string | null;
  assetBrand: string | null;
  assetModel: string | null;
  assetSerialNumber: string | null;
  quotationReferenceNumber: string | null;
  purchaseOrderReferenceNumber: string | null;
  invoiceReferenceNumber: string | null;
  serviceTypeCode: string | null;
  customerId: string | null;
  operationalStatus: CustomerServiceRecordOperationalStatus | null;
  billingStatus: CustomerServiceRecordBillingStatus | null;
  providerId: string | null;
  hasProvider: boolean | null;
  dateRange: TableFilterDateRangeValue;
}

const dateFieldKeys: Record<
  CustomerServiceRecordsDateFieldId,
  readonly [CustomerServiceRecordsDateFilterKey, CustomerServiceRecordsDateFilterKey]
> = {
  requestedAt: ['requestedAtFrom', 'requestedAtTo'],
  receivedAt: ['receivedAtFrom', 'receivedAtTo'],
  estimatedCustomerDeliveryAt: ['estimatedCustomerDeliveryAtFrom', 'estimatedCustomerDeliveryAtTo'],
  providerEstimatedReturnAt: ['providerEstimatedReturnAtFrom', 'providerEstimatedReturnAtTo'],
  deliveredToProviderAt: ['deliveredToProviderAtFrom', 'deliveredToProviderAtTo'],
  returnedFromProviderAt: ['returnedFromProviderAtFrom', 'returnedFromProviderAtTo'],
  deliveredToCustomerAt: ['deliveredToCustomerAtFrom', 'deliveredToCustomerAtTo'],
};

const dateFields = Object.keys(dateFieldKeys) as CustomerServiceRecordsDateFieldId[];

function getActiveDateFields(filters: CustomerServiceRecordsListFilters) {
  return dateFields.filter((fieldId) => {
    const [fromKey, toKey] = dateFieldKeys[fieldId];
    return Boolean(filters[fromKey] || filters[toKey]);
  });
}

function clearDateFilters(filters: CustomerServiceRecordsListFilters) {
  const next = { ...filters };
  dateFields.forEach((fieldId) => {
    const [fromKey, toKey] = dateFieldKeys[fieldId];
    next[fromKey] = null;
    next[toKey] = null;
  });
  return next;
}

export function clearCustomerServiceRecordsListFilters(
  filters: CustomerServiceRecordsListFilters
): CustomerServiceRecordsListFilters {
  return clearDateFilters({
    ...filters,
    serviceNumberDisplay: null,
    customerUserId: null,
    assetName: null,
    assetIdentifier: null,
    assetBrand: null,
    assetModel: null,
    assetSerialNumber: null,
    quotationReferenceNumber: null,
    purchaseOrderReferenceNumber: null,
    invoiceReferenceNumber: null,
    serviceTypeCode: null,
    customerId: null,
    operationalStatus: null,
    billingStatus: null,
    providerId: null,
    hasProvider: null,
  });
}

export function getCustomerServiceRecordsAppliedFilterCount(
  filters: CustomerServiceRecordsListFilters
) {
  const hasPeriod = getActiveDateFields(filters).length > 0;

  return [
    ...[
      filters.serviceNumberDisplay,
      filters.customerUserId,
      filters.assetName,
      filters.assetIdentifier,
      filters.assetBrand,
      filters.assetModel,
      filters.assetSerialNumber,
      filters.quotationReferenceNumber,
      filters.purchaseOrderReferenceNumber,
      filters.invoiceReferenceNumber,
    ].map(Boolean),
    filters.serviceTypeCode !== null,
    filters.customerId !== null,
    filters.operationalStatus !== null,
    filters.billingStatus !== null,
    filters.providerId !== null,
    filters.hasProvider !== null,
    hasPeriod,
  ].filter(Boolean).length;
}

export function toCustomerServiceRecordsFilterDialogValue(
  filters: CustomerServiceRecordsListFilters
): CustomerServiceRecordsFilterDialogValue {
  const activeDateFields = getActiveDateFields(filters);
  const activeDateField = activeDateFields.length === 1 ? activeDateFields[0] : null;
  const dateRange = activeDateField
    ? (() => {
        const [fromKey, toKey] = dateFieldKeys[activeDateField];
        return {
          fieldId: activeDateField,
          from: filters[fromKey] as string | null,
          to: filters[toKey] as string | null,
        };
      })()
    : { fieldId: null, from: null, to: null };

  return {
    serviceNumberDisplay: filters.serviceNumberDisplay,
    customerUserId: filters.customerUserId,
    assetName: filters.assetName,
    assetIdentifier: filters.assetIdentifier,
    assetBrand: filters.assetBrand,
    assetModel: filters.assetModel,
    assetSerialNumber: filters.assetSerialNumber,
    quotationReferenceNumber: filters.quotationReferenceNumber,
    purchaseOrderReferenceNumber: filters.purchaseOrderReferenceNumber,
    invoiceReferenceNumber: filters.invoiceReferenceNumber,
    serviceTypeCode: filters.serviceTypeCode,
    customerId: filters.customerId,
    operationalStatus: filters.operationalStatus,
    billingStatus: filters.billingStatus,
    providerId: filters.providerId,
    hasProvider: filters.hasProvider,
    dateRange,
  };
}

export function cloneCustomerServiceRecordsFilterDialogValue(
  value: CustomerServiceRecordsFilterDialogValue
): CustomerServiceRecordsFilterDialogValue {
  return { ...value, dateRange: { ...value.dateRange } };
}

export function createEmptyCustomerServiceRecordsFilterDialogValue(): CustomerServiceRecordsFilterDialogValue {
  return {
    serviceNumberDisplay: null,
    customerUserId: null,
    assetName: null,
    assetIdentifier: null,
    assetBrand: null,
    assetModel: null,
    assetSerialNumber: null,
    quotationReferenceNumber: null,
    purchaseOrderReferenceNumber: null,
    invoiceReferenceNumber: null,
    serviceTypeCode: null,
    customerId: null,
    operationalStatus: null,
    billingStatus: null,
    providerId: null,
    hasProvider: null,
    dateRange: { fieldId: null, from: null, to: null },
  };
}

export function toCustomerServiceRecordsListFilters(
  value: CustomerServiceRecordsFilterDialogValue,
  currentFilters: CustomerServiceRecordsListFilters
): CustomerServiceRecordsListFilters {
  const next: CustomerServiceRecordsListFilters = {
    ...currentFilters,
    serviceNumberDisplay: value.serviceNumberDisplay?.trim() || null,
    customerUserId: value.customerUserId,
    assetName: value.assetName?.trim() || null,
    assetIdentifier: value.assetIdentifier?.trim() || null,
    assetBrand: value.assetBrand?.trim() || null,
    assetModel: value.assetModel?.trim() || null,
    assetSerialNumber: value.assetSerialNumber?.trim() || null,
    quotationReferenceNumber: value.quotationReferenceNumber?.trim() || null,
    purchaseOrderReferenceNumber: value.purchaseOrderReferenceNumber?.trim() || null,
    invoiceReferenceNumber: value.invoiceReferenceNumber?.trim() || null,
    serviceTypeCode: value.serviceTypeCode,
    customerId: value.customerId,
    operationalStatus: value.operationalStatus,
    billingStatus: value.billingStatus,
    providerId: value.providerId,
    hasProvider: value.hasProvider,
  };

  const normalized = clearDateFilters(next);
  const fieldId = value.dateRange.fieldId as CustomerServiceRecordsDateFieldId | null;
  if (!fieldId || (!value.dateRange.from && !value.dateRange.to)) return normalized;

  const [fromKey, toKey] = dateFieldKeys[fieldId];
  normalized[fromKey] = value.dateRange.from;
  normalized[toKey] = value.dateRange.to;
  return normalized;
}

export function areCustomerServiceRecordsFilterDialogValuesEqual(
  left: CustomerServiceRecordsFilterDialogValue,
  right: CustomerServiceRecordsFilterDialogValue
) {
  return JSON.stringify(left) === JSON.stringify(right);
}

export function hasCustomerServiceRecordsFilterCriteria(
  value: CustomerServiceRecordsFilterDialogValue
) {
  return Boolean(
    value.serviceNumberDisplay ||
      value.customerUserId ||
      value.assetName ||
      value.assetIdentifier ||
      value.assetBrand ||
      value.assetModel ||
      value.assetSerialNumber ||
      value.quotationReferenceNumber ||
      value.purchaseOrderReferenceNumber ||
      value.invoiceReferenceNumber ||
      value.serviceTypeCode ||
      value.customerId ||
      value.operationalStatus ||
      value.billingStatus ||
      value.providerId ||
      value.hasProvider !== null ||
      value.dateRange.from ||
      value.dateRange.to
  );
}
