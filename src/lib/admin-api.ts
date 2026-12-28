import { authenticatedFetch } from "./authenticated-fetch";

export interface CreateOperatorData {
  name: string;
  email: string;
  password: string;
}

export const createOperatorAccount = async (
  data: CreateOperatorData
) => {
  const response = await authenticatedFetch(
    "/api/admin/operators",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to create operator");
  }

  return result;
};

export const getOperators = async (
  page = 1,
  limit = 10
) => {
  const response = await authenticatedFetch(
    `/api/admin/operators?page=${page}&limit=${limit}`
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to retrieve operators");
  }

  return result;
};


export interface AdminDashboardStats {
  overview: {
    totalCustomers: number;
    totalOperators: number;
    totalRequests: number;
    totalRevenue: number;
    successfulPayments: number;
    pendingRequests: number;
    completedRequests: number;
  };
  requestStatusCounts: {
    status: string;
    count: number;
  }[];
  recentRequests: {
    _id: string;
    requestNumber: string;
    customerId: string;
    cityOrArea: string;
    status: string;
    paymentStatus: string;
    estimatedTotalFee: number;
    finalTotalFee?: number;
    createdAt: string;
  }[];
}

export const getAdminDashboardStats = async (): Promise<AdminDashboardStats> => {
  const response = await authenticatedFetch(
    "/api/admin/dashboard/stats"
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Unable to retrieve dashboard statistics"
    );
  }

  return result.data;
};


export interface AdminCollectionRequest {
  _id: string;
  requestNumber: string;
  customerId: string;
  assignedOperatorId?: string;
  areaId: string;
  cityOrArea: string;
  pickupAddress: string;
  preferredDate: string;
  preferredTimeSlot: string;
  confirmedPickupDate?: string;
  confirmedTimeSlot?: string;
  additionalInstructions?: string;
  items: {
    _id?: string;
    categoryId: string;
    categorySnapshot: {
      name: string;
      image: string;
    };
    estimatedWeight: number;
    actualWeight?: number;
    savedPricePerKg: number;
    estimatedFee: number;
    finalFee?: number;
    description?: string;
    wasteImage?: string;
  }[];
  estimatedTotalFee: number;
  finalTotalFee?: number;
  status: string;
  paymentStatus: string;
  collectionNotes?: string;
  collectionProofImage?: string;
  rejectionReason?: string;
  cancellationReason?: string;
  collectedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCollectionRequestResponse {
  success: boolean;
  data: AdminCollectionRequest[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const getAdminCollectionRequests = async (
  page = 1,
  limit = 10,
  search = "",
  status = "ALL"
): Promise<AdminCollectionRequestResponse> => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    search,
    status,
  });

  const response = await authenticatedFetch(
    `/api/admin/collection-requests?${params.toString()}`
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to retrieve collection requests");
  }

  return result;
};

export const getAdminCollectionRequestById = async (
  id: string
): Promise<AdminCollectionRequest> => {
  const response = await authenticatedFetch(
    `/api/admin/collection-requests/${id}`
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to retrieve request details");
  }

  return result.data;
};

export const approveCollectionRequest = async (id: string) => {
  const response = await authenticatedFetch(
    `/api/admin/collection-requests/${id}/approve`,
    { method: "PATCH" }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to approve request");
  }

  return result;
};

export const rejectCollectionRequest = async (
  id: string,
  reason: string
) => {
  const response = await authenticatedFetch(
    `/api/admin/collection-requests/${id}/reject`,
    {
      method: "PATCH",
      body: JSON.stringify({ reason }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to reject request");
  }

  return result;
};

export const assignCollectionOperator = async (
  id: string,
  operatorId: string
) => {
  const response = await authenticatedFetch(
    `/api/admin/collection-requests/${id}/assign`,
    {
      method: "PATCH",
      body: JSON.stringify({ operatorId }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to assign operator");
  }

  return result;
};
