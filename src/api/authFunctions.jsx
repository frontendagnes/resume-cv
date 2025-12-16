// authFunctions.js
import {
  ALERT_SUCCESS,
  SET_USER,
  UNSET_IS_REGISTER,
  ALERT_LOGOUT,
  DELETE_USER,
  UNSET_GLOBAL_LOADING,
  ALERT_ERROR,
} from "../state/actionTypes";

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
    // 1. OBSŁUGA BŁĘDÓW ODPOWIEDZI SERWERA
    if (!response.ok) {
      throw new Error(data.message || "Błąd serwera. Spróbuj ponownie.");
    }

    // 2. LOGIKA SUKCESU
    const { email, username, token, message, userId } = data;

    if (email && username && token && userId) {
      localStorage.setItem("token", token);
      return data;
    } else {
      // Nieoczekiwany sukces, ale bez wymaganych danych (prawdopodobnie nigdy się nie zdarzy)
      throw new Error(
        message || "Nieoczekiwana odpowiedź serwera: brak danych użytkownika."
      );
    }
  } catch (error) {
    console.error("Błąd logowania:", error);
    throw new Error("Błąd Logowania", error.message);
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

export const logoutUser = (dispatch, navigate, user) => {
  dispatch({ type: ALERT_LOGOUT, item: user.username });
  dispatch({ type: DELETE_USER });
  localStorage.removeItem("token");
  navigate("/");
};

// Funkcja pobierająca dane użytkownika (email i username) na podstawie tokenu
export const fetchUserData = async (token, dispatch, navigate) => {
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

// authFunctions.js
export const refreshSession = async () => {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Brak tokenu do odświeżenia.");

    const response = await fetch(`${API_URL}/api/auth/refresh-token`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
        },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Błąd serwera. Sesja wygasła.");
    }

    // Zapisz nowy token, jeśli operacja się powiodła
    localStorage.setItem("token", data.token);
    // Możesz też zaktualizować stan użytkownika, jeśli token zawiera nowe dane
    // dispatch({ type: SET_USER, user: data.user });

    return data;
};