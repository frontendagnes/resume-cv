const API_URL = import.meta.env.VITE_APP_BASE_URL + "/api/personal";
export const token = localStorage.getItem("token");

export const savePersonalData = async (formData) => {
  const token = localStorage.getItem("token");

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
        throw new Error(response.message);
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
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/delete-personal/${personalId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json();

  if (!response.ok)
    throw new Error(
      data.message || "Błąd podczas usuwania danych personalnych",
    );

  return data;
};

export const updatePersonalData = async (personalId, formData) => {
  const token = localStorage.getItem("token");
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
