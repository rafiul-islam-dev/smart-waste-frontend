
import { authenticatedFetch } from "@/lib/authenticated-fetch";

export interface OperatorRequestItem {
  _id: string;
  requestNumber: string;
  customerId: string;
  areaId:
    | string
    | {
        _id: string;
        name: string;
        city: string;
      };
  cityOrArea: string;
  pickupAddress: string;
  preferredDate: string;
  preferredTimeSlot: string;
  confirmedPickupDate?: string;
  confirmedTimeSlot?: string;
  estimatedTotalFee: number;
  finalTotalFee?: number;
  status: string;
  paymentStatus: string;
  items: {
    categorySnapshot: {
      name: string;
      image: string;
    };
    estimatedWeight: number;
    actualWeight?: number;
  }[];
  createdAt: string;
  updatedAt: string;
}

interface OperatorRequestsResponse {
  success: boolean;
  message?: string;
  data: OperatorRequestItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const operatorService = {
  getMyAssignedRequests: async (
    page = 1,
    limit = 10,
    status?: string
  ): Promise<OperatorRequestsResponse> => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (status) {
      params.set("status", status);
    }

    const response = await authenticatedFetch(
      `/api/operator/my-requests?${params.toString()}`
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Unable to load assigned requests"
      );
    }

    return result;
  },
};
