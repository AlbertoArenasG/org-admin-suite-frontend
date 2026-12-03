export type CustomerServiceRecordOperationalStatus =
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';
export type CustomerServiceRecordBillingStatus = 'NOT_SUBMITTED' | 'SUBMITTED' | 'INVOICED';
export type CustomerServiceRecordBillingNotificationStatus = 'NOT_REQUESTED' | 'SENT' | 'FAILED';
export type CustomerServiceRecordInvoiceStatus =
  | 'PENDING'
  | 'IN_PROCESS_PAYMENT'
  | 'PAID'
  | 'OVERDUE'
  | 'CANCELLED'
  | 'REJECTED';
export type CustomerServiceRecordSortField =
  | 'service_number'
  | 'requested_at'
  | 'received_at'
  | 'estimated_customer_delivery_at'
  | 'provider_estimated_return_at'
  | 'operational_status'
  | 'created_at';

export type CustomerServiceRecordRequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
export type CustomerServiceRecordSortDirection = 'asc' | 'desc';
export interface CustomerServiceRecordDerivedStatus {
  code: string;
  name: string;
  nameKey: string | null;
  colorHex: string;
  source: { code: string; name: string; nameKey: string };
  effectiveStartDate: string | null;
}

export interface CustomerServiceRecordOption {
  value: string;
  label: string;
}

export interface CustomerServiceRecordInterval {
  years: number;
  months: number;
  weeks: number;
  days: number;
}

export interface CustomerServiceRecordLocalizedValue {
  code: string;
  name: string;
  nameKey: string | null;
}

export interface CustomerServiceRecordBillingNotification {
  status: CustomerServiceRecordLocalizedValue & {
    code: CustomerServiceRecordBillingNotificationStatus;
  };
  attemptedAt: string | null;
  sentAt: string | null;
  failureReason: string | null;
}

export interface CustomerServiceRecordBillingMutationError {
  message: string;
  status: number | null;
}

export interface CustomerServiceRecordAttachment {
  fileId: string;
  originalName: string;
  mimeType: string;
  size: number;
  downloadUrl: string;
  previewUrl: string;
}

export interface CustomerServiceRecordProviderFollowUpRule {
  interval: CustomerServiceRecordInterval;
  recipientGroupIds: string[];
  ccRecipientGroupIds: string[];
}

export interface CustomerServiceRecordProviderFollowUp {
  enabled: boolean;
  rules: CustomerServiceRecordProviderFollowUpRule[];
}

