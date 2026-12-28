
import { authenticatedFetch } from "@/lib/authenticated-fetch";

export interface ServiceArea {
  _id: string;
  name: string;
  city: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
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
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/service-areas`,
      { cache: "no-store" }
    );

    const result = await parseResponse(response);
    return result.data;
  },

  getAdminAreas: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
  }) => {
    const query = new URLSearchParams();

    Object.entries(params || {}).forEach(([key, value]) => {
      if (value !== undefined) {
        query.set(key, String(value));
      }
    });

    const response = await authenticatedFetch(
      `/service-areas/admin?${query.toString()}`
    );

    return parseResponse(response);
  },

  createArea: async (payload: {
    name: string;
    city: string;
    description?: string;
    isActive: boolean;
  }) => {
    const response = await authenticatedFetch("/service-areas/admin", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    return parseResponse(response);
  },

  updateArea: async (id: string, payload: Partial<ServiceArea>) => {
    const response = await authenticatedFetch(
      `/service-areas/admin/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );

    return parseResponse(response);
  },

  updateStatus: async (id: string, isActive: boolean) => {
    const response = await authenticatedFetch(
      `/service-areas/admin/${id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      }
    );

    return parseResponse(response);
  },

  deleteArea: async (id: string) => {
    const response = await authenticatedFetch(
      `/service-areas/admin/${id}`,
      { method: "DELETE" }
    );

    return parseResponse(response);
  },
};
