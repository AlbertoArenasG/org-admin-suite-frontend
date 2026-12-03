'use client';

import { es, enUS } from 'date-fns/locale';
import { Filter, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  TableFilterDateRange,
  TableFilterDialog,
  TableFilterSection,
  TableFilterSelect,
  type TableFilterDateRangeValue,
} from '@/components/table-filter';
import {
  CustomerServiceRecordTextFilterFields,
  recordTextFilterKeys,
} from '@/components/customer-service-records/CustomerServiceRecordTextFilterFields';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type {
  BillingCustomerServiceRecordsListFilters,
  BillingCustomerServiceRecordOption,
} from '@/features/billing-customer-service-records/types';
import { useTranslationHydrated } from '@/hooks/useTranslationHydrated';
import {
  billingDateFields,
  clearBillingDateFilters,
  emptyBillingCustomerServiceRecordsFilters,
  getBillingCustomerServiceRecordsFilterCount,
  type BillingDateFieldId,
} from '@/utils/billingCustomerServiceRecordsQuery';

type Draft = BillingCustomerServiceRecordsListFilters & { dateRange: TableFilterDateRangeValue };
type Options = {
  items: BillingCustomerServiceRecordOption[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
};
type Props = {
  filters: BillingCustomerServiceRecordsListFilters;
  billingStatuses: Options;
  serviceTypes: Options;
  customers: {
    items: Array<{ id: string; companyName: string }>;
    status: string;
    error: string | null;
  };
  customerUsers: BillingCustomerServiceRecordOption[];
  customerUsersCustomerId: string | null;
  customerUsersLoading: boolean;
  onCustomerChange: (id: string | null) => void;
  onRetryBillingStatuses: () => void;
  onRetryServiceTypes: () => void;
  onRetryCustomers: () => void;
  onChange: (filters: BillingCustomerServiceRecordsListFilters) => void;
};

const operationalStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

function toDraft(filters: BillingCustomerServiceRecordsListFilters): Draft {
  const fieldId = (Object.keys(billingDateFields) as BillingDateFieldId[]).find((field) => {
    const [from, to] = billingDateFields[field];
    return Boolean(filters[from] || filters[to]);
  });
  const [from, to] = fieldId ? billingDateFields[fieldId] : [];
  return {
    ...filters,
    dateRange: {
      fieldId: fieldId ?? null,
      from: from ? filters[from] : null,
      to: to ? filters[to] : null,
    },
  };
}

function fromDraft(draft: Draft): BillingCustomerServiceRecordsListFilters {
  const { dateRange, ...filters } = draft;
  const next = clearBillingDateFilters(filters);
  const fieldId = dateRange.fieldId as BillingDateFieldId | null;
  if (fieldId && (dateRange.from || dateRange.to)) {
    const [from, to] = billingDateFields[fieldId];
    next[from] = dateRange.from;
    next[to] = dateRange.to;
  }
  for (const key of recordTextFilterKeys) next[key] = next[key]?.trim() || null;
  return next;
}

export function BillingCustomerServiceRecordsFilterDialog({
  filters,
  billingStatuses,
  serviceTypes,
  customers,
  customerUsers,
  customerUsersCustomerId,
  customerUsersLoading,
  onCustomerChange,
  onRetryBillingStatuses,
  onRetryServiceTypes,
  onRetryCustomers,
  onChange,
}: Props) {
  const { t, i18n } = useTranslationHydrated('billingCustomerServiceRecords');
  const { t: recordT } = useTranslationHydrated('customerServiceRecords');
  const [open, setOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const clearTimerRef = useRef<number | null>(null);
  const count = getBillingCustomerServiceRecordsFilterCount(filters);
  const fieldOptions = (Object.keys(billingDateFields) as BillingDateFieldId[]).map((id) => ({
    id,
    label: t(`filters.period.fields.${id}`),
  }));
  useEffect(() => {
    if (!count) setIsClearing(false);
  }, [count]);
  useEffect(
    () => () => {
      if (clearTimerRef.current !== null) window.clearTimeout(clearTimerRef.current);
    },
    []
  );

  return (
    <>
      <div className="inline-flex">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={count ? 'rounded-r-none' : undefined}
          onClick={() => setOpen(true)}
        >
          <Filter className="size-4" aria-hidden="true" />
          {t('filters.trigger')}
          {count ? (
            <>
              <span
                className="inline-flex size-5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
                aria-hidden="true"
              >
                {count}
              </span>
              <span className="sr-only">{t('filters.appliedCount', { count })}</span>
            </>
          ) : null}
        </Button>
        {count ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isClearing}
                className="-ml-px rounded-l-none"
                aria-label={t('filters.clear')}
                onClick={() => {
                  if (isClearing) return;
                  setIsClearing(true);
                  clearTimerRef.current = window.setTimeout(() => {
                    clearTimerRef.current = null;
                    onChange(emptyBillingCustomerServiceRecordsFilters());
                  }, 160);
                }}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={6}>
              {t('filters.clear')}
            </TooltipContent>
          </Tooltip>
        ) : null}
      </div>
      <TableFilterDialog
        open={open}
        onOpenChange={setOpen}
        value={toDraft(filters)}
        createDraft={(value) => ({ ...value, dateRange: { ...value.dateRange } })}
        createEmptyValue={() => toDraft(emptyBillingCustomerServiceRecordsFilters())}
        isEqual={(left, right) => JSON.stringify(left) === JSON.stringify(right)}
        hasActiveCriteria={(value) =>
          getBillingCustomerServiceRecordsFilterCount(fromDraft(value)) > 0
        }
        onApply={(value) => onChange(fromDraft(value))}
        labels={{
          title: t('filters.title'),
          clear: t('filters.clear'),
          cancel: t('filters.cancel'),
          apply: t('filters.apply'),
          showAll: t('filters.showAll'),
        }}
      >
        {({ draft, setDraft }) => (
          <>
            <TableFilterSection
              title={t('filters.classification.title')}
              description={t('filters.classification.description')}
            >
              <TableFilterSelect
                label={t('filters.classification.customer')}
                options={customers.items.map(({ id, companyName }) => ({
                  value: id,
                  label: companyName,
                }))}
                selectedValues={draft.customerId ? [draft.customerId] : []}
                onSelectedValuesChange={(values) => {
                  const customerId = values[0] ?? null;
                  setDraft((current) => ({ ...current, customerId, customerUserId: null }));
                  onCustomerChange(customerId);
                }}
                placeholder={t('filters.classification.customerPlaceholder')}
                orientation="responsive"
                searchable
                searchPlaceholder={t('filters.classification.searchOptions')}
                loading={customers.status === 'loading'}
              />
              {customers.error ? (
                <Button type="button" size="sm" variant="outline" onClick={onRetryCustomers}>
                  {t('actions.retry')}
                </Button>
              ) : null}
              <TableFilterSelect
                label={t('filters.classification.contact')}
                options={customerUsersCustomerId === draft.customerId ? customerUsers : []}
                selectedValues={draft.customerUserId ? [draft.customerUserId] : []}
                onSelectedValuesChange={(values) =>
                  setDraft((current) => ({ ...current, customerUserId: values[0] ?? null }))
                }
                placeholder={t('filters.classification.contactPlaceholder')}
                orientation="responsive"
                searchable
                searchPlaceholder={t('filters.classification.searchOptions')}
                loading={customerUsersLoading}
                disabled={!draft.customerId}
              />
              <TableFilterSelect
                label={t('filters.classification.operationalStatus')}
                options={operationalStatuses.map((value) => ({
                  value,
                  label: recordT(
                    `statuses.${({ PENDING: 'pending', IN_PROGRESS: 'inProgress', COMPLETED: 'completed', CANCELLED: 'cancelled' } as const)[value]}`
                  ),
                }))}
                selectedValues={draft.operationalStatus ? [draft.operationalStatus] : []}
                onSelectedValuesChange={(values) =>
                  setDraft((current) => ({
                    ...current,
                    operationalStatus: (values[0] as typeof current.operationalStatus) ?? null,
                  }))
                }
                placeholder={t('filters.classification.statusPlaceholder')}
                orientation="responsive"
              />
              <TableFilterSelect
                label={t('filters.classification.serviceType')}
                options={serviceTypes.items}
                selectedValues={draft.serviceTypeCode ? [draft.serviceTypeCode] : []}
                onSelectedValuesChange={(values) =>
                  setDraft((current) => ({ ...current, serviceTypeCode: values[0] ?? null }))
                }
                placeholder={t('filters.classification.serviceTypePlaceholder')}
                orientation="responsive"
                searchable
                searchPlaceholder={t('filters.classification.searchOptions')}
                loading={serviceTypes.status === 'loading'}
              />
              {serviceTypes.error ? (
                <Button type="button" size="sm" variant="outline" onClick={onRetryServiceTypes}>
                  {t('actions.retry')}
                </Button>
              ) : null}
              <TableFilterSelect
                label={t('filters.billingStatus')}
                options={billingStatuses.items.filter(
                  ({ value }) => value === 'SUBMITTED' || value === 'INVOICED'
                )}
                selectedValues={draft.billingStatus ? [draft.billingStatus] : []}
                onSelectedValuesChange={(values) =>
                  setDraft((current) => ({
                    ...current,
                    billingStatus: (values[0] as typeof current.billingStatus) ?? null,
                  }))
                }
                placeholder={t('filters.placeholder')}
                orientation="responsive"
                loading={billingStatuses.status === 'loading'}
                emptyMessage={billingStatuses.error ?? t('filters.emptyOptions')}
              />
              {billingStatuses.error ? (
                <Button type="button" size="sm" variant="outline" onClick={onRetryBillingStatuses}>
                  {t('actions.retry')}
                </Button>
              ) : null}
            </TableFilterSection>
            <TableFilterSection title={t('filters.recordFields.title')}>
              <CustomerServiceRecordTextFilterFields
                values={draft}
                labels={
                  Object.fromEntries(
                    recordTextFilterKeys.map((key) => [key, t(`filters.recordFields.${key}`)])
                  ) as Record<(typeof recordTextFilterKeys)[number], string>
                }
                onChange={(key, value) => setDraft((current) => ({ ...current, [key]: value }))}
              />
            </TableFilterSection>
            <TableFilterSection
              title={t('filters.period.title')}
              description={t('filters.period.description')}
            >
              <TableFilterDateRange
                fields={fieldOptions}
                value={draft.dateRange}
                onValueChange={(dateRange) => setDraft((current) => ({ ...current, dateRange }))}
                presets={[
                  { id: 'previous-week', label: t('filters.period.previousWeek') },
                  { id: 'current-week', label: t('filters.period.currentWeek') },
                  { id: 'next-week', label: t('filters.period.nextWeek') },
                  { id: 'previous-month', label: t('filters.period.previousMonth') },
                  { id: 'current-month', label: t('filters.period.currentMonth') },
                  { id: 'next-month', label: t('filters.period.nextMonth') },
                ]}
                labels={{
                  fieldLabel: t('filters.period.field'),
                  fieldPlaceholder: t('filters.period.fieldPlaceholder'),
                  from: t('filters.period.from'),
                  to: t('filters.period.to'),
                  clearPeriod: t('filters.period.clear'),
                  clearDate: t('filters.period.clearDate'),
                  openCalendar: t('filters.period.openCalendar'),
                }}
                calendarLocale={i18n.language.startsWith('es') ? es : enUS}
                orientation="responsive"
              />
            </TableFilterSection>
          </>
        )}
      </TableFilterDialog>
    </>
  );
}
