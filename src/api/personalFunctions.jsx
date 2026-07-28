
// src/api/personalFunctions.jsx
import api from "../api/api";
import {cachePersonalData, getCachedPersonalData} from "./db";

// 1. ZAPIS DANYCH OSOBOWYCH (Bez zmian)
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

// 2. POBRANIE DANYCH OSOBOWYCH (Zaktualizowane)
export const getPersonalData = async () => {
  try {
    const data = await api.get("/personal/personal-data");
    const resultData = data.data || data;

    // ONLINE: Zapisujemy komplet pobranych danych do IndexedDB
    await cachePersonalData(resultData);

    return resultData;
  } catch (error) {
    console.warn("Błąd sieci. Odczytuję dane osobowe z IndexedDB...", error);

    // OFFLINE FALLBACK:
    const cachedData = await getCachedPersonalData();

    if (cachedData && cachedData.length > 0) {
      // Jeśli dane na serwerze były tablicą -> zwróć tablicę. Jeśli obiektem -> zwróć obiekt.
      return cachedData.length === 1 ? cachedData[0] : cachedData;
    }

    throw error;
  }
};
// export const getPersonalData = async () => {
//   try {
//     const data = await api.get("/personal/personal-data");
//     const resultData = data.data || data;

//     // ONLINE: Aktualizujemy lokalną bazę
//     await cachePersonalData(resultData);

//     return resultData;
//   } catch (error) {
//     console.warn("Błąd sieci. Próba odczytu z IndexedDB...", error);

//     // OFFLINE FALLBACK
//     const cachedData = await getCachedPersonalData();
//     if (cachedData && cachedData.length > 0) {
//       // Zwracamy pierwszy (i zapewne jedyny) rekord danych osobowych
//       return cachedData[0];
//     }

//     // Jeśli nie ma nic w bazie, rzucamy błąd dalej
//     throw error;
//   }
// };

// 3. USUNIĘCIE DANYCH OSOBOWYCH (Bez zmian)
export const deletePersonalData = (personalId) => api.delete(`/personal/delete-personal/${personalId}`);

// 4. EDYCJA DANYCH OSOBOWYCH (Bez zmian)
export const updatePersonalData = (personalId, formData) => api.put(`/personal/personal-data/${personalId}`, formData);

// // 1. ZAPIS DANYCH OSOBOWYCH
// export const savePersonalData = (formData) => {
//   const dataToSend = {
//     firstName: formData.firstName,
//     lastName: formData.lastName,
//     email: formData.email,
//     phone: formData.phone,
//     city: formData.city,
//   };

//   return api.post("/personal/save-personal", dataToSend);
// };

// // 2. POBRANIE DANYCH OSOBOWYCH
// export const getPersonalData = async () => {
//   const data = await api.get("/personal/personal-data");
//   return data.data || data; // Zwraca data.data lub całe dane w zależności od struktury backendu
// };

// // 3. USUNIĘCIE DANYCH OSOBOWYCH
// export const deletePersonalData = (personalId) => api.delete(`/personal/delete-personal/${personalId}`);

// // 4. EDYCJA DANYCH OSOBOWYCH
// export const updatePersonalData = (personalId, formData) =>
//   api.put(`/personal/personal-data/${personalId}`, formData);