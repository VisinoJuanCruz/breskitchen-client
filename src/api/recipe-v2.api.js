import { API_URL } from "./config";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}/api/catalog${path}`, {
    credentials: "include",
    ...options,
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Error al comunicarse con recetas");
  return data;
}

export const getAll = () => request("/recipes");
export const create = (payload) => request("/recipes", { method: "POST", body: JSON.stringify(payload) });
export const createVersion = (id, payload) => request(`/recipes/${id}/versions`, { method: "POST", body: JSON.stringify(payload) });
