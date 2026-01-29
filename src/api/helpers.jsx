export const API_URL = import.meta.env.VITE_APP_BASE_URL + "/api";
export const token = localStorage.getItem("token");

export const getHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});
