
import { API_URL } from "./config";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}/api/catalog${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Error al comunicarse con categorías");
  }

  return data;
}

// Lectura pública: solamente categorías activas.
export const getAll = () => request("/categories");

// Lectura administrativa: incluye categorías archivadas.
export const getAdminAll = () => request("/categories/admin/all");

export const create = (payload) =>
  request("/categories", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const update = (id, payload) =>
  request(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const updateStatus = (id, isActive) =>
  request(`/categories/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
