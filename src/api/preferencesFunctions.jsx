const API_URL = import.meta.env.VITE_APP_BASE_URL + "/api/preferences";

export const fetchPreferences = async () => {
  const token = localStorage.getItem("token");
  try {
    const response = await fetch(API_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Błąd pobierania danych domyślnych");
    }
    return data;
  } catch (error) {
    console.error("Błąd pobierania danych domyślnych", error);
    throw error;
  }
};

export const updateDefaultPersonal = async (personalId) => {
  const token = localStorage.getItem("token");
  try {
    const response = await fetch(`${API_URL}/personal`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ personalId }),
    });
    if (!response.ok) {
      throw new Error("Błąd serwera - zapis danych domyślnych nie powiódł się");
    }

    return await response.json();
  } catch (error) {
    console.error("Błąd zapisu danych domyślnych", error);
    throw error;
  }
};

export const updateDefaultImage = async (imageId) => {
  const token = localStorage.getItem("token");
  try {
    const response = await fetch(`${API_URL}/image`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ imageId }),
    });
    if (!response.ok) {

      throw new Error(
        "Błąd serwera - zapis zjęcia domyślnego nie powiódł się!",
      );
    }

    return response.json();
  } catch (error) {
    console.error("Bład zapisu zdjęcia domyślnego", error);
    throw error;
  }
};
