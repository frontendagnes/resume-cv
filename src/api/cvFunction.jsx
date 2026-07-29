import api from "../api/api";
import {
  cacheCVList,
  getCachedCVList,
  addToSyncQueue,
  saveCVToDb,
  getCVFromDb,
} from "./db";

// Pomocnicza funkcja do zabezpieczania struktury CV przed błędem undefined.length
const sanitizeCVData = (cv) => {
  if (!cv || typeof cv !== "object") return null;
  return {
    ...cv,
    experience: Array.isArray(cv.experience) ? cv.experience : [],
    education: Array.isArray(cv.education) ? cv.education : [],
    skills: Array.isArray(cv.skills) ? cv.skills : [],
    languages: Array.isArray(cv.languages) ? cv.languages : [],
    courses: Array.isArray(cv.courses) ? cv.courses : [],
    links: Array.isArray(cv.links) ? cv.links : [],
  };
};

export const getCVS = async () => {
  try {
    const data = await api.get("/cv-list");

    if (Array.isArray(data)) {
      // Zapisujemy skróconą listę
      cacheCVList(data).catch((err) =>
        console.warn("⚠️ Błąd zapisu listy CV:", err),
      );

      // Pobieramy pełne CV dla każdego elementu z listy i zapisujemy w cv_list
      data.forEach((summary) => {
        const cvId = summary.id || summary._id;
        if (cvId) {
          api
            .get(`/cv-full/${cvId}`)
            .then((fullCv) => {
              const cvData = fullCv.data || fullCv;
              if (cvData) {
                saveCVToDb(cvData).catch((err) =>
                  console.warn(
                    `⚠️ Błąd zapisu CV (ID: ${cvId}) w IndexedDB:`,
                    err,
                  ),
                );
              }
            })
            .catch(() => {});
        }
      });

      return data;
    }

    return [];
  } catch (error) {
    console.warn(
      "🔴 Brak połączenia z serwerem. Pobieram z IndexedDB...",
      error,
    );
    try {
      const cached = await getCachedCVList();
      return Array.isArray(cached) ? cached : [];
    } catch (dbError) {
      console.error("❌ Błąd odczytu z IndexedDB:", dbError);
      return [];
    }
  }
};
export const saveCV = async (cvData) => {
  try {
    return await api.post("/save-cv", cvData);
  } catch (error) {
    console.warn(
      "Brak sieci. Zapisuję/edytuję CV lokalnie w IndexedDB...",
      error,
    );

    const currentList = (await getCachedCVList()) || [];
    const isEditing = Boolean(cvData.id || cvData._id);
    const targetId = cvData.id || cvData._id || `temp_${Date.now()}`;
    const updatedCv = sanitizeCVData({
      ...cvData,
      id: targetId,
      isOffline: true,
    });

    let updatedList;
    if (isEditing) {
      updatedList = currentList.map((item) =>
        String(item.id) === String(targetId) ||
        String(item._id) === String(targetId)
          ? updatedCv
          : item,
      );
    } else {
      updatedList = [...currentList, updatedCv];
    }

    await cacheCVList(updatedList);
    await addToSyncQueue({
      type: "POST",
      endpoint: "/save-cv",
      payload: cvData,
    });

    return {
      message: "Zapisano lokalnie (tryb offline)",
      id: targetId,
      data: updatedCv,
    };
  }
};

export const deleteCv = (id) => api.delete(`/${id}`);

// src/api/cvFunction.jsx
export const getFullCV = async (id) => {
  try {
    const fullCv = await api.get(`/cv/${id}`);
    const cvData = fullCv.data || fullCv;
    if (cvData) {
      saveCVToDb(cvData).catch(() => {});
    }
    return cvData;
  } catch (error) {
    console.warn(`🔴 Offline: Pobieram pełne CV (ID: ${id}) z IndexedDB...`);
    try {
      const cachedCv = await getCVFromDb(Number(id)) || await getCVFromDb(String(id));
      if (cachedCv) {
        return cachedCv;
      }
    } catch (dbErr) {
      console.error("Błąd odczytu z DB:", dbErr);
    }

    // Zamiast rzucać 'throw error' (co niszczy widok Reacta), zwracamy obiekt fallback
    console.error("❌ Brak danych CV w IndexedDB!");
    return null;
  }
};

export const copyCV = (id) => api.post(`/duplicate/${id}`);
