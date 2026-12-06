import { API_URL } from "./config";

async function parseResponse(response, fallbackMessage) {
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.error || result.message || fallbackMessage);
    error.status = response.status;
    error.details = result;
    throw error;
  }
  return result;
}

export async function getAll({ includeArchived = false } = {}) {
  const query = includeArchived ? "?includeArchived=true" : "";
  const response = await fetch(`${API_URL}/api/ingredients${query}`, { credentials: "include" });
  return parseResponse(response, "Error al obtener los ingredientes");
}

export async function create(data) {
  const response = await fetch(`${API_URL}/api/ingredients`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return parseResponse(response, "Error al crear el ingrediente");
}

export async function update(id, ingredient) {
  const response = await fetch(`${API_URL}/api/ingredients/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ingredient),
  });
  return parseResponse(response, "Error al actualizar el ingrediente");
}

export async function updateUnitPrice(id, data) {
  const response = await fetch(`${API_URL}/api/ingredients/updatePrice/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return parseResponse(response, "Error al actualizar el precio");
}

export async function updateName(id, data) {
  const response = await fetch(`${API_URL}/api/ingredients/updateName/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return parseResponse(response, "Error al actualizar el nombre");
}

export async function archive(id) {
  const response = await fetch(`${API_URL}/api/ingredients/${id}/archive`, {
    method: "PATCH",
    credentials: "include",
  });
  return parseResponse(response, "Error al archivar el ingrediente");
}

export async function restore(id) {
  const response = await fetch(`${API_URL}/api/ingredients/${id}/restore`, {
    method: "PATCH",
    credentials: "include",
  });
  return parseResponse(response, "Error al reactivar el ingrediente");
}

export async function getPriceHistory(id) {
  const response = await fetch(`${API_URL}/api/ingredients/${id}/price-history`, {
    credentials: "include",
  });
  return parseResponse(response, "Error al consultar el historial de precios");
}

export async function remove(id) {
  const response = await fetch(`${API_URL}/api/ingredients/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  return parseResponse(response, "Error al eliminar el ingrediente");
}
