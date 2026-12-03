import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export const recordTextFilterKeys = [
  'serviceNumberDisplay',
  'assetName',
  'assetIdentifier',
  'assetBrand',
  'assetModel',
  'assetSerialNumber',
  'quotationReferenceNumber',
  'purchaseOrderReferenceNumber',
  'invoiceReferenceNumber',
] as const;

export type RecordTextFilterKey = (typeof recordTextFilterKeys)[number];

type Props = {
  values: Record<RecordTextFilterKey, string | null>;
  labels: Record<RecordTextFilterKey, string>;
  onChange: (key: RecordTextFilterKey, value: string | null) => void;
};

export function CustomerServiceRecordTextFilterFields({ values, labels, onChange }: Props) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {recordTextFilterKeys.map((key) => (
        <div key={key} className="space-y-1.5">
          <Label htmlFor={`record-filter-${key}`}>{labels[key]}</Label>
          <Input
            id={`record-filter-${key}`}
            value={values[key] ?? ''}
            onChange={(event) => onChange(key, event.target.value || null)}
          />
        </div>
      ))}
    </div>
  );
}
