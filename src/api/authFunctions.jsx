// // src/api/authFunctions.jsx

import api from "./api";
import { ALERT_LOGOUT, DELETE_USER } from "../state/actionTypes";

// ============================================================
// 1. POMOCNICZA FUNKCJA ZAPISU ACCESS TOKENA
// ============================================================

const saveAccessToken = (data) => {
  if (data?.token) {
    localStorage.setItem("token", data.token);

    // Informujemy komponenty korzystające z tokena,
    // że access token został zmieniony.
    window.dispatchEvent(new Event("auth-token-updated"));
  }

  return data;
};

// ============================================================
// 2. LOGOWANIE
// ============================================================

export const loginUser = async (formData) => {
  const data = await api.post("/auth/login", {
    email: formData.email,
    password: formData.password,
  });

  if (data.email && data.username && data.token && data.userId) {
    return saveAccessToken(data);
  }

  throw new Error("Nieoczekiwana odpowiedź serwera: brak danych użytkownika.");
};

// ============================================================
// 3. REJESTRACJA
// ============================================================

export const registerUser = (formData) =>
  api.post("/auth/register", {
    username: formData.username,
    email: formData.email,
    password: formData.password,
    confirmPassword: formData.confirmPassword,
  });

// ============================================================
// 4. WYLOGOWANIE
// ============================================================

export const logoutUser = async (dispatch, user, onNavigate) => {
  try {
    await api.post("/auth/logout");
  } catch (error) {
    console.warn("Nie udało się unieważnić sesji na serwerze:", error);
  } finally {
    localStorage.removeItem("token");

    // Informujemy komponenty o usunięciu tokena.
    window.dispatchEvent(new Event("auth-token-updated"));

    dispatch({ type: DELETE_USER });

    dispatch({
      type: ALERT_LOGOUT,
      item: user?.username,
    });
    
    onNavigate("/app", { replace: true });
  }
};

// ============================================================
// 5. POBIERANIE DANYCH PROFILU
// ============================================================

export const fetchUserData = () => api.get("/auth/me");

// ============================================================
// 6. LOGOWANIE GOOGLE
// ============================================================

export const googleLogin = async (code) => {
  const data = await api.post("/auth/google", { code });

  if (!data?.token) {
    throw new Error("Nieoczekiwana odpowiedź serwera: brak access tokena.");
  }

  return saveAccessToken(data);
};

// ============================================================
// 7. WYSŁANIE EMAILA DO RESETU HASŁA
// ============================================================

export const sendResetPasswordEmail = (email) =>
  api.post("/auth/forgot-password", { email });

// ============================================================
// 8. RESET HASŁA Z TOKENEM
// ============================================================

export const resetPassword = (token, newPassword) =>
  api.post("/auth/reset-password", {
    token,
    newPassword,
  });

// ============================================================
// 9. ZMIANA ADRESU EMAIL
// ============================================================

export const resetEmail = async (token, email, password) => {
  const data = await api.post("/auth/reset-email", {
    token,
    email,
    password,
  });

  return saveAccessToken(data);
};

// ============================================================
// 10. ZMIANA HASŁA
// ============================================================

export const changePassword = async (currentPassword, newPassword) => {
  const data = await api.post("/auth/change-password", {
    currentPassword,
    newPassword,
  });

  return saveAccessToken(data);
};

// ============================================================
// 11. ODŚWIEŻENIE SESJI
// ============================================================

export const refreshSession = async () => {
  const data = await api.refreshSession();

  // api.js zapisuje token centralnie.
  // Tutaj informujemy SessionTimer o jego zmianie.
  if (data?.token) {
    window.dispatchEvent(new Event("auth-token-updated"));
  }

  return data;
};

// ============================================================
// 12. USUNIĘCIE KONTA
// ============================================================

export const removeAccount = (password) =>
  api.delete("/auth/delete-account", {
    body: { password },
  });

// import api from "./api";

// import { ALERT_LOGOUT, DELETE_USER } from "../state/actionTypes";

// // ============================================================
// // 1. POMOCNICZA FUNKCJA ZAPISU ACCESS TOKENA
// // ============================================================

// const saveAccessToken = (data) => {
//   if (data?.token) {
//     localStorage.setItem("token", data.token);
//   }

//   return data;
// };

// // ============================================================
// // 2. LOGOWANIE
// // ============================================================

// export const loginUser = async (formData) => {
//   const data = await api.post("/auth/login", {
//     email: formData.email,
//     password: formData.password,
//   });

//   if (data.email && data.username && data.token && data.userId) {
//     return saveAccessToken(data);
//   }

//   throw new Error("Nieoczekiwana odpowiedź serwera: brak danych użytkownika.");
// };

// // ============================================================
// // 3. REJESTRACJA
// // ============================================================

// export const registerUser = (formData) =>
//   api.post("/auth/register", {
//     username: formData.username,
//     email: formData.email,
//     password: formData.password,
//     confirmPassword: formData.confirmPassword,
//   });

// // ============================================================
// // 4. WYLOGOWANIE
// // ============================================================

// export const logoutUser = async (dispatch, user) => {
//   try {
//     await api.post("/auth/logout");
//   } catch (error) {
//     console.warn("Nie udało się unieważnić sesji na serwerze:", error);
//   } finally {
//     localStorage.removeItem("token");

//     dispatch({ type: DELETE_USER });

//     dispatch({
//       type: ALERT_LOGOUT,
//       item: user?.username,
//     });

//     window.location.href = "/";
//   }
// };

// // ============================================================
// // 5. POBIERANIE DANYCH PROFILU
// // ============================================================

// export const fetchUserData = () => api.get("/auth/me");

// // ============================================================
// // 6. LOGOWANIE GOOGLE
// // ============================================================

// export const googleLogin = async (code) => {
//   const data = await api.post("/auth/google", { code });

//   if (!data?.token) {
//     throw new Error("Nieoczekiwana odpowiedź serwera: brak access tokena.");
//   }

//   return saveAccessToken(data);
// };

// // ============================================================
// // 7. WYSŁANIE EMAILA DO RESETU HASŁA
// // ============================================================

// export const sendResetPasswordEmail = (email) =>
//   api.post("/auth/forgot-password", { email });

// // ============================================================
// // 8. RESET HASŁA Z TOKENEM
// // ============================================================

// export const resetPassword = (token, newPassword) =>
//   api.post("/auth/reset-password", {
//     token,
//     newPassword,
//   });

// // ============================================================
// // 9. ZMIANA ADRESU EMAIL
// // ============================================================

// export const resetEmail = async (token, email, password) => {
//   const data = await api.post("/auth/reset-email", {
//     token,
//     email,
//     password,
//   });

//   return saveAccessToken(data);
// };

// // ============================================================
// // 10. ZMIANA HASŁA
// // ============================================================

// export const changePassword = async (currentPassword, newPassword) => {
//   const data = await api.post("/auth/change-password", {
//     currentPassword,
//     newPassword,
//   });

//   return saveAccessToken(data);
// };

// // ============================================================
// // 11. ODŚWIEŻENIE SESJI
// // ============================================================

// // Nie wykonujemy tutaj osobnego fetch ani api.post.
// // Korzystamy z centralnego mechanizmu w api.js.

// export const refreshSession = () => api.refreshSession();

// // ============================================================
// // 12. USUNIĘCIE KONTA
// // ============================================================

// export const removeAccount = (password) =>
//   api.delete("/auth/delete-account", {
//     body: { password },
//   });
