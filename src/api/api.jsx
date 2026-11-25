// api.js
// Odbieramy adres z zmiennych środowiskowych Vite i czyścimy ewentualny slash na końcu
const rawBaseUrl = import.meta.env.VITE_APP_BASE_URL || "";
const cleanBaseUrl = rawBaseUrl.replace(/\/+$/, "");

// Jeśli zmienna istnieje, składamy np. "https://resume-backend-gx4k.onrender.com/api"
// Jeśli zmienna jest pusta (np. w dev bez env), zostaje sam `/api`
const API_URL = cleanBaseUrl ? `${cleanBaseUrl}/api` : "/api";

// ============================================================
// 1. DEFINICJA NIESTANDARDOWEGO BŁĘDU
// ============================================================

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}
// const API_URL = "/api";

// // ============================================================
// // 1. DEFINICJA NIESTANDARDOWEGO BŁĘDU
// // ============================================================

// class ApiError extends Error {
//   constructor(message, status, data) {
//     super(message);
//     this.name = "ApiError";
//     this.status = status;
//     this.data = data;
//   }
// }

// ============================================================
// 2. GŁÓWNA FUNKCJA WYKONAWCZA (ŻĄDANIE)
// ============================================================

async function request(
  method,
  path,
  { headers = {}, body, responseType = "json", ...customConfig } = {},
) {
  const token = localStorage.getItem("token");
  const isFormData = body instanceof FormData;

  // ==========================================================
  // 1. ROZPOZNANIE PEŁNEGO ADRESU URL
  // ==========================================================

  // Jeżeli przekazano pełny adres HTTP/HTTPS,
  // nie doklejamy do niego API_URL.

  const requestUrl = /^https?:\/\//i.test(path) ? path : `${API_URL}${path}`;

  // ==========================================================
  // 2. NAGŁÓWKI
  // ==========================================================

  const requestHeaders = { ...headers };

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  // ==========================================================
  // 3. CONTENT-TYPE
  // ==========================================================

  if (body && !isFormData) {
    requestHeaders["Content-Type"] = "application/json";
  }

  // ==========================================================
  // 4. KONFIGURACJA FETCH
  // ==========================================================

  const config = {
    method,
    headers: requestHeaders,
    ...customConfig,
  };

  // ==========================================================
  // 5. BODY
  // ==========================================================

  if (body) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  // ==========================================================
  // 6. WYKONANIE ŻĄDANIA
  // ==========================================================

  try {
    const response = await fetch(requestUrl, config);

    // ========================================================
    // 7. OBSŁUGA BŁĘDÓW HTTP
    // ========================================================

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));

      throw new ApiError(
        data.message || `Błąd HTTP: ${response.status}`,
        response.status,
        data,
      );
    }

    // ========================================================
    // 8. OBSŁUGA BLOB
    // ========================================================

    // Wykorzystywane m.in. do pobierania zdjęć galerii.

    if (responseType === "blob") {
      return await response.blob();
    }

    // ========================================================
    // 9. STANDARDOWA ODPOWIEDŹ JSON
    // ========================================================

    if (response.status === 204) {
      return null;
    }

    return await response.json().catch(() => ({}));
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

// ============================================================
// 3. INTERFEJS UŻYTKOWNIKA (FASADA)
// ============================================================

const api = {
  get: async (path, options = {}) => request("GET", path, options),

  post: async (path, data, options = {}) =>
    request("POST", path, {
      ...options,
      body: data,
    }),

  put: async (path, data, options = {}) =>
    request("PUT", path, {
      ...options,
      body: data,
    }),

  delete: async (path, options = {}) => request("DELETE", path, options),
};

export default api;
