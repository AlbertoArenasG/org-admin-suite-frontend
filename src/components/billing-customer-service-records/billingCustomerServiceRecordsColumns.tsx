import Link from 'next/link';

import type { DataTableColumn } from '@/components/data-table';
import { BadgeCell } from '@/components/data-table/cells';
import { CustomerServiceRecordServiceAndAssetsCell } from '@/components/customer-service-records/CustomerServiceRecordServiceAndAssetsCell';
import type { BillingCustomerServiceRecordRow } from '@/features/billing-customer-service-records';

type Labels = {
  serviceNumber: string;
  customer: string;
  serviceAndAssets: string;
  billingStatus: string;
  invoiceStatus: string;
  operationalStatus: string;
  requestedAt: string;
  deliveredToCustomerAt: string;
  issuedAt: string;
  estimatedPaymentAt: string;
  paidAt: string;
  empty: string;
  locale: string;
};

const BILLING_STATUS_COLORS: Record<string, string> = {
  SUBMITTED: '#2563eb',
  INVOICED: '#0d9488',
};

const INVOICE_STATUS_COLORS: Record<string, string> = {
  IN_PROCESS_PAYMENT: '#2563eb',
  PAID: '#16a34a',
  OVERDUE: '#dc2626',
  CANCELLED: '#64748b',
  REJECTED: '#dc2626',
};

const OPERATIONAL_STATUS_COLORS: Record<string, string> = {
  IN_PROGRESS: '#2563eb',
  COMPLETED: '#16a34a',
  CANCELLED: '#64748b',
};

function formatDate(value: string | null, locale: string, empty: string) {
  if (!value) return empty;
  const isTimestamp = value.includes('T');
  const date = new Date(isTimestamp ? value : `${value}T12:00:00Z`);
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeZone: isTimestamp ? undefined : 'UTC',
  }).format(date);
}

export function createBillingCustomerServiceRecordsColumns(
  labels: Labels
): DataTableColumn<BillingCustomerServiceRecordRow>[] {
  return [
    {
      id: 'serviceNumber',
      header: labels.serviceNumber,
      ariaLabel: labels.serviceNumber,
      accessor: (row) => row.serviceNumber,
      cell: (row, { highlight }) => (
        <Link
          href={`/dashboard/billing/customer-service-records/${row.customerServiceRecordId}`}
          className="font-mono font-normal text-muted-foreground hover:text-foreground hover:underline"
        >
          {highlight(row.serviceNumber)}
        </Link>
      ),
      width: { initial: 80, min: 80, max: 160, resizable: true },
      visibility: { hideable: false },
    },
    {
      id: 'serviceAndAssets',
      header: labels.serviceAndAssets,
      ariaLabel: labels.serviceAndAssets,
      accessor: (row) =>
        [row.serviceType.name, ...row.assets.map((asset) => `${asset.name} ${asset.identifier}`)]
          .filter(Boolean)
          .join(' '),
      cell: (row, { highlight }) => (
        <CustomerServiceRecordServiceAndAssetsCell row={row} highlight={highlight} />
      ),
      textBehavior: 'wrap',
      width: { initial: 360, min: 260, max: 580, resizable: true },
    },
    {
      id: 'operationalStatus',
      header: labels.operationalStatus,
      ariaLabel: labels.operationalStatus,
      accessor: (row) => row.operationalStatus.name,
      cell: (row) => (
        <BadgeCell
          label={row.operationalStatus.name}
          color={OPERATIONAL_STATUS_COLORS[row.operationalStatus.code]}
          variant="subtle"
        />
      ),
      width: { initial: 158, min: 140, max: 230, resizable: true },
    },
    {
      id: 'billingStatus',
      header: labels.billingStatus,
      ariaLabel: labels.billingStatus,
      accessor: (row) => row.billingStatus.name,
      cell: (row) => (
        <BadgeCell
          label={row.billingStatus.name}
          color={BILLING_STATUS_COLORS[row.billingStatus.code]}
          variant="subtle"
        />
      ),
      width: { initial: 168, min: 152, max: 260, resizable: true },
    },
    {
      id: 'invoiceStatus',
      header: labels.invoiceStatus,
      ariaLabel: labels.invoiceStatus,
      accessor: (row) => row.invoiceStatus?.name ?? labels.empty,
      cell: (row) =>
        row.invoiceStatus ? (
          <BadgeCell
            label={row.invoiceStatus.name}
            color={INVOICE_STATUS_COLORS[row.invoiceStatus.code]}
            variant="subtle"
          />
        ) : (
          <span className="text-muted-foreground">{labels.empty}</span>
        ),
      width: { initial: 170, min: 145, max: 240, resizable: true },
    },
    {
      id: 'requestedAt',
      header: labels.requestedAt,
      ariaLabel: labels.requestedAt,
      accessor: (row) => row.requestedAt,
      cell: (row) => formatDate(row.requestedAt, labels.locale, labels.empty),
      width: { initial: 165, min: 145, max: 230, resizable: true },
    },
    {
      id: 'deliveredToCustomerAt',
      header: labels.deliveredToCustomerAt,
      ariaLabel: labels.deliveredToCustomerAt,
      accessor: (row) => row.customerDelivery.deliveredToCustomerAt ?? '',
      cell: (row) =>
        formatDate(row.customerDelivery.deliveredToCustomerAt, labels.locale, labels.empty),
      width: { initial: 165, min: 145, max: 230, resizable: true },
    },
    {
      id: 'issuedAt',
      header: labels.issuedAt,
      ariaLabel: labels.issuedAt,
      accessor: (row) => row.issuedAt ?? '',
      cell: (row) => formatDate(row.issuedAt, labels.locale, labels.empty),
      width: { initial: 155, min: 140, max: 220, resizable: true },
    },
    {
      id: 'estimatedPaymentAt',
      header: labels.estimatedPaymentAt,
      ariaLabel: labels.estimatedPaymentAt,
      accessor: (row) => row.estimatedPaymentAt ?? '',
      cell: (row) => formatDate(row.estimatedPaymentAt, labels.locale, labels.empty),
      width: { initial: 180, min: 155, max: 235, resizable: true },
    },
    {
      id: 'paidAt',
      header: labels.paidAt,
      ariaLabel: labels.paidAt,
      accessor: (row) => row.paidAt ?? '',
      cell: (row) => formatDate(row.paidAt, labels.locale, labels.empty),
      width: { initial: 155, min: 140, max: 220, resizable: true },
    },
    {
      id: 'customer',
      header: labels.customer,
      ariaLabel: labels.customer,
      accessor: (row) => row.customer.name,
      cell: (row, { highlight }) => (
        <span className="block truncate" title={row.customer.name}>
          {highlight(row.customer.name)}
        </span>
      ),
      textBehavior: 'truncate',
      width: { initial: 280, min: 180, max: 420, resizable: true },
    },
  ];
}
