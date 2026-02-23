const API_URL = import.meta.env.VITE_APP_BASE_URL + "/api/auth";

export const upadateUserAvatarApi = async (imageId) => {
  const token = localStorage.getItem("token");
  try {
    const response = await fetch(`${API_URL}/avatar`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ imageId }),
    });
    if (!response.ok) throw new Error("Błąd podczas aktualizacji avatara.");
    return await response.json();
  } catch (error) {
    console.error("Bład aktualizacji Avatara", error);
    throw error;
  }
};

export const setAvatarFromGalleryApi = async (imageId) => {
  const token = localStorage.getItem("token");
  try {
    const response = await fetch(`${API_URL}/set-avatar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ imageId }),
    });
    if (!response.ok)
      throw new Error("Błąd podczas ustawiania avatara z galerii.");
    return await response.json();
  } catch (error) {
    console.error("Bład ustawiania Avatara z galerii", error);
    throw error;
  }
};
