
import { authenticatedFetch } from "@/lib/authenticated-fetch";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface ServiceArea {
  _id: string;
  name: string;
  city: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceAreaPayload {
  name: string;
  city: string;
  description?: string;
  isActive: boolean;
}

export interface ServiceAreaListResponse {
  success: boolean;
  data: ServiceArea[];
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
    throw new Error(result.message || "Service area request failed");
  }

  return result;
};

export const serviceAreaService = {
  getPublicAreas: async (): Promise<ServiceArea[]> => {
    const response = await fetch(`${API_URL}/api/service-areas`, {
      cache: "no-store",
    });

    const result = await parseResponse(response);
    return result.data;
  },

  getAdminAreas: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
  }): Promise<ServiceAreaListResponse> => {
    const query = new URLSearchParams();

    Object.entries(params || {}).forEach(([key, value]) => {
      if (value !== undefined) {
        query.set(key, String(value));
      }
    });

    const response = await authenticatedFetch(
      `/api/service-areas/admin?${query.toString()}`
    );

    return parseResponse(response);
  },

  getAdminAreaById: async (id: string): Promise<ServiceArea> => {
    const response = await authenticatedFetch(
      `/api/service-areas/admin/${id}`
    );

    const result = await parseResponse(response);
    return result.data;
  },

  createArea: async (payload: ServiceAreaPayload) => {
    const response = await authenticatedFetch("/api/service-areas/admin", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    return parseResponse(response);
  },

  updateArea: async (
    id: string,
    payload: Partial<ServiceAreaPayload>
  ) => {
    const response = await authenticatedFetch(
      `/api/service-areas/admin/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );

    return parseResponse(response);
  },

  updateStatus: async (id: string, isActive: boolean) => {
    const response = await authenticatedFetch(
      `/api/service-areas/admin/${id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      }
    );

    return parseResponse(response);
  },

  deleteArea: async (id: string) => {
    const response = await authenticatedFetch(
      `/api/service-areas/admin/${id}`,
      {
        method: "DELETE",
      }
    );

    return parseResponse(response);
  },
};
