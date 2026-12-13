
import { API_URL } from "./config";

async function request(path, options = {}) {
  const isFormData =
    typeof FormData !== "undefined" &&
    options.body instanceof FormData;

  const response = await fetch(`${API_URL}/api/catalog${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(!isFormData && options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Error al comunicarse con productos");
  }

  return data;
}

export const getAll = () => request("/products");

export const getOne = (id) => request(`/products/${id}`);

export const getAdminAll = () => request("/products/admin/all");

export const create = (formData) =>
  request("/products", {
    method: "POST",
    body: formData,
  });

export const update = (id, formData) =>
  request(`/products/${id}`, {
    method: "PUT",
    body: formData,
  });

export const updateStatus = (id, isActive) =>
  request(`/products/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
