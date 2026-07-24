// src/api/imageFunctions.jsx

import api from "../api/api";

// 1. WGRANIE ZDJĘCIA (Automatyczna obsługa FormData przez api.js)
export const handleFileUpload = (file) => {
  const formData = new FormData();
  formData.append("image", file);

  return api.post("/images/upload", formData);
};

// 2. POBRANIE ZDJĘĆ UŻYTKOWNIKA
export const getUserImages = () => api.get("/images/user-images");

// 3. USUNIĘCIE ZDJĘCIA
export const deleteImage = (imageId) => api.delete(`/images/delete/${imageId}`);

// const API_URL = import.meta.env.VITE_APP_BASE_URL;

// export const handleFileUpload = async (file) => {
//   const token = localStorage.getItem("token"); // Pobieramy token
//   const formData = new FormData();
//   formData.append("image", file);

//   const response = await fetch(`${API_URL}/api/images/upload`, {
//     method: "POST",
//     headers: {
//       // 💡 To tutaj serwer dostaje informację, kim jest użytkownik
//       Authorization: `Bearer ${token}`,
//     },
//     body: formData,
//   });

//   const data = await response.json();

//   if (!response.ok)
//     throw new Error(data.message || "Nie udało się wgrać zdjęcia");

//   return data;
// };

// export const getUserImages = async () => {
//   const token = localStorage.getItem("token");
//   const response = await fetch(`${API_URL}/api/images/user-images`, {
//     method: "GET",
//     headers: {
//       Authorization: `Bearer ${token}`,
//     },
//   });
//   const data = await response.json();
//   if (!response.ok)
//     throw new Error(data.message || "Nie udało się pobrać zdjęć");

//   return data;
// };

// export const deleteImage = async (imageId) => {
//   const token = localStorage.getItem("token");
//   const response = await fetch(`${API_URL}/api/images/delete/${imageId}`, {
//     method: "DELETE",
//     headers: {
//       Authorization: `Bearer ${token}`,
//     },
//   });
//   const data = await response.json();
//   if (!response.ok) throw new Error(data.message || "Błąd podczas usuwania");

//   return data;
// };
