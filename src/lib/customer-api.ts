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

  getMyCollectionRequests: async (page = 1, limit = 10) => {
    const query = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    const response = await authenticatedFetch(
      `/api/collection-requests?${query.toString()}`
    );

    return parseResponse(response);
  },
};