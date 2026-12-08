type KanbanAsset = {
  name: string;
  identifier: string;
  brand: string;
  model: string;
  serialNumber: string;
  observations: string | null;
};

type KanbanCardLabels = {
  equipment: string;
  identifier: string;
  brand: string;
  model: string;
  serialNumber: string;
  observations: string;
  estimatedDelivery: string;
  actualDelivery: string;
};

type CustomerServiceRecordKanbanCardContentProps = {
  serviceNumber: string;
  customerName: string;
  serviceType: string;
  assets: KanbanAsset[];
  estimatedDeliveryAt: string | null;
  deliveredToCustomerAt: string | null;
  labels: KanbanCardLabels;
};

function formatDate(value: string | null) {
  if (!value) return '—';
  const [year, month, day] = value.slice(0, 10).split('-');
  return year && month && day ? `${day}/${month}/${year}` : '—';
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <p className="min-w-0 break-words text-muted-foreground">
      <span className="font-medium text-foreground">{label}:</span> {value?.trim() || '—'}
    </p>
  );
}

export function CustomerServiceRecordKanbanCardContent({
  serviceNumber,
  customerName,
  serviceType,
  assets,
  estimatedDeliveryAt,
  deliveredToCustomerAt,
  labels,
}: CustomerServiceRecordKanbanCardContentProps) {
  return (
    <div className="min-w-0 space-y-2 text-sm">
      <strong className="block break-words">{serviceNumber}</strong>
      <p className="break-words text-muted-foreground">{customerName}</p>
      {assets.length ? (
        assets.map((asset, index) => (
          <div className="space-y-1 border-t pt-2" key={index}>
            <p className="break-words font-medium">{asset.name || labels.equipment}</p>
            <Detail label={labels.identifier} value={asset.identifier} />
            <Detail label={labels.brand} value={asset.brand} />
            <Detail label={labels.model} value={asset.model} />
            <Detail label={labels.serialNumber} value={asset.serialNumber} />
            {asset.observations && (
              <Detail label={labels.observations} value={asset.observations} />
            )}
          </div>
        ))
      ) : (
        <p className="border-t pt-2">{serviceType}</p>
      )}
      <div className="space-y-1 border-t pt-2">
        <Detail label={labels.estimatedDelivery} value={formatDate(estimatedDeliveryAt)} />
        <Detail label={labels.actualDelivery} value={formatDate(deliveredToCustomerAt)} />
      </div>
    </div>
  );
}
