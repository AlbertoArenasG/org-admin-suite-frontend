'use client';

import { ChevronDown, Download } from 'lucide-react';
import { useState } from 'react';

import { useDashboardViewAccess } from '@/components/dashboard-shell';
import { showToast } from '@/components/toast';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  downloadCustomerServiceRecordReport,
  type CustomerServiceRecordReportKind,
  type CustomerServiceRecordReportScope,
} from '@/features/customer-service-record-reports/downloadCustomerServiceRecordReport';
import { useAppSelector } from '@/hooks/useAppSelector';

type Labels = {
  trigger: string;
  loading: string;
  services: string;
  receivables: string;
  error: string;
  success: string;
};

export function CustomerServiceRecordReportDownload({
  scope,
  filters,
  labels,
}: {
  scope: CustomerServiceRecordReportScope;
  filters: URLSearchParams;
  labels: Labels;
}) {
  const { can } = useDashboardViewAccess();
  const token = useAppSelector((state) => state.auth.token);
  const [pending, setPending] = useState<CustomerServiceRecordReportKind | null>(null);

  if (!can('READ')) return null;

  const handleDownload = async (kind: CustomerServiceRecordReportKind) => {
    if (pending || !token) return;
    setPending(kind);
    try {
      await downloadCustomerServiceRecordReport({ scope, kind, filters, token });
      showToast({ type: 'success', title: labels.success });
    } catch (error) {
      showToast({
        type: 'error',
        title: labels.error,
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setPending(null);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!token || pending !== null}
          loading={pending !== null}
          loadingLabel={labels.loading}
        >
          <Download aria-hidden="true" />
          {labels.trigger}
          <ChevronDown aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => void handleDownload('services')}>
          {labels.services}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void handleDownload('receivables')}>
          {labels.receivables}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
