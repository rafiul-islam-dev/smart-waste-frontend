
import { authClient } from "./auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL!
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

export const authenticatedFetch = async (
  path: string,
  options: RequestInit = {}
): Promise<Response> => {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Authentication token unavailable");
  }

  const normalizedPath = `/${path.replace(/^\/+/, "")}`;

  const finalPath = normalizedPath.startsWith("/api/")
    ? normalizedPath
    : `/api${normalizedPath}`;

  const headers = new Headers(options.headers);

  const isFormData =
    typeof FormData !== "undefined" &&
    options.body instanceof FormData;

  headers.set("Authorization", `Bearer ${data.token}`);

  if (
    options.body &&
    !isFormData &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(`${API_URL}${finalPath}`, {
    ...options,
    headers,
    credentials: "include",
  });
};
