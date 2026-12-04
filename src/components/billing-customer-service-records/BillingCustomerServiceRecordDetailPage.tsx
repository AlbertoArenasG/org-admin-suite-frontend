'use client';

import { useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';

import { CustomerServiceRecordAssetPageHeader } from '@/components/customer-service-records/CustomerServiceRecordAssetPageHeader';
import { CustomerServiceRecordDetailRoute } from '@/components/customer-service-records/CustomerServiceRecordDetailRoute';
import {
  DashboardContentReveal,
  DashboardPageComposition,
  DashboardPageContentScroller,
  useDashboardViewAccess,
} from '@/components/dashboard-shell';
import { useNextDashboardBreadcrumbs } from '@/components/dashboard-shell/migration';
import { ResourceFormSkeleton } from '@/components/resource-form';
import { Button } from '@/components/ui/button';
import {
  fetchBillingCustomerServiceRecordDetail,
  resetBillingCustomerServiceRecordDetail,
} from '@/features/billing-customer-service-records';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { useTranslationHydrated } from '@/hooks/useTranslationHydrated';
import { BillingCustomerServiceRecordInvoiceSection } from './BillingCustomerServiceRecordInvoiceSection';
import { BillingCustomerServiceRecordLifecycleSection } from './BillingCustomerServiceRecordLifecycleSection';
import { BillingCustomerServiceRecordDocumentsSection } from './BillingCustomerServiceRecordDocumentsSection';
import { BillingCustomerServiceRecordArchivesSection } from './BillingCustomerServiceRecordArchivesSection';
import { BillingCustomerServiceRecordCommentsSection } from './BillingCustomerServiceRecordCommentsSection';
import {
  BillingCustomerServiceRecordReadOnlySections,
  BillingCustomerServiceRecordServiceSection,
} from './BillingCustomerServiceRecordReadOnlySections';

export function BillingCustomerServiceRecordDetailPage() {
  const params = useParams<{ recordId: string }>();
  const dispatch = useAppDispatch();
  const { can } = useDashboardViewAccess();
  const { resetSegments, setSegments } = useNextDashboardBreadcrumbs();
  const { t } = useTranslationHydrated('billingCustomerServiceRecords');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const authHydrated = useAppSelector((state) => state.auth.hydrated);
  const detail = useAppSelector((state) => state.billingCustomerServiceRecords.detail);
  const record = detail.currentRecordId === params.recordId ? detail.record : null;
  const loading =
    !authHydrated ||
    (!record && (detail.currentRecordId !== params.recordId || detail.status === 'loading'));
  const loadError =
    detail.status === 'failed' && detail.currentRecordId === params.recordId ? detail.error : null;
  const dashboardLabel = t('detail.dashboard');
  const listLabel = t('detail.list');
  const recordLabel = record ? t('detail.breadcrumb', { folio: record.serviceNumber }) : null;

  useEffect(() => {
    if (params.recordId && authHydrated)
      void dispatch(fetchBillingCustomerServiceRecordDetail({ recordId: params.recordId }));
  }, [authHydrated, dispatch, params.recordId]);
  useEffect(
    () => () => {
      dispatch(resetBillingCustomerServiceRecordDetail());
    },
    [dispatch]
  );
  useEffect(() => {
    if (recordLabel === null) return;
    setSegments([
      { label: dashboardLabel, href: '/dashboard', hideOnDesktop: true },
      { label: listLabel, href: '/dashboard/billing/customer-service-records' },
      { label: recordLabel },
    ]);
    return resetSegments;
  }, [dashboardLabel, listLabel, recordLabel, resetSegments, setSegments]);

  const navigationItems = [
    { id: 'general-details', label: t('detail.service.title') },
    { id: 'billing', label: t('detail.billing.title') },
    { id: 'billing-lifecycle', label: t('lifecycle.title') },
    { id: 'billing-archives', label: t('archives.title') },
    { id: 'billing-comments', label: t('comments.title') },
    { id: 'customer-delivery', label: t('detail.customerDelivery.title') },
    ...(record?.provider ? [{ id: 'provider', label: t('detail.provider.title') }] : []),
    { id: 'equipment', label: t('detail.equipment.title') },
    { id: 'documents', label: t('detail.documents.title') },
  ];

  return (
    <DashboardPageComposition>
      {record ? (
        <CustomerServiceRecordAssetPageHeader
          asset={record.assets[0]}
          customerName={record.customer.name}
          labels={{
            customer: t('detail.customer'),
            unnamedAsset: t('detail.unnamedAsset'),
            brand: t('detail.brand'),
            model: t('detail.model'),
            identifier: t('detail.identifier'),
          }}
        />
      ) : null}
      <DashboardPageContentScroller padding="default" ref={scrollContainerRef}>
        {loading ? (
          <CustomerServiceRecordDetailRoute
            loading
            navigationItems={navigationItems}
            navigationLabel={t('detail.navigationLabel')}
            scrollContainerRef={scrollContainerRef}
          >
            <ResourceFormSkeleton
              contentSurface={{ base: 'bare', md: 'inset' }}
              density={{ base: 'compact', md: 'comfortable' }}
              dividers="hidden"
              groups={[{ fields: 4, orientation: 'responsive' }]}
              surface={{ base: 'bare', md: 'card' }}
            />
          </CustomerServiceRecordDetailRoute>
        ) : null}
        {loadError ? (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-sm text-destructive">
            <p role="alert">{loadError}</p>
            <Button
              className="mt-4"
              size="sm"
              type="button"
              variant="outline"
              onClick={() =>
                void dispatch(
                  fetchBillingCustomerServiceRecordDetail({ recordId: params.recordId })
                )
              }
            >
              {t('actions.retry')}
            </Button>
          </div>
        ) : null}
        {record ? (
          <DashboardContentReveal>
            <CustomerServiceRecordDetailRoute
              navigationItems={navigationItems}
              navigationLabel={t('detail.navigationLabel')}
              scrollContainerRef={scrollContainerRef}
            >
              <BillingCustomerServiceRecordServiceSection record={record} />
              <BillingCustomerServiceRecordInvoiceSection
                canUpdate={can('UPDATE')}
                record={record}
              />
              <BillingCustomerServiceRecordLifecycleSection
                canUpdate={can('UPDATE')}
                record={record}
              />
              <BillingCustomerServiceRecordArchivesSection
                canUpdate={can('UPDATE')}
                record={record}
              />
              <BillingCustomerServiceRecordCommentsSection
                canUpdate={can('UPDATE')}
                record={record}
              />
              <BillingCustomerServiceRecordReadOnlySections record={record} />
              <BillingCustomerServiceRecordDocumentsSection
                canUpdate={can('UPDATE')}
                record={record}
              />
            </CustomerServiceRecordDetailRoute>
          </DashboardContentReveal>
        ) : null}
      </DashboardPageContentScroller>
    </DashboardPageComposition>
  );
}
