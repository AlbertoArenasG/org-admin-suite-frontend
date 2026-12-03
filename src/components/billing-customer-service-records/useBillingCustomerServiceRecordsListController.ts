'use client';

import { useCallback, useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import {
  fetchBillingCustomerServiceRecords,
  fetchBillingCustomerServiceRecordStatusOptions,
  fetchBillingCustomerServiceRecordServiceTypeOptions,
} from '@/features/billing-customer-service-records';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { useDataTablePreferencesStore } from '@/stores/useDataTablePreferencesStore';
import {
  buildBillingCustomerServiceRecordsQuery,
  parseBillingCustomerServiceRecordsQuery,
} from '@/utils/billingCustomerServiceRecordsQuery';
import { fetchCustomerOptions } from '@/features/customers';
import { fetchCustomerRelatedUserOptions } from '@/features/user-customer-relationships/userCustomerRelationshipsThunks';
import {
  emptyBillingCustomerServiceRecordsFilters,
  getBillingCustomerServiceRecordsFilterCount,
} from '@/utils/billingCustomerServiceRecordsQuery';
import { useBillingCustomerServiceRecordsTableStore } from './useBillingCustomerServiceRecordsTableStore';

export function useBillingCustomerServiceRecordsListController() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const searchParamsString = useSearchParams().toString();
  const pendingLocalQueriesRef = useRef(new Set<string>());
  const list = useAppSelector((state) => state.billingCustomerServiceRecords.list);
  const options = useAppSelector((state) => state.billingCustomerServiceRecords.options);
  const serviceTypeOptions = useAppSelector(
    (state) => state.billingCustomerServiceRecords.serviceTypeOptions
  );
  const customerOptions = useAppSelector((state) => state.customers.options);
  const relatedUserOptions = useAppSelector(
    (state) => state.userCustomerRelationships.relatedOptions
  );
  const userId = useAppSelector((state) => state.auth.user?.id ?? null);
  const preferencesHydrated = useDataTablePreferencesStore((state) => state.hasHydrated);
  const preferredLimit = useDataTablePreferencesStore((state) =>
    userId ? (state.pageSizeByUser[userId] ?? 10) : 10
  );
  const setPreferredPageSize = useDataTablePreferencesStore((state) => state.setPageSize);
  const preferredLimitRef = useRef(preferredLimit);
  preferredLimitRef.current = preferredLimit;

  const page = useBillingCustomerServiceRecordsTableStore((state) => state.page);
  const limit = useBillingCustomerServiceRecordsTableStore((state) => state.limit);
  const search = useBillingCustomerServiceRecordsTableStore((state) => state.search);
  const appliedSearch = useBillingCustomerServiceRecordsTableStore((state) => state.appliedSearch);
  const filters = useBillingCustomerServiceRecordsTableStore((state) => state.filters);
  const visibleColumnIds = useBillingCustomerServiceRecordsTableStore(
    (state) => state.visibleColumnIds
  );
  const initialized = useBillingCustomerServiceRecordsTableStore((state) => state.initialized);
  const setPage = useBillingCustomerServiceRecordsTableStore((state) => state.setPage);
  const setLimit = useBillingCustomerServiceRecordsTableStore((state) => state.setLimit);
  const setSearch = useBillingCustomerServiceRecordsTableStore((state) => state.setSearch);
  const setAppliedSearch = useBillingCustomerServiceRecordsTableStore(
    (state) => state.setAppliedSearch
  );
  const setFilters = useBillingCustomerServiceRecordsTableStore((state) => state.setFilters);
  const setVisibleColumnIds = useBillingCustomerServiceRecordsTableStore(
    (state) => state.setVisibleColumnIds
  );
  const syncFromUrl = useBillingCustomerServiceRecordsTableStore((state) => state.syncFromUrl);
  const reset = useBillingCustomerServiceRecordsTableStore((state) => state.reset);

  const refetch = useCallback(() => {
    void dispatch(
      fetchBillingCustomerServiceRecords({
        page,
        limit,
        search: appliedSearch,
        filters,
      })
    );
  }, [appliedSearch, filters, dispatch, limit, page]);

  useEffect(
    () => () => {
      pendingLocalQueriesRef.current.clear();
      reset();
    },
    [reset]
  );

  useEffect(() => {
    if (!preferencesHydrated) return;
    const isLocalQueryUpdate = pendingLocalQueriesRef.current.delete(searchParamsString);
    if (isLocalQueryUpdate && initialized) return;
    syncFromUrl(
      parseBillingCustomerServiceRecordsQuery(
        new URLSearchParams(searchParamsString),
        preferredLimitRef.current
      )
    );
  }, [initialized, preferencesHydrated, searchParamsString, syncFromUrl, userId]);

  useEffect(() => {
    if (options.status === 'idle') void dispatch(fetchBillingCustomerServiceRecordStatusOptions());
    if (serviceTypeOptions.status === 'idle')
      void dispatch(fetchBillingCustomerServiceRecordServiceTypeOptions());
    if (customerOptions.status === 'idle') void dispatch(fetchCustomerOptions());
  }, [dispatch, options.status, serviceTypeOptions.status, customerOptions.status]);

  useEffect(() => {
    if (filters.customerId && relatedUserOptions.customerId !== filters.customerId)
      void dispatch(fetchCustomerRelatedUserOptions({ customerId: filters.customerId }));
  }, [dispatch, filters.customerId, relatedUserOptions.customerId]);

  useEffect(() => {
    const timer = window.setTimeout(() => setAppliedSearch(search.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [search, setAppliedSearch]);

  useEffect(() => {
    if (initialized) refetch();
  }, [initialized, refetch]);

  useEffect(() => {
    if (!initialized) return;
    const next = buildBillingCustomerServiceRecordsQuery({
      page,
      limit,
      search: appliedSearch,
      filters,
    }).toString();
    if (next === searchParamsString) return;
    pendingLocalQueriesRef.current.add(next);
    router.replace(`${pathname}?${next}`, { scroll: false });
  }, [appliedSearch, filters, initialized, limit, page, pathname, router, searchParamsString]);

  useEffect(() => {
    if (!initialized || list.status !== 'succeeded') return;
    const lastPage = Math.max(1, list.totalPages);
    if (page > lastPage) setPage(lastPage);
  }, [initialized, list.status, list.totalPages, page, setPage]);

  const setPreferredLimit = useCallback(
    (nextLimit: number) => {
      setLimit(nextLimit);
      if (userId) setPreferredPageSize(userId, nextLimit);
    },
    [setLimit, setPreferredPageSize, userId]
  );

  return {
    list,
    options,
    page,
    limit,
    search,
    appliedSearch,
    filters,
    visibleColumnIds,
    serviceTypeOptions,
    customerOptions,
    relatedUserOptions,
    setPage,
    setLimit: setPreferredLimit,
    setSearch,
    setAppliedSearch,
    setFilters,
    setVisibleColumnIds,
    refetch,
    refetchOptions: () => void dispatch(fetchBillingCustomerServiceRecordStatusOptions()),
    refetchServiceTypes: () => void dispatch(fetchBillingCustomerServiceRecordServiceTypeOptions()),
    refetchCustomers: () => void dispatch(fetchCustomerOptions()),
    loadCustomerUsers: (customerId: string | null) => {
      if (customerId) void dispatch(fetchCustomerRelatedUserOptions({ customerId }));
    },
    clearCriteria: () => {
      setSearch('');
      setAppliedSearch('');
      setFilters(emptyBillingCustomerServiceRecordsFilters());
      setPage(1);
    },
    hasActiveCriteria: Boolean(
      appliedSearch || getBillingCustomerServiceRecordsFilterCount(filters)
    ),
  };
}

export type BillingCustomerServiceRecordsListController = ReturnType<
  typeof useBillingCustomerServiceRecordsListController
>;
