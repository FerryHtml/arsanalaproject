export async function api<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Permintaan gagal diproses.");
  return data as T;
}
export async function uploadFile(file: File, purpose: "proof" | "image") {
  const form = new FormData(); form.append("file", file); form.append("purpose", purpose);
  const response = await fetch("/api/uploads", { method: "POST", body: form });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Upload gagal.");
  return data.url as string;
}
