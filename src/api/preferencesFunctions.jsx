// src/services/preferencesFunction.jsx

import api from "../api/api";

// 1. POBRANIE PREFERENCJI
export const fetchPreferences = () => api.get("/preferences");

// 2. USTAWIENIE DOMYŚLNYCH DANYCH OSOBOWYCH
export const updateDefaultPersonal = (personalId) =>
  api.post("/preferences/personal", { personalId });

// 3. USTAWIENIE DOMYŚLNEGO ZDJĘCIA
export const updateDefaultImage = (imageId) =>
  api.post("/preferences/image", { imageId });

