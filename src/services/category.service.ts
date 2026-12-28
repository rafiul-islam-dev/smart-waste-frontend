
import { authenticatedFetch } from "@/lib/authenticated-fetch";

export interface WasteCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  acceptedWasteExamples: string[];
  pricePerKg: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const parseResponse = async (response: Response) => {
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Category request failed");
  }

  return result;
};

export const categoryService = {
  getPublicCategories: async (): Promise<WasteCategory[]> => {
    const response = await fetch(`${API_URL}/api/categories`, {
      cache: "no-store",
    });

    const result = await parseResponse(response);
    return result.data;
  },

  getAdminCategories: async (params?: {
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
      `/api/categories/admin?${query.toString()}`
    );

    return parseResponse(response);
  },

  getAdminCategoryById: async (id: string) => {
    const response = await authenticatedFetch(
      `/api/categories/admin/${id}`
    );

    return parseResponse(response);
  },

  createCategory: async (formData: FormData) => {
    const response = await authenticatedFetch("/api/categories/admin", {
      method: "POST",
      body: formData,
    });

    return parseResponse(response);
  },

  updateCategory: async (id: string, formData: FormData) => {
    const response = await authenticatedFetch(
      `/api/categories/admin/${id}`,
      {
        method: "PATCH",
        body: formData,
      }
    );

    return parseResponse(response);
  },

  updateStatus: async (id: string, isActive: boolean) => {
    const response = await authenticatedFetch(
      `/api/categories/admin/${id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      }
    );

    return parseResponse(response);
  },

  deleteCategory: async (id: string) => {
    const response = await authenticatedFetch(
      `/api/categories/admin/${id}`,
      { method: "DELETE" }
    );

    return parseResponse(response);
  },
};
