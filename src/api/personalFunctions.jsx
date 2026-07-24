
// src/api/personalFunctions.jsx

import api from "../api/api";

// 1. ZAPIS DANYCH OSOBOWYCH
export const savePersonalData = (formData) => {
  const dataToSend = {
    firstName: formData.firstName,
    lastName: formData.lastName,
    email: formData.email,
    phone: formData.phone,
    city: formData.city,
  };

  return api.post("/personal/save-personal", dataToSend);
};

// 2. POBRANIE DANYCH OSOBOWYCH
export const getPersonalData = async () => {
  const data = await api.get("/personal/personal-data");
  return data.data || data; // Zwraca data.data lub całe dane w zależności od struktury backendu
};

// 3. USUNIĘCIE DANYCH OSOBOWYCH
export const deletePersonalData = (personalId) => api.delete(`/personal/delete-personal/${personalId}`);

// 4. EDYCJA DANYCH OSOBOWYCH
export const updatePersonalData = (personalId, formData) =>
  api.put(`/personal/personal-data/${personalId}`, formData);