export interface CustomerServiceRecordDetail {
  customerServiceRecordId: string;
  serviceNumber: string;
  serviceType: { serviceTypeCode: string; name: string };
  requestedAt: string;
  observations: string | null;
  operationalStatus: CustomerServiceRecordLocalizedValue & {
    code: CustomerServiceRecordOperationalStatus;
  };
  billingStatus: CustomerServiceRecordLocalizedValue & {
    code: CustomerServiceRecordBillingStatus;
  };
  billingNotification: CustomerServiceRecordBillingNotification;
  billingInstructions: string | null;
  billing?: {
    instructions: string | null;
    invoiceStatus: CustomerServiceRecordLocalizedValue | null;
    issuedAt: string | null;
    deliveredAt: string | null;
    paymentTerm: CustomerServiceRecordInterval | null;
    estimatedPaymentAt: string | null;
    paidAt: string | null;
  };
  customer: {
    customerId: string;
    name: string;
    users: Array<{ userId: string; name: string; email: string }>;
  };
  assets: Array<{
    assetId: string;
    name: string;
    identifier: string;
    brand: string;
    model: string;
    serialNumber: string;
    observations: string | null;
    intakeConditionFiles: CustomerServiceRecordAttachment[];
    deliveryConditionFiles: CustomerServiceRecordAttachment[];
    reports: CustomerServiceRecordAttachment[];
  }>;
  customerDelivery: {
    receivedAt: string | null;
    estimatedDeliveryInterval: CustomerServiceRecordInterval;
    estimatedDeliveryAt: string | null;
    deliveredToCustomerAt: string | null;
    statusPolicyId: string | null;
    notificationPolicyId: string | null;
    statusMaterialization: CustomerServiceRecordDerivedStatus | null;
    notificationMaterialization: unknown | null;
  };
  provider: {
    providerId: string;
    name: string;
    workOrderReference: string | null;
    deliveredToProviderAt: string | null;
    estimatedReturnInterval: CustomerServiceRecordInterval;
    estimatedReturnAt: string | null;
    returnedFromProviderAt: string | null;
    statusPolicyId: string | null;
    notificationPolicyId: string | null;
    followUp: CustomerServiceRecordProviderFollowUp;
    statusMaterialization: CustomerServiceRecordDerivedStatus | null;
    notificationMaterialization: unknown | null;
    followUpMaterialization: unknown[];
  } | null;
  attachmentsCount: number;
  quotation: { referenceNumber: string | null; files: CustomerServiceRecordAttachment[] };
  purchaseOrder: { referenceNumber: string | null; files: CustomerServiceRecordAttachment[] };
  invoice: {
    referenceNumber: string | null;
    files: CustomerServiceRecordAttachment[];
    paymentComplements: Array<{
      complementId: string;
      referenceNumber: string | null;
      files: CustomerServiceRecordAttachment[];
    }>;
  };
  otherFiles: CustomerServiceRecordAttachment[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface UpdateCustomerServiceRecordDetailsPayload {
  serviceTypeCode: string;
  requestedAt: string;
  observations: string | null;
  operationalStatus: CustomerServiceRecordOperationalStatus;
}

export interface UpdateCustomerServiceRecordCustomerDeliveryPayload {
  customer: {
    customerId: string;
    customerUserIds: string[];
  };
  customerDelivery: {
    receivedAt: string | null;
    estimatedDeliveryInterval: CustomerServiceRecordInterval;
    estimatedDeliveryAt: string | null;
    deliveredToCustomerAt: string | null;
    statusPolicyId: string | null;
    notificationPolicyId: string | null;
  };
}

export interface UpdateCustomerServiceRecordAssetPayload {
  assetId: string;
  name?: string;
  identifier?: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  observations?: string | null;
  intakeConditionFileIds?: string[];
  deliveryConditionFileIds?: string[];
  reportFileIds?: string[];
}

export interface UpdateCustomerServiceRecordProviderPayload {
  provider: {
    providerId: string;
    workOrderReference: string | null;
    deliveredToProviderAt: string | null;
    estimatedReturnInterval: CustomerServiceRecordInterval;
    estimatedReturnAt: string | null;
    returnedFromProviderAt: string | null;
    statusPolicyId: string | null;
    notificationPolicyId: string | null;
    followUp: CustomerServiceRecordProviderFollowUp;
  } | null;
}

export type CustomerServiceRecordDocumentType =
  | 'quotation'
  | 'purchase-order'
  | 'invoice'
  | 'other-files';

export interface UpdateCustomerServiceRecordDocumentPayload {
  documentType: CustomerServiceRecordDocumentType;
  fileIds: string[];
  referenceNumber?: string | null;
}

export interface UploadedCustomerServiceRecordFile {
  fileId: string;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface CustomerServiceRecordsListFilters {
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
  operationalStatus: CustomerServiceRecordOperationalStatus | null;
  billingStatus: CustomerServiceRecordBillingStatus | null;
  serviceTypeCode: string | null;
  customerId: string | null;
  providerId: string | null;
  hasProvider: boolean | null;
  requestedAtFrom: string | null;
  requestedAtTo: string | null;
  receivedAtFrom: string | null;
  receivedAtTo: string | null;
  estimatedCustomerDeliveryAtFrom: string | null;
  estimatedCustomerDeliveryAtTo: string | null;
  providerEstimatedReturnAtFrom: string | null;
  providerEstimatedReturnAtTo: string | null;
  deliveredToProviderAtFrom: string | null;
  deliveredToProviderAtTo: string | null;
  returnedFromProviderAtFrom: string | null;
  returnedFromProviderAtTo: string | null;
  deliveredToCustomerAtFrom: string | null;
  deliveredToCustomerAtTo: string | null;
}

export interface CustomerServiceRecordsListSort {
  field: CustomerServiceRecordSortField;
  direction: CustomerServiceRecordSortDirection;
}

export interface FetchCustomerServiceRecordsParams {
  page?: number;
  limit?: number;
  itemsPerPage?: number;
  search?: string | null;
  filters?: Partial<CustomerServiceRecordsListFilters>;
  sorts?: CustomerServiceRecordsListSort[];
  sortStrategy?: 'work_priority' | null;
}
export interface CustomerServiceRecordListItem {
  customerServiceRecordId: string;
  serviceNumber: string;
  observations: string | null;
  serviceType: { serviceTypeCode: string; name: string };
  requestedAt: string;
  customer: { customerId: string; name: string };
  assets: Array<{
    assetId: string;
    name: string;
    identifier: string;
    brand: string;
    model: string;
    serialNumber: string;
    observations: string | null;
  }>;
  operationalStatus: {
    code: CustomerServiceRecordOperationalStatus;
    name: string;
    nameKey: string;
  };
  billingStatus: CustomerServiceRecordLocalizedValue & {
    code: CustomerServiceRecordBillingStatus;
  };
  billingNotification: CustomerServiceRecordBillingNotification;
  invoiceStatus: CustomerServiceRecordLocalizedValue | null;
  estimatedPaymentAt: string | null;
  issuedAt: string | null;
  deliveredAt: string | null;
  paidAt: string | null;
  customerDelivery: {
    receivedAt: string | null;
    estimatedDeliveryAt: string | null;
    deliveredToCustomerAt: string | null;
    statusMaterialization: CustomerServiceRecordDerivedStatus | null;
  };
  provider: {
    estimatedReturnAt: string | null;
    statusMaterialization: CustomerServiceRecordDerivedStatus | null;
  } | null;
  updatedAt: string | null;
}

export interface CustomerServiceRecordCreateValues {
  serviceTypeCode: string;
  requestedAt: string;
  customerId: string;
  customerUserIds: string[];
  asset: {
    name: string;
    identifier: string;
    brand: string;
    model: string;
    serialNumber: string;
  };
}

export interface CreateCustomerServiceRecordPayload {
  serviceTypeCode: string;
  requestedAt: string;
  observations: null;
  customer: { customerId: string; customerUserIds: string[] };
  assets: [
    {
      name: string;
      identifier: string;
      brand: string;
      model: string;
      serialNumber: string;
      observations: null;
    },
  ];
}

export interface CustomerServiceRecordsState {
  ganttTimeline: {
    chunks: Record<
      number,
      {
        items: import('./customerServiceRecordTimelineMapper').TimelineRecord[];
        status: CustomerServiceRecordRequestStatus;
        error: string | null;
        requestId: string | null;
      }
    >;
    retainedRange: { first: number; last: number } | null;
  };
  timeline: {
    items: import('./customerServiceRecordTimelineMapper').TimelineRecord[];
    status: CustomerServiceRecordRequestStatus;
    error: string | null;
    key: string | null;
    requestId: string | null;
  };
  list: {
    items: CustomerServiceRecordListItem[];
    status: CustomerServiceRecordRequestStatus;
    error: string | null;
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
  };
  options: {
    serviceTypes: CustomerServiceRecordOption[];
    providers: CustomerServiceRecordOption[];
    status: CustomerServiceRecordRequestStatus;
    error: string | null;
  };
  billingStatusOptions: {
    items: CustomerServiceRecordOption[];
    status: CustomerServiceRecordRequestStatus;
    error: string | null;
  };
  detail: {
    record: CustomerServiceRecordDetail | null;
    status: CustomerServiceRecordRequestStatus;
    error: string | null;
    currentRecordId: string | null;
  };
  detailOptions: {
    serviceTypes: CustomerServiceRecordOption[];
    status: CustomerServiceRecordRequestStatus;
    error: string | null;
  };
  detailCustomerDeliveryOptions: {
    customers: CustomerServiceRecordOption[];
    statusPolicies: CustomerServiceRecordOption[];
    notificationPolicies: CustomerServiceRecordOption[];
    status: CustomerServiceRecordRequestStatus;
    error: string | null;
  };
  detailCustomerUsers: {
    customerId: string | null;
    users: CustomerServiceRecordOption[];
    status: CustomerServiceRecordRequestStatus;
    error: string | null;
  };
  detailProviderOptions: {
    providers: CustomerServiceRecordOption[];
    statusPolicies: CustomerServiceRecordOption[];
    notificationPolicies: CustomerServiceRecordOption[];
    recipientGroups: CustomerServiceRecordOption[];
    status: CustomerServiceRecordRequestStatus;
    error: string | null;
  };
  mutations: {
    createStatus: CustomerServiceRecordRequestStatus;
    deleteStatus: CustomerServiceRecordRequestStatus;
    error: string | null;
    message: string | null;
    lastCreatedRecordId: string | null;
    currentRecordId: string | null;
    updateDetailsStatus: CustomerServiceRecordRequestStatus;
    updateDetailsError: string | null;
    updateCustomerDeliveryStatus: CustomerServiceRecordRequestStatus;
    updateCustomerDeliveryError: string | null;
    updateAssetStatus: CustomerServiceRecordRequestStatus;
    updateAssetError: string | null;
    updateProviderStatus: CustomerServiceRecordRequestStatus;
    updateProviderError: string | null;
    updateDocumentStatus: CustomerServiceRecordRequestStatus;
    updateDocumentError: string | null;
    updateBillingStatus: CustomerServiceRecordRequestStatus;
    updateBillingError: string | null;
    updateBillingErrorStatus: number | null;
    updateBillingRecordId: string | null;
  };
}
