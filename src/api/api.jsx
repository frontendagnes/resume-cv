// api.js
const API_URL = "/api";

// 1. DEFINICJA NIESTANDARDOWEGO BŁĘDU
class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status; // Kod statusu HTTP (np. 401, 404, 500)
    this.data = data; // Dane z backendu (np. tablica z błędami walidacji)
  }
}

// 2. GŁÓWNA FUNKCJA WYKONAWCZA (ŻĄDANIE)
async function request(
  method,
  path,
  { headers = {}, body, ...customConfig } = {},
) {
  const token = localStorage.getItem("token");
  const isFormData = body instanceof FormData;

  // 1. Budujemy podstawowe nagłówki
  const requestHeaders = { ...headers };

  // 2. Jeśli mamy token, dodajemy go zawsze
  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  // 3. Logika Content-Type:
  // - Jeśli to FormData, NIE ustawiamy Content-Type (przeglądarka musi zrobić to sama)
  // - Jeśli jest zwykłe body (nie FormData), ustawiamy application/json
  if (body && !isFormData) {
    requestHeaders["Content-Type"] = "application/json";
  }

  // 4. Składamy pełną konfigurację
  const config = {
    method,
    headers: requestHeaders,
    ...customConfig,
  };

  // 5. Przygotowanie body: stringujemy tylko zwykłe obiekty, FormData leci surowe
  if (body) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_URL}${path}`, config);

    // Bezpieczne parsowanie JSON-a
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new ApiError(
        data.message || `Błąd HTTP: ${response.status}`,
        response.status,
        data,
      );
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    } else if (error.name === "AbortError") {
      console.warn("Żądanie zostało anulowane:", path);
      throw error;
    } else {
      console.error("Błąd sieci lub nieoczekiwany błąd:", error);
      throw new ApiError(
        "Wystąpił nieoczekiwany błąd sieci lub serwer nie odpowiada.",
        0,
        null,
      );
    }
  }
}

// 3. INTERFEJS UŻYTKOWNIKA (FASADA)
const api = {
  get: async (path, options = {}) => request("GET", path, options),
  post: async (path, data, options = {}) =>
    request("POST", path, { ...options, body: data }),
  put: async (path, data, options = {}) =>
    request("PUT", path, { ...options, body: data }),
  delete: async (path, options = {}) => request("DELETE", path, options),
};

export default api;
