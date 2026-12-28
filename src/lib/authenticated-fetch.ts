import { authClient } from "./auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

export const authenticatedFetch = async (
  path: string,
  options: RequestInit = {}
) => {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Authentication token unavailable");
  }

  const headers = new Headers(options.headers);
const isFormData =
  typeof FormData !== "undefined" &&
  options.body instanceof FormData;
  headers.set("Authorization", `Bearer ${data.token}`);

  if (options.body && !isFormData && !headers.has("Content-Type")) {
  headers.set("Content-Type", "application/json");
}

  return fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });
};