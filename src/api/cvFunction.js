const API_URL = import.meta.env.VITE_APP_BASE_URL + "/api";
const token = localStorage.getItem("token");

const getHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});

// 1. Pobierz ustawienia użytkownika (do autouzupełniania formularza)
export const fetchUserSettings = async () => {
  const res = await fetch(`${API_URL}/settings`, { headers: getHeaders() });
  return await res.json();
};

// 2. Pobierz listę wszystkich CV (Dashboard)
export const fetchMyCvs = async () => {
  const res = await fetch(`${API_URL}/`, { headers: getHeaders() });
  return await res.json();
};

// 3. Pobierz jedno CV do edycji
export const fetchFullCv = async (id) => {
  const res = await fetch(`${API_URL}/${id}`, { headers: getHeaders() });
  return await res.json();
};

// 4. ZAPISZ CV (Tworzy nowe lub aktualizuje istniejące)
export const saveCv = async (cvData) => {
  const res = await fetch(`${API_URL}/save`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(cvData),
  });
  return await res.json();
};

// 5. USUŃ CV
export const deleteCv = async (id) => {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  return await res.json();
};

export const savePersonalData = async (formData) => {
  const dataToSend = {
    firstName: formData.firstName,
    lastName: formData.lastName,
    email: formData.email,
    phone: formData.phone,
    city: formData.city,
  };

  try {
    const response = await fetch(`${API_URL}/save-personal`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(dataToSend),
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 409) {
        throw new Error(result.message);
      }
      throw new Error("Błąd zapisu danych personalnych");
    }
    return data;
  } catch (error) {
    console.error("Błąd dodawania uzytkownika:", error);
    throw error;
  }
};

export const getPersonalData = async () => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/personal-data`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Błąd odczytu danych");
  }

  return data.data;
};

export const deletePersonalData = async (personalId) => {
  const response = await fetch(`${API_URL}/delete-personal/${personalId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json();

  if (!response.ok)
    throw new Error(
      data.message || "Błąd podczas usuwania danych personalnych"
    );

  return data;
};

export const updatePersonalData = async (personalId, formData) => {
  const response = await fetch(`${API_URL}/personal-data/${personalId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(formData),
  });

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message);
    error.status = response.status;
    throw error;
  }

  return data;
};
