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
