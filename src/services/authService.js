
import api from "./api";
import * as SecureStore from "expo-secure-store";

import websocketService from "./websocketService";
import expoPushService from "./expoPushService";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

const authService = {
  // ==========================================================
  // CONNEXION
  // ==========================================================

  async login(phone_number, password) {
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

    // 1. Fermer une ancienne connexion WebSocket.
    websocketService.disconnect();

    // 2. Enregistrer les jetons JWT.
    await SecureStore.setItemAsync(
      ACCESS_TOKEN_KEY,
      access
    );

    await SecureStore.setItemAsync(
      REFRESH_TOKEN_KEY,
      refresh
    );

    // 3. Démarrer le WebSocket.
    try {
      await websocketService.connect();

      console.log(
        "Initialisation WebSocket après authentification."
      );
    } catch (error) {
      console.warn(
        "Connexion réussie, mais WebSocket indisponible :",
        error.message
      );
    }

    // 4. Enregistrer l'appareil Expo Push.
    try {
      const pushResult =
        await expoPushService.registerDevice();

      console.log(
        "Enregistrement Expo Push réussi :",
        pushResult?.device?.id || "Appareil enregistré."
      );
    } catch (error) {
      console.warn(
        "Connexion réussie, mais enregistrement Expo Push impossible :",
        error.response?.data || error.message
      );
    }

    // 5. Retourner les informations de connexion.
    return {
      success: true,
      tokens: {
        access,
        refresh,
      },
      data: response.data,
    };
  },

  // ==========================================================
  // DÉCONNEXION
  // ==========================================================

  async logout() {
    const refreshToken =
      await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);

    let serverRevoked = false;
    let pushDeactivated = false;

    // 1. Fermer immédiatement le WebSocket.
    websocketService.disconnect();

    try {
      // 2. Désactiver l'appareil Expo Push.
      try {
        const pushResult =
          await expoPushService.deactivateDevice();

        pushDeactivated = Boolean(pushResult?.success);

        console.log(
          "Désactivation Expo Push :",
          pushResult?.message || "Traitement terminé."
        );
      } catch (error) {
        console.warn(
          "Impossible de désactiver le token Expo :",
          error.response?.data || error.message
        );
      }

      // 3. Révoquer la session côté Django.
      if (refreshToken) {
        try {
          await api.post("/auth/logout/", {
            refresh: refreshToken,
          });

          serverRevoked = true;
        } catch (error) {
          console.warn(
            "La révocation serveur a échoué :",
            error.response?.data || error.message
          );
        }
      }
    } finally {
      // 4. Supprimer les jetons locaux.
      await authService.clearTokens();

      // 5. Garantir la fermeture du WebSocket.
      websocketService.disconnect();
    }

    return {
      success: true,
      serverRevoked,
      pushDeactivated,
      message: "Session locale supprimée.",
    };
  },

  // ==========================================================
  // PROFIL CONNECTÉ
  // ==========================================================

  async getMe() {
    const response = await api.get("/auth/me/");
    return response.data;
  },

  // ==========================================================
  // AUTHENTIFICATION LOCALE
  // ==========================================================

  async isAuthenticated() {
    const [accessToken, refreshToken] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
    ]);

    return Boolean(accessToken || refreshToken);
  },

  // ==========================================================
  // RÉCUPÉRATION DU TOKEN ACCESS
  // ==========================================================

  async getAccessToken() {
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  },

  // ==========================================================
  // RÉCUPÉRATION DU TOKEN REFRESH
  // ==========================================================

  async getRefreshToken() {
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  },

  // ==========================================================
  // SUPPRESSION DES TOKENS
  // ==========================================================

  async clearTokens() {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    ]);
  },
};

export default authService;