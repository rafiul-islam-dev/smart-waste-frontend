
import { authenticatedFetch } from "@/lib/authenticated-fetch";

export interface CreateCollectionRequestItem {
  categoryId: string;
  estimatedWeight: number;
  description?: string;
}

export interface CreateCollectionRequestPayload {
  areaId: string;
  pickupAddress: string;
  preferredDate: string;
  preferredTimeSlot: string;
  additionalInstructions?: string;
  items: CreateCollectionRequestItem[];
}

export interface CollectionRequestItem {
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
}

export type CollectionRequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "CANCELLED";

export interface CollectionRequest {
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
  items: CollectionRequestItem[];
  estimatedTotalFee: number;
  finalTotalFee?: number;
  status: CollectionRequestStatus;
  paymentStatus: "UNPAID" | "PENDING" | "PAID" | "FAILED";
  collectionNotes?: string;
  collectionProofImage?: string;
  rejectionReason?: string;
  cancellationReason?: string;
  collectedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CollectionRequestListResponse {
  success: boolean;
  data: CollectionRequest[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const parseResponse = async (response: Response) => {
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Collection request failed");
  }

  return result;
};

export const customerService = {
  createCollectionRequest: async (
    payload: CreateCollectionRequestPayload
  ) => {
    const response = await authenticatedFetch("/api/collection-requests", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    return parseResponse(response);
  },

  getMyCollectionRequests: async (
    page = 1,
    limit = 10,
    status = "ALL"
  ): Promise<CollectionRequestListResponse> => {
    const query = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (status !== "ALL") {
      query.set("status", status);
    }

    const response = await authenticatedFetch(
      `/api/collection-requests?${query.toString()}`
    );

    return parseResponse(response);
  },

  getMyCollectionRequestById: async (id: string) => {
    const response = await authenticatedFetch(
      `/api/collection-requests/${id}`
    );

    return parseResponse(response);
  },

  cancelCollectionRequest: async (id: string, reason: string) => {
    const response = await authenticatedFetch(
      `/api/collection-requests/${id}/cancel`,
      {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      }
    );

    return parseResponse(response);
  },
};
