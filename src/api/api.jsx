// api.js

// ============================================================
// 1. KONFIGURACJA API
// ============================================================

const rawBaseUrl = import.meta.env.VITE_APP_BASE_URL || "";
const cleanBaseUrl = rawBaseUrl.replace(/\/+$/, "");

const API_URL = cleanBaseUrl ? `${cleanBaseUrl}/api` : "/api";

// ============================================================
// 2. NIESTANDARDOWY BŁĄD API
// ============================================================

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

// ============================================================
// 3. REFRESH SINGLE-FLIGHT
// ============================================================

// Jedna operacja refresh na kartę przeglądarki.

let refreshPromise = null;

// Wspólna nazwa blokady dla wszystkich kart tej aplikacji.
// Web Locks zabezpiecza przed równoczesną rotacją refresh tokena
// w kartach korzystających z tego samego mechanizmu.

const REFRESH_LOCK_NAME = "cv-maker-auth-refresh";

// ============================================================
// 4. POMOCNICZE FUNKCJE
// ============================================================

const isFullUrl = (path) => /^https?:\/\//i.test(path);

const getRequestUrl = (path) => {
  return isFullUrl(path) ? path : `${API_URL}${path}`;
};

const shouldSkipRefresh = (path, skipAuth) => {
  if (skipAuth) return true;

  const excludedEndpoints = [
    "/auth/register",
    "/auth/login",
    "/auth/google",
    "/auth/forgot-password",
    "/auth/reset-password",
    "/auth/reset-email",
    "/auth/refresh-token",
    "/auth/logout",
  ];

  return excludedEndpoints.some((endpoint) => path.includes(endpoint));
};

// ============================================================
// 5. WYKONANIE ODŚWIEŻENIA ACCESS TOKENA
// ============================================================

const performRefresh = async () => {
  let response;

  try {
    response = await fetch(`${API_URL}/auth/refresh-token`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    // Anulowanie żądania nie powinno być traktowane
    // jako utrata sesji.

    if (error.name === "AbortError") {
      throw error;
    }

    console.error("Błąd sieci podczas odświeżania sesji:", error);

    throw new ApiError(
      "Nie można połączyć się z serwerem podczas odświeżania sesji.",
      0,
      null,
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // Tylko 401/403 oznacza, że refresh nie może
    // zostać wykorzystany do odnowienia sesji.

    throw new ApiError(
      data.message || "Nie udało się odświeżyć sesji.",
      response.status,
      data,
    );
  }

  if (!data.token) {
    console.error("Refresh endpoint nie zwrócił access tokena.");

    throw new ApiError("Serwer nie zwrócił nowego access tokena.", 502, data);
  }

  // Zapisujemy nowy access token.
  // Refresh token pozostaje wyłącznie w HttpOnly Cookie.

  localStorage.setItem("token", data.token);
  window.dispatchEvent(new Event("auth-token-updated"));
  return data.token;
};

// ============================================================
// 6. ODŚWIEŻANIE ACCESS TOKENA
// ============================================================

const refreshAccessToken = async (expectedToken) => {
  // Jeżeli w tej karcie refresh już trwa,
  // kolejne żądania korzystają z tej samej obietnicy.

  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const executeRefreshWithLock = async () => {
      // Sprawdzamy ponownie token po uzyskaniu blokady.
      // Inna karta mogła już przeprowadzić refresh.

      const latestToken = localStorage.getItem("token");

      if (latestToken !== expectedToken) {
        // Token został zmieniony przez inną operację.
        // Nie wykonujemy kolejnej rotacji.

        return latestToken;
      }

      return performRefresh();
    };

    // Web Locks API zabezpiecza rotację również
    // pomiędzy kartami tej samej aplikacji.

    if (typeof navigator !== "undefined" && navigator.locks?.request) {
      return navigator.locks.request(REFRESH_LOCK_NAME, executeRefreshWithLock);
    }

    // Fallback dla przeglądarek bez Web Locks.
    // W takiej sytuacji nadal działa single-flight
    // w obrębie jednej karty.

    return executeRefreshWithLock();
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
};

// ============================================================
// 7. WYKONANIE ŻĄDANIA HTTP
// ============================================================

async function executeRequest(
  method,
  requestUrl,
  headers,
  body,
  responseType,
  customConfig,
  token,
) {
  const requestHeaders = { ...headers };

  // Authorization dodajemy tylko wtedy, gdy mamy token.

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  } else {
    delete requestHeaders.Authorization;
    delete requestHeaders.authorization;
  }

  const config = {
    ...customConfig,
    method,
    headers: requestHeaders,
    credentials: "include",
  };

  if (body !== undefined) {
    config.body = body;
  }

  const response = await fetch(requestUrl, config);

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));

    throw new ApiError(
      data.message || `Błąd HTTP: ${response.status}`,
      response.status,
      data,
    );
  }

  if (responseType === "blob") {
    return await response.blob();
  }

  if (response.status === 204) {
    return null;
  }

  return await response.json().catch(() => ({}));
}

