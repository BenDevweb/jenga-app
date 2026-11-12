
import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_BASE_URL) {
  console.warn("EXPO_PUBLIC_API_URL n'est pas configurée.");
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    Accept: "application/json",
  },
});

// Routes qui ne doivent pas recevoir l'ancien access token.
const PUBLIC_ROUTES = [
  "/auth/login/",
];

api.interceptors.request.use(
  async (config) => {
    config.headers = config.headers || {};

    const requestUrl = config.url || "";

    const isPublicRoute = PUBLIC_ROUTES.some((route) =>
      requestUrl.includes(route)
    );

    // Ne jamais envoyer un ancien JWT pendant la connexion.
    if (isPublicRoute) {
      delete config.headers.Authorization;
    } else {
      const accessToken = await SecureStore.getItemAsync("access_token");

      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
    }

    // Gestion des fichiers et des données JSON.
    if (
      typeof FormData !== "undefined" &&
      config.data instanceof FormData
    ) {
      delete config.headers["Content-Type"];
    } else if (
      config.data &&
      typeof config.data === "object"
    ) {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Centralisation des erreurs HTTP.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error(
        "Erreur API :",
        error.response.status,
        error.response.data
      );
    } else {
      console.error("Erreur réseau :", error.message);
    }

    return Promise.reject(error);
  }
);

export default api;