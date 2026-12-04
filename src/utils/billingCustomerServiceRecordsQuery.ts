import type { BillingCustomerServiceRecordsListFilters } from '@/features/billing-customer-service-records/types';
import {
  buildCustomerServiceRecordsQuery,
  parseCustomerServiceRecordsFiltersFromParams,
} from './customerServiceRecordsQuery';

export interface BillingCustomerServiceRecordsQuery {
  page: number;
  limit: number;
  search: string;
  filters: BillingCustomerServiceRecordsListFilters;
}

export const billingDateFields = {
  requestedAt: ['requestedAtFrom', 'requestedAtTo'],
  receivedAt: ['receivedAtFrom', 'receivedAtTo'],
  estimatedCustomerDeliveryAt: ['estimatedCustomerDeliveryAtFrom', 'estimatedCustomerDeliveryAtTo'],
  providerEstimatedReturnAt: ['providerEstimatedReturnAtFrom', 'providerEstimatedReturnAtTo'],
  deliveredToProviderAt: ['deliveredToProviderAtFrom', 'deliveredToProviderAtTo'],
  returnedFromProviderAt: ['returnedFromProviderAtFrom', 'returnedFromProviderAtTo'],
  deliveredToCustomerAt: ['deliveredToCustomerAtFrom', 'deliveredToCustomerAtTo'],
  billingIssuedAt: ['billingIssuedAtFrom', 'billingIssuedAtTo'],
  billingDeliveredAt: ['billingDeliveredAtFrom', 'billingDeliveredAtTo'],
  billingEstimatedPaymentAt: ['billingEstimatedPaymentAtFrom', 'billingEstimatedPaymentAtTo'],
  billingPaidAt: ['billingPaidAtFrom', 'billingPaidAtTo'],
} as const satisfies Record<
  string,
  readonly [
    keyof BillingCustomerServiceRecordsListFilters,
    keyof BillingCustomerServiceRecordsListFilters,
  ]
>;

export type BillingDateFieldId = keyof typeof billingDateFields;

const billingDateParams = {
  billingIssuedAtFrom: 'billing_issued_at_from',
  billingIssuedAtTo: 'billing_issued_at_to',
  billingDeliveredAtFrom: 'billing_delivered_at_from',
  billingDeliveredAtTo: 'billing_delivered_at_to',
  billingEstimatedPaymentAtFrom: 'billing_estimated_payment_at_from',
  billingEstimatedPaymentAtTo: 'billing_estimated_payment_at_to',
  billingPaidAtFrom: 'billing_paid_at_from',
  billingPaidAtTo: 'billing_paid_at_to',
} as const;

const billingDateKeys = Object.keys(billingDateParams) as Array<keyof typeof billingDateParams>;
const serviceDateKeys = Object.values(billingDateFields).slice(0, 7).flat() as Array<
  keyof BillingCustomerServiceRecordsListFilters
>;

function withoutProviderFilters<
  T extends { providerId: string | null; hasProvider: boolean | null },
>(value: T) {
  const next = { ...value };
  delete (next as Partial<T>).providerId;
  delete (next as Partial<T>).hasProvider;
  return next as Omit<T, 'providerId' | 'hasProvider'>;
}

export function emptyBillingCustomerServiceRecordsFilters(): BillingCustomerServiceRecordsListFilters {
  const base = parseCustomerServiceRecordsFiltersFromParams(new URLSearchParams());
  const shared = withoutProviderFilters(base);
  return {
    ...shared,
    billingStatus: null,
    billingIssuedAtFrom: null,
    billingIssuedAtTo: null,
    billingDeliveredAtFrom: null,
    billingDeliveredAtTo: null,
    billingEstimatedPaymentAtFrom: null,
    billingEstimatedPaymentAtTo: null,
    billingPaidAtFrom: null,
    billingPaidAtTo: null,
  };
}

export function getBillingCustomerServiceRecordsFilterCount(
  filters: BillingCustomerServiceRecordsListFilters
) {
  const dateActive = Object.values(billingDateFields).some(([from, to]) =>
    Boolean(filters[from] || filters[to])
  );
  const nonDateKeys = Object.keys(filters).filter(
    (key) => !key.endsWith('From') && !key.endsWith('To')
  ) as Array<keyof BillingCustomerServiceRecordsListFilters>;
  return nonDateKeys.filter((key) => Boolean(filters[key])).length + Number(dateActive);
}

function positiveInteger(value: string | null, fallback: number, max: number) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, max) : fallback;
}

export function parseBillingCustomerServiceRecordsQuery(
  params: URLSearchParams,
  fallbackLimit = 10
): BillingCustomerServiceRecordsQuery {
  const base = parseCustomerServiceRecordsFiltersFromParams(params);
  const filters = emptyBillingCustomerServiceRecordsFilters();
  const shared = withoutProviderFilters(base);
  Object.assign(filters, shared);
  const status = params.get('billing_status');
  filters.billingStatus = status === 'SUBMITTED' || status === 'INVOICED' ? status : null;
  for (const key of billingDateKeys) filters[key] = params.get(billingDateParams[key]);
  const activeField = (Object.keys(billingDateFields) as BillingDateFieldId[]).find((field) => {
    const [from, to] = billingDateFields[field];
    return Boolean(filters[from] || filters[to]);
  });
  for (const [field, [from, to]] of Object.entries(billingDateFields)) {
    if (field !== activeField) {
      filters[from as keyof BillingCustomerServiceRecordsListFilters] = null;
      filters[to as keyof BillingCustomerServiceRecordsListFilters] = null;
    }
  }
  return {
    page: positiveInteger(params.get('page'), 1, 10000),
    limit: positiveInteger(params.get('limit'), fallbackLimit, 100),
    search: params.get('search') ?? '',
    filters,
  };
}

export function buildBillingCustomerServiceRecordsQuery(value: BillingCustomerServiceRecordsQuery) {
  const params = buildCustomerServiceRecordsQuery({
    ...value,
    sorting: null,
    filters: { ...value.filters, providerId: null, hasProvider: null },
  });
  params.delete('sort_strategy');
  const activeField = (Object.keys(billingDateFields) as BillingDateFieldId[]).find((field) => {
    const [from, to] = billingDateFields[field];
    return Boolean(value.filters[from] || value.filters[to]);
  });
  if (activeField) {
    for (const key of billingDateKeys) {
      const filterValue = value.filters[key];
      if (filterValue) params.set(billingDateParams[key], filterValue);
    }
  }
  return params;
}

export function buildBillingCustomerServiceRecordsExportQuery(
  value: Pick<BillingCustomerServiceRecordsQuery, 'search' | 'filters'>
) {
  const params = buildBillingCustomerServiceRecordsQuery({ ...value, page: 1, limit: 10 });
  params.delete('page');
  params.delete('limit');
  return params;
}

export function clearBillingDateFilters(filters: BillingCustomerServiceRecordsListFilters) {
  const next = { ...filters };
  for (const key of serviceDateKeys) next[key] = null;
  for (const key of billingDateKeys) next[key] = null;
  return next;
}