// ============================================================
// 8. GŁÓWNA FUNKCJA REQUEST
// ============================================================

async function request(
  method,
  path,
  {
    headers = {},
    body,
    responseType = "json",
    skipAuth = false,
    ...customConfig
  } = {},
) {
  const isFormData = body instanceof FormData;

  const requestUrl = getRequestUrl(path);

  const requestHeaders = { ...headers };

  // Content-Type ustawiamy tylko dla zwykłego JSON.
  // FormData samodzielnie ustawia multipart boundary.

  if (body !== undefined && body !== null && !isFormData) {
    requestHeaders["Content-Type"] =
      requestHeaders["Content-Type"] || "application/json";
  }

  const requestBody =
    body === undefined || body === null
      ? undefined
      : isFormData
        ? body
        : JSON.stringify(body);

  const token = localStorage.getItem("token");

  try {
    // ========================================================
    // 1. PIERWOTNE ŻĄDANIE
    // ========================================================

    return await executeRequest(
      method,
      requestUrl,
      requestHeaders,
      requestBody,
      responseType,
      customConfig,
      token,
    );
  } catch (error) {
    // ========================================================
    // 2. OBSŁUGA BŁĘDÓW SIECI
    // ========================================================

    if (!(error instanceof ApiError)) {
      if (error.name === "AbortError") {
        console.warn("Żądanie zostało anulowane:", path);
        throw error;
      }

      console.error("Błąd sieci:", error);

      throw new ApiError(
        "Wystąpił nieoczekiwany błąd sieci lub serwer nie odpowiada.",
        0,
        null,
      );
    }

    // ========================================================
    // 3. SPRAWDZENIE, CZY MOŻNA ODŚWIEŻYĆ TOKEN
    // ========================================================

    if (error.status !== 401 || shouldSkipRefresh(path, skipAuth)) {
      throw error;
    }

    // ========================================================
    // 4. ODŚWIEŻENIE ACCESS TOKENA
    // ========================================================

    let newToken;

    try {
      newToken = await refreshAccessToken(token);
    } catch (refreshError) {
      // Usuwamy token tylko wtedy, gdy backend
      // jednoznacznie odrzucił refresh token.

      if (
        refreshError instanceof ApiError &&
        [401, 403].includes(refreshError.status)
      ) {
        localStorage.removeItem("token");
      }

      // Bardzo ważne:
      // Nie zwracamy tutaj pierwotnego błędu 401.
      //
      // Jeśli refresh zwrócił 500 lub wystąpił błąd sieci,
      // useAutoLogin otrzyma odpowiednio 500 lub 0.
      //
      // Dzięki temu będzie mógł przywrócić użytkownika
      // z cache zamiast usuwać jego dane.

      throw refreshError;
    }

    // Brak nowego tokena oznacza, że inna operacja
    // mogła wyczyścić token, np. wylogowanie.

    if (!newToken) {
      throw error;
    }

    // ========================================================
    // 5. PONOWIENIE PIERWOTNEGO ŻĄDANIA
    // ========================================================

    try {
      return await executeRequest(
        method,
        requestUrl,
        requestHeaders,
        requestBody,
        responseType,
        customConfig,
        newToken,
      );
    } catch (retryError) {
      // Nie wykonujemy kolejnego refresh.
      // Zapobiega to pętli nieskończonych żądań.

      throw retryError;
    }
  }
}

