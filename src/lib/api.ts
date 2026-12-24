const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function checkApiHealth() {
  if (!API_URL) {
    throw new Error("API URL is not configured");
  }

  const response = await fetch(
    `${API_URL}/api/health`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Backend API is unavailable");
  }

  return response.json();
}