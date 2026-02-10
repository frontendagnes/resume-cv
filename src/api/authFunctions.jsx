// authFunctions.js
import { ALERT_LOGOUT, DELETE_USER } from "../state/actionTypes";

const API_URL = import.meta.env.VITE_APP_BASE_URL;

export const loginUser = async (formData) => {
  const dataToSend = {
    email: formData.email,
    password: formData.password,
  };

  try {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dataToSend),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Błąd serwera. Spróbuj ponownie.");
    }

    const { email, username, token, message, userId } = data;

    if (email && username && token && userId) {
      localStorage.setItem("token", token);
      return data;
    } else {
      throw new Error(
        message || "Nieoczekiwana odpowiedź serwera: brak danych użytkownika.",
      );
    }
  } catch (error) {
    console.error("❌ Błąd logowania:", error);
    throw error;
  }
};
export const registerUser = async (formData) => {
  const dataToSend = {
    username: formData.username,
    email: formData.email,
    password: formData.password,
    confirmPassword: formData.confirmPassword,
  };
  try {
    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dataToSend),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Wystąpił nieznany błąd.");
    }
    return data;
  } catch (error) {
    throw new Error("Błąd rejestracji:", error);
  }
};

export const logoutUser = (dispatch, user) => {
  localStorage.removeItem("token");
  dispatch({ type: DELETE_USER });
  dispatch({ type: ALERT_LOGOUT, item: user?.username });
  window.location.href = "/";
};

// Funkcja pobierająca dane użytkownika (email i username) na podstawie tokenu
export const fetchUserData = async (token) => {
  try {
    // Użyj dedykowanego endpointu do weryfikacji tokenu i zwrócenia danych
    const response = await fetch(`${API_URL}/api/auth/me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        // KLUCZOWE: WYSŁANIE TOKENU W NAGŁÓWKU AUTORYZACJI
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    if (!response.ok) {
      // 💡 KLUCZOWE: Rzucamy błąd, który zawiera status HTTP!
      // To pozwala na identyfikację błędu w bloku catch App.jsx.
      const error = new Error(data.message || "Błąd weryfikacji tokenu.");
      error.status = response.status; // Dodajemy status do obiektu błędu
      throw error;
    }
    return data;
  } catch (error) {
    console.error("Błąd sieci lub parsowania w fetchUserData:", error);
    throw error;
  }
};
/**
 * Wymienia kod autoryzacyjny Google na token JWT i dane użytkownika z backendu.
 * @param {string} code - Kod autoryzacyjny otrzymany z frontendu Google.
 * @returns {Promise<Object>} Dane użytkownika i token JWT.
 */
export const googleLogin = async (code) => {
  try {
    const response = await fetch(`${API_URL}/api/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Błąd logowania przez Google.");
    }

    return data;
  } catch (error) {
    throw error;
  }
};

export const sendResetPasswordEmail = async (email) => {
  try {
    const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!response.ok) {
      // Rzuć błąd z wiadomością serwera (np. 500)
      throw new Error(data.message || "Błąd serwera. Spróbuj ponownie.");
    }
    // Zwróć dane (które zawierają bezpieczny komunikat sukcesu)
    return data;
  } catch (error) {
    console.error("Błąd wysyłania e-maila resetującego hasło:", error);
    // Rzuć błąd sieci/parsowania
    throw new Error(error.message || "Błąd sieci. Sprawdź połączenie.");
  }
};
// Funkcja resetująca hasło użytkownika za pomocą tokenu
export const resetPassword = async (token, newPassword) => {
  try {
    const response = await fetch(`${API_URL}/api/auth/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token, newPassword }),
    });
    let data = {};
    // 💡 KLUCZOWA POPRAWKA: Parsuj tylko, jeśli jest treść (status != 204)
    if (response.status !== 204) {
      try {
        data = await response.json();
      } catch (e) {
        // Obsługa błędu, jeśli serwer zwrócił inny status niż 204 i niepoprawny JSON
        console.error("Błąd parsowania JSON:", e);
        throw new Error("Otrzymano niepoprawną odpowiedź z serwera.");
      }
    }
    if (!response.ok) {
      throw new Error(data.message || "Błąd serwera. Spróbuj ponownie.");
    }
    return data;
  } catch (error) {
    console.error("Błąd resetowania hasła:", error);
    throw new Error(error.message || "Błąd serwera. Spróbuj ponownie.");
  }
};
// Funkcja zmieniająca email użytkownika za pomocą tokenu
export const resetEmail = async (token, email, password) => {
  try {
    const response = await fetch(`${API_URL}/api/auth/reset-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token, email, password }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Błąd serwera. Spróbuj ponownie.");
    }
    if (data.token) {
      localStorage.setItem("token", data.token);
    }
    return data;
  } catch (error) {
    console.error("Błąd zmiany emaila:", error);
    throw new Error(error.message || "Błąd serwera. Spróbuj ponownie.");
  }
};
// Funkcja zmieniająca hasło zalogowanego użytkownika
export const changePassword = async (currentPassword, newPassword) => {
  try {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Brak tokenu. Autoryzacja nie powiodłą się.");

    const response = await fetch(`${API_URL}/api/auth/change-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Błąd serwera. Spróbuj ponownie.");
    }

    if (data.token) {
      localStorage.setItem("token", data.token);
    }
    return data;
  } catch (error) {
    console.error("Błąd zmiany hasła:", error);
    throw new Error(error.message || "Błąd serwera. Spróbuj ponownie.");
  }
};

export const refreshSession = async () => {
  const token = localStorage.getItem("token");

  if (!token) throw new Error("Brak tokenu do odświeżenia.");

  const response = await fetch(`${API_URL}/api/auth/refresh-token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Błąd serwera. Sesja wygasła.");
  }

  if (data.token) {
    localStorage.setItem("token", data.token); // Kluczowe: nowy token do pamięci
    console.log("Token został pomyślnie odświeżony w localStorage.");
  } else {
    throw new Error("Serwer nie zwrócił nowego tokenu.");
  }

  return data;
};

export const removeAccount = async (password) => {
  const token = localStorage.getItem("token");

  if (!token) throw new Error("Brak tokenu do odświeżenia.");

  try {
    const response = await fetch(`${API_URL}/api/auth/delete-account`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ password }),
    });

    const data = await response.json();
    if (!response.ok)
      throw new Error(
        data.message || "Błąd podczas usuwania konta",
      );

    return data;
  } catch (error) {
    throw error;
  }
};
