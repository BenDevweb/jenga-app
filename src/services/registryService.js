
import { setSchoolAPI } from "./api";

const REGISTRY_URL =
  process.env.EXPO_PUBLIC_REGISTRY_URL;

export const resolveSchool = async (schoolCode) => {
  if (!REGISTRY_URL) {
    throw new Error("URL du registre non configurée");
  }

  const response = await fetch(
    `${REGISTRY_URL}/api/v1/school/resolve/${encodeURIComponent(schoolCode)}/`
  );

  const data = await response.json();

  if (!response.ok || data.status !== "active") {
    throw new Error("Établissement indisponible");
  }

  const apiURL = data.instance?.api_url;

  if (!apiURL) {
    throw new Error("Backend scolaire introuvable");
  }

  // En production, vérifier ici le domaine HTTPS
  // et l'autorisation de cette instance.

  setSchoolAPI(apiURL);

  return data.school;
};


{/** Fichier API a configurer prochainement 
    

import axios from "axios";
import * as SecureStore from "expo-secure-store";

// ======================================================
// CONFIGURATION DU REGISTRE CENTRAL JENGATECH
// ======================================================

export const REGISTRY_URL =
  process.env.EXPO_PUBLIC_REGISTRY_URL;

// ======================================================
// CONFIGURATION DYNAMIQUE DU BACKEND SCOLAIRE
// ======================================================

let SCHOOL_API_URL = null;

export const setSchoolAPI = (url) => {
  if (!url) {
    throw new Error("URL du backend scolaire invalide");
  }

  SCHOOL_API_URL = url.replace(/\/+$/, "");

  // Mise à jour de l'instance Axios
  api.defaults.baseURL = SCHOOL_API_URL;
};

export const getSchoolAPI = () => {
  if (!SCHOOL_API_URL) {
    throw new Error("Aucun établissement sélectionné");
  }

  return SCHOOL_API_URL;
};

// ======================================================
// INSTANCE AXIOS
// ======================================================

export const api = axios.create({
  baseURL: undefined,
  timeout: 20000,
  headers: {
    Accept: "application/json",
  },
});

// ======================================================
// ROUTES PUBLIQUES
// ======================================================

const PUBLIC_ROUTES = [
  "/auth/login/",
];

// ======================================================
// INTERCEPTEUR DES REQUÊTES
// ======================================================

api.interceptors.request.use(
  async (config) => {
    config.headers = config.headers || {};

    const requestUrl = config.url || "";

    const isPublicRoute = PUBLIC_ROUTES.some((route) =>
      requestUrl.includes(route)
    );

    if (isPublicRoute) {
      delete config.headers.Authorization;
    } else {
      const accessToken =
        await SecureStore.getItemAsync("access_token");

      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
    }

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

// ======================================================
// INTERCEPTEUR DES RÉPONSES
// ======================================================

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

    
*/}6


{/** authService.js a configurer plus tard
    
import api, { setSchoolAPI, getSchoolAPI } from "./api";
import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

const SCHOOL_CODE_KEY = "school_code";
const SCHOOL_API_KEY = "school_api_url";

const authService = {
  /**
   * Restaurer l'établissement sélectionné
   * au démarrage de l'application.
   
  async restoreSchool() {
    const schoolCode = await SecureStore.getItemAsync(
      SCHOOL_CODE_KEY
    );

    const schoolAPI = await SecureStore.getItemAsync(
      SCHOOL_API_KEY
    );

    if (!schoolCode || !schoolAPI) {
      return false;
    }

    setSchoolAPI(schoolAPI);

    return {
      schoolCode,
      schoolAPI,
    };
  },

  /**
   * Sélectionner et sauvegarder un établissement.
   
  async selectSchool(schoolCode, schoolAPI) {
    if (!schoolCode || !schoolAPI) {
      throw new Error("Informations de l'établissement invalides.");
    }

    // Une nouvelle école implique une nouvelle session.
    await this.clearTokens();

    await SecureStore.setItemAsync(
      SCHOOL_CODE_KEY,
      schoolCode
    );

    await SecureStore.setItemAsync(
      SCHOOL_API_KEY,
      schoolAPI
    );

    setSchoolAPI(schoolAPI);

    return {
      success: true,
      schoolCode,
      schoolAPI,
    };
  },

  /**
   * Connexion utilisateur.
   
  async login(phone_number, password) {
    getSchoolAPI();

    const response = await api.post("/auth/login/", {
      phone_number,
      password,
    });

    const { access, refresh } = response.data;

    if (!access || !refresh) {
      throw new Error(
        "Le serveur n'a pas retourné les jetons JWT attendus."
      );
    }

    await SecureStore.setItemAsync(
      ACCESS_TOKEN_KEY,
      access
    );

    await SecureStore.setItemAsync(
      REFRESH_TOKEN_KEY,
      refresh
    );

    return {
      success: true,
      tokens: { access, refresh },
      data: response.data,
    };
  },

  
    Déconnexion utilisateur.
   
  async logout() {
    const refreshToken = await SecureStore.getItemAsync(
      REFRESH_TOKEN_KEY
    );

    let serverRevoked = false;

    try {
      if (refreshToken) {
        await api.post("/auth/logout/", {
          refresh: refreshToken,
        });

        serverRevoked = true;
      }
    } catch (error) {
      console.warn(
        "La révocation serveur a échoué.",
        error.response?.data || error.message
      );
    } finally {
      await this.clearTokens();
    }

    return {
      success: true,
      serverRevoked,
      message: "Session locale supprimée.",
    };
  },

  // Récupérer le profil connecté.

  async getMe() {
    const response = await api.get("/auth/me/");
    return response.data;
  },

  
   // Vérifier la présence d'un token local.
   
  async isAuthenticated() {
    const accessToken = await SecureStore.getItemAsync(
      ACCESS_TOKEN_KEY
    );

    return Boolean(accessToken);
  },

  
   // Supprimer les tokens locaux.
  async clearTokens() {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  },

  
  //  Supprimer également l'établissement sélectionné. 
  async clearSchool() {
    await this.clearTokens();

    await SecureStore.deleteItemAsync(SCHOOL_CODE_KEY);
    await SecureStore.deleteItemAsync(SCHOOL_API_KEY);
  },
};

export default authService;
   
*/}