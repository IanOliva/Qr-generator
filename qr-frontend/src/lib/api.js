import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

export const getErrorMessage = (error, fallback = "Algo salió mal. Inténtalo de nuevo.") => {
  if (error?.code === "ECONNABORTED") {
    return "La solicitud tardó demasiado. Inténtalo de nuevo.";
  }

  if (!error?.response) {
    return fallback;
  }

  return error.response.data?.message || error.response.data?.error || fallback;
};

export default api;
