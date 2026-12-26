import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL + "/api",
});

export function setToken(token: string | null) {
  if (token) localStorage.setItem("token", token);
  else localStorage.removeItem("token");
  window.dispatchEvent(new Event("auth-change"));
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Token ${token}`;
  return config;
});

// Jeton expiré ou supprimé : retour à l'écran de connexion
api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401) setToken(null);
  return Promise.reject(error);
});

export default api;
