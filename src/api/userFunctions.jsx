// src/services/userFunctions.jsx

import api from "../api/api";

// 1. AKTUALIZACJA AWATARA (Metoda PATCH)
export const upadateUserAvatarApi = (imageId) => {
  return api.post("/auth/avatar", { imageId }, { method: "PATCH" });
};

// 2. USTAWIENIE AWATARA Z GALERII
export const setAvatarFromGalleryApi = (imageId) => {
  return api.post("/auth/set-avatar", { imageId });
};