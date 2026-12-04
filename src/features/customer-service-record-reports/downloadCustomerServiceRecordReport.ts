import { binaryRequest } from '@/lib/api-client';

export type CustomerServiceRecordReportKind = 'services' | 'receivables';
export type CustomerServiceRecordReportScope = 'administration' | 'billing';

const EXPORT_PATH: Record<CustomerServiceRecordReportScope, string> = {
  administration: '/v1/customer-service-records/exports',
  billing: '/v1/billing/customer-service-records/exports',
};

function filenameFromDisposition(header: string | null): string | null {
  if (!header) return null;
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(header)?.[1];
  const plain = /filename="?([^";]+)"?/i.exec(header)?.[1];
  let filename = plain ?? null;
  if (encoded) {
    try {
      filename = decodeURIComponent(encoded);
    } catch {
      filename = null;
    }
  }
  if (!filename) return null;
  const safe = filename.split(/[\\/]/).pop()?.trim();
  return safe?.toLowerCase().endsWith('.xlsx') ? safe : null;
}

export async function downloadCustomerServiceRecordReport({
  scope,
  kind,
  filters,
  token,
}: {
  scope: CustomerServiceRecordReportScope;
  kind: CustomerServiceRecordReportKind;
  filters: URLSearchParams;
  token: string;
}) {
  const query = filters.toString();
  const path = `${EXPORT_PATH[scope]}/${kind}${query ? `?${query}` : ''}`;
  const { blob, contentDisposition } = await binaryRequest(path, { token, method: 'GET' });
  const filename =
    filenameFromDisposition(contentDisposition) ??
    `${kind === 'services' ? 'servicios' : 'cuentas-por-cobrar'}${scope === 'billing' ? '-facturacion' : ''}-${new Date().toISOString().slice(0, 10)}.xlsx`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}
