
import axios from "axios";
import * as SecureStore from "expo-secure-store";

import websocketService from "./websocketService";

// ============================================================
// CONFIGURATION
// ============================================================

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

const REFRESH_PATH = "/api/token/refresh/";

const PUBLIC_ROUTES = [
  "/auth/login/",
];

if (!API_BASE_URL) {
  console.warn("EXPO_PUBLIC_API_URL n'est pas configurée.");
}

// ============================================================
// INSTANCE AXIOS PRINCIPALE
// ============================================================

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    Accept: "application/json",
  },
});

// ============================================================
// INSTANCE AXIOS POUR LE REFRESH
// Aucun intercepteur métier : évite les boucles infinies.
// ============================================================

const refreshClient = axios.create({
  timeout: 20000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// Une seule opération de refresh à la fois.
let refreshPromise = null;

// ============================================================
// UTILITAIRES
// ============================================================

const isPublicRequest = (url = "") => {
  return PUBLIC_ROUTES.some((route) => url.includes(route));
};

const isRefreshRequest = (url = "") => {
  return url.includes(REFRESH_PATH);
};

const isMultipartRequest = (data) => {
  return (
    typeof FormData !== "undefined" &&
    data instanceof FormData
  );
};

const clearLocalTokens = async () => {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);
};

// ============================================================
// RENOUVELLEMENT JWT
// ============================================================

const refreshAccessToken = async () => {
  if (!API_BASE_URL) {
    throw new Error(
      "Impossible de renouveler le token : API_BASE_URL non configurée."
    );
  }

  const refreshToken = await SecureStore.getItemAsync(
    REFRESH_TOKEN_KEY
  );

  if (!refreshToken) {
    const error = new Error("Aucun refresh token disponible.");
    error.code = "NO_REFRESH_TOKEN";
    throw error;
  }

  // Construction de l'URL absolue.
  // Exemple :
  // API_BASE_URL = https://api.example.com/api/v1/
  // URL refresh = https://api.example.com/api/token/refresh/
  const refreshUrl = new URL(
    REFRESH_PATH,
    API_BASE_URL
  ).toString();

  const response = await refreshClient.post(refreshUrl, {
    refresh: refreshToken,
  });

  const newAccessToken = response.data?.access;
  const newRefreshToken = response.data?.refresh;

  if (!newAccessToken) {
    throw new Error(
      "Le serveur n'a pas retourné de nouveau access token."
    );
  }

  // Enregistrer les nouveaux tokens avant de relancer
  // les requêtes et de reconnecter le WebSocket.
  await SecureStore.setItemAsync(
    ACCESS_TOKEN_KEY,
    newAccessToken
  );

  if (newRefreshToken) {
    await SecureStore.setItemAsync(
      REFRESH_TOKEN_KEY,
      newRefreshToken
    );
  }

  // Reconnexion WebSocket avec le nouveau JWT.
  // Une déconnexion volontaire empêche cette reconnexion.
  try {
    await websocketService.refreshConnection();
  } catch (error) {
    console.warn(
      "JWT renouvelé, mais WebSocket indisponible :",
      error.message
    );
  }

  console.log("JWT access renouvelé avec succès.");

  return newAccessToken;
};

// ============================================================
// INTERCEPTEUR DES REQUÊTES
// ============================================================

api.interceptors.request.use(
  async (config) => {
    config.headers = config.headers || {};

    const requestUrl = config.url || "";

    // Les routes publiques ne reçoivent aucun ancien JWT.
    if (isPublicRequest(requestUrl)) {
      delete config.headers.Authorization;
    } else {
      const accessToken = await SecureStore.getItemAsync(
        ACCESS_TOKEN_KEY
      );

      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      } else {
        delete config.headers.Authorization;
      }
    }

    // Gestion des fichiers multipart.
    if (isMultipartRequest(config.data)) {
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

// ============================================================
// INTERCEPTEUR DES RÉPONSES
// ============================================================

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    // ========================================================
    // GESTION DU TOKEN EXPIRÉ
    // ========================================================

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isPublicRequest(originalRequest.url || "") &&
      !isRefreshRequest(originalRequest.url || "")
    ) {
      originalRequest._retry = true;

      try {
        // Si un refresh est déjà en cours, attendre son résultat.
        // Sinon, démarrer une nouvelle opération.
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null;
          });
        }

        const newAccessToken = await refreshPromise;

        // Réinjecter explicitement le nouveau token.
        originalRequest.headers = originalRequest.headers || {};

        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        // Rejouer la requête initiale.
        return api(originalRequest);

      } catch (refreshError) {
        const refreshStatus = refreshError.response?.status;

        const definitiveFailure =
          refreshStatus === 400 ||
          refreshStatus === 401 ||
          refreshError.code === "NO_REFRESH_TOKEN";

        if (definitiveFailure) {
          await clearLocalTokens();

          console.warn(
            "Session expirée ou invalide. Reconnexion nécessaire."
          );
        } else {
          // Une erreur réseau ne signifie pas que le refresh
          // token est invalide : conserver les tokens.
          console.warn(
            "Renouvellement JWT temporairement indisponible :",
            refreshError.message
          );
        }

        return Promise.reject(refreshError);
      }
    }

    // ========================================================
    // JOURNALISATION DES ERREURS
    // ========================================================

    if (error.response) {
      console.error(
        "Erreur API :",
        error.response.status,
        error.response.data
      );
    } else {
      console.error(
        "Erreur réseau :",
        error.message
      );
    }

    return Promise.reject(error);
  }
);

// ============================================================
// EXPORT
// ============================================================

export default api;