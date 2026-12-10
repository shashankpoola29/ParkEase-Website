const API_BASE =
  import.meta.env.VITE_API_URL || "https://parkeasebackend-9ljq.onrender.com/api";

export function getToken(): string | null {
  return localStorage.getItem("parkease_token");
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem("parkease_token", token);
  else localStorage.removeItem("parkease_token");
}

export async function apiRequest<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || data?.error || `Request failed (${res.status})`);
  }
  return data?.data ?? data;
}

export function getTicketDownloadUrl(bookingId: string) {
  return `${API_BASE}/bookings/${bookingId}/ticket.pdf`;
}