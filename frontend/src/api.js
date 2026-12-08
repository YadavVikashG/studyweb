const API_URL = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");

export async function api(path, { method = "GET", body, token } = {}) {
  if (import.meta.env.PROD && !API_URL) {
    throw new Error("This deployment is not connected to the API. Set VITE_API_URL in Vercel to your backend URL, then redeploy.");
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error(`Could not reach the API. Confirm your backend is running and allows requests from ${window.location.origin}.`);
  }

  const contentType = response.headers.get("content-type") || "";
  let data = null;
  if (response.status !== 204) {
    if (!contentType.toLowerCase().includes("application/json")) {
      if (response.status === 404) {
        throw new Error("The API route was not found. Check that VITE_API_URL points to your backend's base URL, not your Vercel site.");
      }
      throw new Error(`The API returned an unexpected response (${response.status}). Check the backend URL and deployment logs.`);
    }
    try {
      data = await response.json();
    } catch {
      throw new Error("The API returned invalid JSON. Check the backend deployment logs.");
    }
  }
  if (!response.ok) throw new Error(data?.message || "Something went wrong. Please try again.");
  return data;
}
