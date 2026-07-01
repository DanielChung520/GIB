export const API_BASE = import.meta.env.VITE_API_URL ?? "/api";

export function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error ?? "API error");
  }
  return res.json();
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(apiUrl(path));
  if (!res.ok) throw new Error(res.statusText);
  return res.json();
}

export function authHeaders(): Record<string, string> {
  const token = localStorage.getItem("gib-token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}
