// src/api/authFunctions.jsx

import api from "./api";
import { ALERT_LOGOUT, DELETE_USER } from "../state/actionTypes";

// 1. LOGOWANIE
export const loginUser = async (formData) => {
  const data = await api.post("/auth/login", {
    email: formData.email,
    password: formData.password,
  });

  if (data.email && data.username && data.token && data.userId) {
    localStorage.setItem("token", data.token);
    return data;
  }

  throw new Error("Nieoczekiwana odpowiedź serwera: brak danych użytkownika.");
};

// 2. REJESTRACJA
export const registerUser = (formData) =>
  api.post("/auth/register", {
    username: formData.username,
    email: formData.email,
    password: formData.password,
    confirmPassword: formData.confirmPassword,
  });

// 3. WYLOGOWANIE
export const logoutUser = (dispatch, user) => {
  localStorage.removeItem("token");
  dispatch({ type: DELETE_USER });
  dispatch({ type: ALERT_LOGOUT, item: user?.username });
  window.location.href = "/";
};

// 4. POBIERANIE DANYCH PROFILU
export const fetchUserData = () => api.get("/auth/me");

// 5. LOGOWANIE GOOGLE
export const googleLogin = (code) => api.post("/auth/google", { code });

// 6. WYSŁANIE EMAILA DO RESETU HASŁA
export const sendResetPasswordEmail = (email) =>
  api.post("/auth/forgot-password", { email });

// 7. RESET HASŁA Z TOKENEM
export const resetPassword = (token, newPassword) =>
  api.post("/auth/reset-password", { token, newPassword });

// 8. ZMIANA ADRESU EMAIL
export const resetEmail = async (token, email, password) => {
  const data = await api.post("/auth/reset-email", { token, email, password });
  if (data.token) localStorage.setItem("token", data.token);
  return data;
};

// 9. ZMIANA HASŁA ZALOGOWANEGO UŻYTKOWNIKA
export const changePassword = async (currentPassword, newPassword) => {
  const data = await api.post("/auth/change-password", {
    currentPassword,
    newPassword,
  });
  if (data.token) localStorage.setItem("token", data.token);
  return data;
};

// 10. ODŚWIEŻENIE SESJI
export const refreshSession = async () => {
  const data = await api.post("/auth/refresh-token");
  if (data.token) {
    localStorage.setItem("token", data.token);
  } else {
    throw new Error("Serwer nie zwrócił nowego tokenu.");
  }
  return data;
};

// 11. USUNIĘCIE KONTA
export const removeAccount = (password) =>
  api.delete("/auth/delete-account", { body: { password } });