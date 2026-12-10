import { Platform } from "react-native";

// Troque pelo IPv4 do seu PC se estiver testando no celular físico via Expo Go
const LOCAL_IP = "192.168.0.10";
const USE_EMULATOR = true;

const HOST = USE_EMULATOR
  ? Platform.OS === "android"
    ? "192.168.1.6"
    : "localhost"
  : LOCAL_IP;

export const API_URL = `http://${HOST}:3000/api`;

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) return null;

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Erro ao comunicar com o servidor.");
  }

  return data;
}

export function fetchProducts({ search = "", category = "Todas" } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.append("search", search.trim());
  if (category && category !== "Todas") params.append("category", category);

  const query = params.toString();
  return request(`/products${query ? `?${query}` : ""}`);
}

export function fetchCategories() {
  return request("/categories");
}

export function fetchProductById(id) {
  return request(`/products/${id}`);
}

export function createProduct(payload) {
  return request("/products", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateProduct(id, payload) {
  return request(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteProduct(id) {
  return request(`/products/${id}`, {
    method: "DELETE",
  });
}

export function createEvaluation(productId, payload) {
  return request(`/products/${productId}/evaluations`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}