// ============================================================
// 9. PUBLICZNY INTERFEJS API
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
  // Ręczne odświeżenie korzysta z tego samego mechanizmu
  // co automatyczny refresh po 401.

  refreshSession: async () => {
    const currentToken = localStorage.getItem("token");

    try {
      const token = await refreshAccessToken(currentToken);

      if (!token) {
        throw new ApiError("Nie udało się odświeżyć sesji.", 401, null);
      }

      return { token };
    } catch (error) {
      if (error instanceof ApiError && [401, 403].includes(error.status)) {
        localStorage.removeItem("token");
      }

      throw error;
    }
  },
};

export default api;

// // ============================================================
// // 1. KONFIGURACJA API
// // ============================================================

// const rawBaseUrl = import.meta.env.VITE_APP_BASE_URL || "";
// const cleanBaseUrl = rawBaseUrl.replace(/\/+$/, "");

// const API_URL = cleanBaseUrl ? `${cleanBaseUrl}/api` : "/api";

// // ============================================================
// // 2. NIESTANDARDOWY BŁĄD API
// // ============================================================

// class ApiError extends Error {
//   constructor(message, status, data) {
//     super(message);
//     this.name = "ApiError";
//     this.status = status;
//     this.data = data;
//   }
// }

// // ============================================================
// // 3. REFRESH SINGLE-FLIGHT
// // ============================================================

// // Przechowuje aktualnie wykonywane odświeżanie.
// // Wszystkie równoczesne żądania oczekują na tę samą obietnicę.

// let refreshPromise = null;

// // ============================================================
// // 4. POMOCNICZE FUNKCJE
// // ============================================================

// const isFullUrl = (path) => /^https?:\/\//i.test(path);

// const getRequestUrl = (path) => {
//   return isFullUrl(path) ? path : `${API_URL}${path}`;
// };

// const shouldSkipRefresh = (path, skipAuth) => {
//   if (skipAuth) return true;

//   const excludedEndpoints = [
//     "/auth/register",
//     "/auth/login",
//     "/auth/google",
//     "/auth/forgot-password",
//     "/auth/reset-password",
//     "/auth/reset-email",
//     "/auth/refresh-token",
//     "/auth/logout",
//   ];

//   return excludedEndpoints.some((endpoint) =>
//     path.includes(endpoint)
//   );
// };

// // ============================================================
// // 5. ODŚWIEŻANIE ACCESS TOKENA
// // ============================================================

// const refreshAccessToken = async () => {
//   // Jeżeli odświeżanie już trwa, korzystamy z istniejącej obietnicy.
//   if (refreshPromise) {
//     return refreshPromise;
//   }

//   refreshPromise = (async () => {
//     try {
//       const response = await fetch(
//         `${API_URL}/auth/refresh-token`,
//         {
//           method: "POST",
//           credentials: "include",
//           headers: {
//             "Content-Type": "application/json",
//           },
//         }
//       );

//       const data = await response.json().catch(() => ({}));

//       if (!response.ok) {
//         // 401 lub 403 oznacza, że sesja nie może zostać odnowiona.
//         return {
//           token: null,
//           shouldClearToken: [401, 403].includes(response.status),
//         };
//       }

//       if (!data.token) {
//         console.error(
//           "Refresh endpoint nie zwrócił access tokena."
//         );

//         return {
//           token: null,
//           shouldClearToken: false,
//         };
//       }

//       // Zapisujemy nowy access token.
//       localStorage.setItem("token", data.token);

//       return {
//         token: data.token,
//         shouldClearToken: false,
//       };
//     } catch (error) {
//       // Błąd sieci nie oznacza automatycznie utraty sesji.
//       console.error("Błąd podczas odświeżania tokena:", error);

//       return {
//         token: null,
//         shouldClearToken: false,
//       };
//     } finally {
//       refreshPromise = null;
//     }
//   })();

//   return refreshPromise;
// };

// // ============================================================
// // 6. WYKONANIE ŻĄDANIA HTTP
// // ============================================================

// async function executeRequest(
//   method,
//   requestUrl,
//   headers,
//   body,
//   responseType,
//   customConfig,
//   token
// ) {
//   const requestHeaders = { ...headers };

