import { cacheCVList, getCachedCVList } from "./db";

const API_URL = "/api";

// POBIERZ CV (Zaktualizowane)
export const getCVS = async () => {
  const token = localStorage.getItem("token");
  try {
    const response = await fetch(`${API_URL}/cv-list`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Błąd odczytu danych");
    }

    // ONLINE: Aktualizujemy lokalną bazę listą CV
    await cacheCVList(data);

    return data;
  } catch (error) {
    console.warn("Błąd pobierania listy CV z serwera. Sprawdzam IndexedDB...", error);

    // OFFLINE FALLBACK
    const cachedCVs = await getCachedCVList();

    // Jeśli mamy cokolwiek w IndexedDB, zwracamy to!
    if (cachedCVs && cachedCVs.length > 0) {
       return cachedCVs;
    }

    throw error;
  }
};
// // POBIERZ CV
// export const getCVS = async () => {
//   const token = localStorage.getItem("token");
//   try {
//     const response = await fetch(`${API_URL}/cv-list`, {
//       method: "GET",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${token}`,
//       },
//     });

//     const data = await response.json();

//     if (!response.ok) {
//       throw new Error(data.message || "Błąd odczytu danych");
//     }

//     return data;
//   } catch (error) {
//     throw error;
//   }
// };
// ZAPISZ CV
export const saveCV = async (cvData) => {
  const token = localStorage.getItem("token");
  try {
    const response = await fetch(`${API_URL}/save-cv`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(cvData),
    });

    // 1. Sprawdzamy czy odpowiedź jest poprawna (status 200-299)
    if (!response.ok) {
      // Próbujemy wyciągnąć komunikat błędu z JSONa z backendu
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Błąd serwera: ${response.message}`);
    }

    // 2. Zwracamy dane (np. { message, cvId }), aby użyć ich w komponencie
    return await response.json();
  } catch (error) {
    // Logujemy błąd dla programisty
    console.error("Błąd podczas zapisywania CV:", error.message);
    // Przekazujemy błąd dalej, aby komponent mógł wyświetlić np. Alert/Toast
    throw error;
  }
};

// USUŃ CV
export const deleteCv = async (id) => {
  const token = localStorage.getItem("token");
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error(errorData.message || `Błąd serwera: ${response.message}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Błąd podczas zapisywania CV:", error.message);
    throw error;
  }
};

export const getFullCV = async (id) => {
  const token = localStorage.getItem("token");
  try {
    const response = await fetch(`${API_URL}/cv-full/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Błąd odczytu danych");
    }

    return data;
  } catch (error) {
    throw error;
  }
};

export const copyCV = async (id) => {
  const token = localStorage.getItem("token");
  try {
    const response = await fetch(`${API_URL}/duplicate/${id}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Błąd serwera: ${response.message}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Błąd podczas kopiowania CV:", error);
    throw error;
  }
};
