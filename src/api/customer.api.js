import { API_URL } from "./config";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}/api/customers${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Error al comunicarse con clientes");
  return data;
}

export const getAll = (params = "") => request(`/${params ? `?${params}` : ""}`);
export const getOne = (id) => request(`/${id}`);
export const create = (payload) => request("/", { method: "POST", body: JSON.stringify(payload) });
export const update = (id, payload) => request(`/${id}`, { method: "PUT", body: JSON.stringify(payload) });
export const getPrices = (id) => request(`/${id}/prices`);
export const previewPrice = (id, productId) => request(`/${id}/price/${productId}`);
export const savePrice = (id, productId, payload) =>
  request(`/${id}/prices/${productId}`, { method: "PUT", body: JSON.stringify(payload) });
export const removePrice = (id, productId) =>
  request(`/${id}/prices/${productId}`, { method: "DELETE" });
