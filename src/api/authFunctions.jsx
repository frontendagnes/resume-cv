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

export const loginUser = async (
  formData,
  setFormData,
  dispatch,
  setMessage,
  navigate
) => {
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
      setFormData({ email: "", password: "" });

      dispatch({
        type: SET_USER,
        email: email,
        username: username,
        userId: userId,
        // Jeśli rola jest w odpowiedzi, dodaj ją
        // role: data.role,
      });
      dispatch({
        type: ALERT_SUCCESS,
        item: `Logowanie udane! Witaj ${username}`,
      });
      navigate("/resume");
    } else {
      // Nieoczekiwany sukces, ale bez wymaganych danych (prawdopodobnie nigdy się nie zdarzy)
      throw new Error(
        message || "Nieoczekiwana odpowiedź serwera: brak danych użytkownika."
      );
    }
  } catch (error) {
    // 3. OBSŁUGA BŁĘDÓW (zarówno rzuconych powyżej, jak i błędów sieci/fetch)
    console.error("Błąd logowania:", error);
    // Ustawiamy komunikat dla użytkownika na podstawie błędu
    setMessage(error.message);
  }
};

export const registerUser = async (formData, dispatch, setMessage) => {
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

    dispatch({
      type: ALERT_SUCCESS,
      item:
        data.message ||
        "Rejestracja przebiegła pomyślnie! Teraz możesz się zalogować",
    });
    dispatch({ type: UNSET_IS_REGISTER });
  } catch (error) {
    console.log("Błąd rejestracji:", error);
    setMessage(`Błąd rejestracji: ${error.message}`);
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
    const { email, username, userId } = data;
    if (response.ok) {
      // Jeśli serwer zweryfikował token i zwrócił dane
      dispatch({
        type: SET_USER,
        email: email,
        username: username,
        userId: userId,
      });
      console.log("Użytkownik zalogowany automatycznie na podstawie tokenu.");
    } else {
      // Token nieważny (np. wygasł, status 401)
      localStorage.removeItem("token"); // Usuń nieważny token
      dispatch({
        type: ALERT_ERROR,
        item: `Sesja wygasła. Proszę zalogować się ponownie.`,
      });
      navigate("/");
    }
  } catch (error) {
    console.error("Błąd autologowania:", error);
    localStorage.removeItem("token");
  } finally {
    // ZAWSZE wyłącz loader po zakończeniu operacji sieciowej
    dispatch({ type: UNSET_GLOBAL_LOADING });
  }
};

export const googleLogin = async (token, dispatch, navigate, setMessage) => {
  // Ta funkcja wywołuje Twój backend
  setMessage("");
  const code = token.code;
  try {
    const response = await fetch(`${API_URL}/api/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code }),
    });

    const data = await response.json();
    const { username, email, userId } = data;
    if (!response.ok) {
      throw new Error(data.message || "Błąd logowania przez Google.");
    }

    localStorage.setItem("token", data.token);
    dispatch({
      type: SET_USER,
      email: email,
      username: username,
      userId: userId,
    });
    dispatch({
      type: ALERT_SUCCESS,
      item: `Logowanie udane! Witaj ${username}`,
    });
    navigate("/resume");
  } catch (error) {
    setMessage(error.message);
  }
};
