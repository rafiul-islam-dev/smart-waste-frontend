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