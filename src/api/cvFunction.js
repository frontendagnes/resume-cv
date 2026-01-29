import { getHeaders, API_URL } from "./helpers";

// // 1. Pobierz ustawienia użytkownika (do autouzupełniania formularza)
// export const fetchUserSettings = async () => {
//   const res = await fetch(`${API_URL}/settings`, { headers: getHeaders() });
//   return await res.json();
// };

// // 2. Pobierz listę wszystkich CV (Dashboard)
// export const fetchMyCvs = async () => {
//   const res = await fetch(`${API_URL}/`, { headers: getHeaders() });
//   return await res.json();
// };

// // 3. Pobierz jedno CV do edycji
// export const fetchFullCv = async (id) => {
//   const res = await fetch(`${API_URL}/${id}`, { headers: getHeaders() });
//   return await res.json();
// };
// POBIERZ CV
export const getCVS = async () => {
  try {
    const response = await fetch(`${API_URL}/cv-list`, {
      method: "GET",
      headers: getHeaders(),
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
// ZAPISZ CV
export const saveCV = async (cvData) => {
  try {
    const response = await fetch(`${API_URL}/save-cv`, {
      method: "POST",
      headers: getHeaders(), // Zakładam, że zwraca też "Content-Type": "application/json"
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
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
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