//   // Authorization dodajemy tylko wtedy, gdy mamy access token.
//   if (token) {
//     requestHeaders.Authorization = `Bearer ${token}`;
//   } else {
//     delete requestHeaders.Authorization;
//     delete requestHeaders.authorization;
//   }

//   const config = {
//     ...customConfig,
//     method,
//     headers: requestHeaders,
//     credentials: "include",
//   };

//   if (body !== undefined) {
//     config.body = body;
//   }

//   const response = await fetch(requestUrl, config);

//   if (!response.ok) {
//     const data = await response.json().catch(() => ({}));

//     throw new ApiError(
//       data.message || `Błąd HTTP: ${response.status}`,
//       response.status,
//       data
//     );
//   }

//   if (responseType === "blob") {
//     return await response.blob();
//   }

//   if (response.status === 204) {
//     return null;
//   }

//   return await response.json().catch(() => ({}));
// }

// // ============================================================
// // 7. GŁÓWNA FUNKCJA REQUEST
// // ============================================================

// async function request(
//   method,
//   path,
//   {
//     headers = {},
//     body,
//     responseType = "json",
//     skipAuth = false,
//     ...customConfig
//   } = {}
// ) {
//   const isFormData = body instanceof FormData;

//   const requestUrl = getRequestUrl(path);

//   const requestHeaders = { ...headers };

//   // Content-Type ustawiamy tylko dla zwykłego JSON.
//   // FormData samodzielnie ustawia multipart boundary.
//   if (body !== undefined && body !== null && !isFormData) {
//     requestHeaders["Content-Type"] =
//       requestHeaders["Content-Type"] || "application/json";
//   }

//   const requestBody =
//     body === undefined || body === null
//       ? undefined
//       : isFormData
//         ? body
//         : JSON.stringify(body);

//   const token = localStorage.getItem("token");

//   try {
//     // ========================================================
//     // 1. PIERWOTNE ŻĄDANIE
//     // ========================================================

//     return await executeRequest(
//       method,
//       requestUrl,
//       requestHeaders,
//       requestBody,
//       responseType,
//       customConfig,
//       token
//     );
//   } catch (error) {
//     // ========================================================
//     // 2. OBSŁUGA 401
//     // ========================================================

//     if (!(error instanceof ApiError)) {
//       if (error.name === "AbortError") {
//         console.warn("Żądanie zostało anulowane:", path);
//         throw error;
//       }

//       console.error("Błąd sieci:", error);

//       throw new ApiError(
//         "Wystąpił nieoczekiwany błąd sieci lub serwer nie odpowiada.",
//         0,
//         null
//       );
//     }

//     // Nie odświeżamy tokena dla wykluczonych endpointów.
//     if (
//       error.status !== 401 ||
//       shouldSkipRefresh(path, skipAuth)
//     ) {
//       throw error;
//     }

//     // ========================================================
//     // 3. ODŚWIEŻENIE ACCESS TOKENA
//     // ========================================================

//     const refreshResult = await refreshAccessToken();

//     if (!refreshResult.token) {
//       if (refreshResult.shouldClearToken) {
//         localStorage.removeItem("token");
//       }

//       throw error;
//     }

//     // ========================================================
//     // 4. PONOWIENIE PIERWOTNEGO ŻĄDANIA
//     // ========================================================

//     try {
//       return await executeRequest(
//         method,
//         requestUrl,
//         requestHeaders,
//         requestBody,
//         responseType,
//         customConfig,
//         refreshResult.token
//       );
//     } catch (retryError) {
//       // Nie próbujemy odświeżać ponownie.
//       // Zapobiega to pętli nieskończonych żądań.
//       throw retryError;
//     }
//   }
// }

// // ============================================================
// // 8. PUBLICZNY INTERFEJS API
// // ============================================================

// const api = {
//   get: async (path, options = {}) =>
//     request("GET", path, options),

//   post: async (path, data, options = {}) =>
//     request("POST", path, {
//       ...options,
//       body: data,
//     }),

//   put: async (path, data, options = {}) =>
//     request("PUT", path, {
//       ...options,
//       body: data,
//     }),

//   delete: async (path, options = {}) =>
//     request("DELETE", path, options),
// };

// export default api;
