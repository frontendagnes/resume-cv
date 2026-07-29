// src/api/personalFunctions.jsx
import api from "../api/api";
import { cachePersonalData, getCachedPersonalData, addToSyncQueue } from "./db";

// 1. ZAPIS NOWYCH DANYCH OSOBOWYCH (Offline-first z kolejką)
export const savePersonalData = async (formData) => {
  const dataToSend = {
    firstName: formData.firstName,
    lastName: formData.lastName,
    email: formData.email,
    phone: formData.phone,
    city: formData.city,
  };

  try {
    const response = await api.post("/personal/save-personal", dataToSend);

    // ONLINE: Aktualizujemy od razu cache w IndexedDB
    await cachePersonalData(response.data || response);

    return response;
  } catch (error) {
    console.warn(
      "Brak sieci. Zapisuję dane personalne do kolejki offline...",
      error,
    );

    // 1. Aktualizujemy podgląd lokalnie w IndexedDB
    await cachePersonalData(dataToSend);

    // 2. Dodajemy zadanie do kolejki synchronizacji
    await addToSyncQueue({
      type: "POST",
      endpoint: "/personal/save-personal",
      payload: dataToSend,
    });

    return { message: "Zapisano lokalnie (tryb offline)", ...dataToSend };
  }
};

// 2. POBRANIE DANYCH OSOBOWYCH (Z fallbackiem do IndexedDB)
export const getPersonalData = async () => {
  try {
    const data = await api.get("/personal/personal-data");
    const resultData = data.data || data;

    // ONLINE: Aktualizujemy lokalną bazę
    await cachePersonalData(resultData);

    return resultData;
  } catch (error) {
    console.warn("Błąd sieci. Odczytuję dane osobowe z IndexedDB...", error);

    // OFFLINE FALLBACK
    const cachedData = await getCachedPersonalData();
    if (cachedData && cachedData.length > 0) {
      return cachedData.length === 1 ? cachedData[0] : cachedData;
    }

    throw error;
  }
};

// 3. EDYCJA DANYCH OSOBOWYCH (Offline-first)
export const updatePersonalData = async (personalId, formData) => {
  try {
    const response = await api.put(
      `/personal/personal-data/${personalId}`,
      formData,
    );

    // ONLINE: Zapisujemy zaktualizowane dane w cache
    await cachePersonalData(formData);

    return response;
  } catch (error) {
    console.warn("Brak sieci. Kolejkuję edycję danych personalnych...", error);

    // 1. Zapis lokalny
    await cachePersonalData(formData);

    // 2. Kolejka synchronizacji (PUT)
    await addToSyncQueue({
      type: "PUT",
      endpoint: `/personal/personal-data/${personalId}`,
      payload: formData,
    });

    return { message: "Edycja zapisana lokalnie", ...formData };
  }
};

// 4. USUNIĘCIE DANYCH OSOBOWYCH
export const deletePersonalData = (personalId) =>
  api.delete(`/personal/delete-personal/${personalId}`);
