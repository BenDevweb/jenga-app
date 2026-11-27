import api from "./api";
import * as SecureStore from "expo-secure-store";

import websocketService from "./websocketService";
import expoPushService from "./expoPushService";

const ACCESS_TOKEN_KEY = "access_token";

console.log(ACCESS_TOKEN_KEY)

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

    const { access, refresh } = response.data || {};

    if (!access || !refresh) {
      throw new Error(
        "Le serveur n'a pas retourné les jetons JWT attendus."
      );
    }

    // 1. Fermer une éventuelle ancienne connexion.
    websocketService.disconnect();

    // 2. Enregistrer les nouveaux JWT.
    try {
      await authService.clearTokens();

      await Promise.all([
        SecureStore.setItemAsync(ACCESS_TOKEN_KEY, access),
        SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refresh),
      ]);
    } catch (error) {
      await authService.clearTokens();

      throw new Error(
        "Impossible de sécuriser la session sur cet appareil."
      );
    }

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
  // RESTAURATION DE SESSION
  // ==========================================================

  async restoreSession() {
    try {
      const [accessToken, refreshToken] = await Promise.all([
        SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
      ]);

      // Aucun JWT disponible.
      if (!accessToken && !refreshToken) {
        return {
          success: false,
          authenticated: false,
          user: null,
          message: "Aucune session enregistrée.",
        };
      }

      // Le refresh interceptor de api.js doit renouveler
      // automatiquement l'access token si nécessaire.

      // 1. Vérifier la session auprès de Django.
      const user = await authService.getMe();

      // 2. Restaurer le WebSocket.
      try {
        await websocketService.connect();

        console.log(
          "WebSocket restauré après récupération de session."
        );
      } catch (error) {
        console.warn(
          "Session restaurée, mais WebSocket indisponible :",
          error.message
        );
      }

      // 3. Synchroniser l'appareil Expo Push.
      try {
        await expoPushService.registerDevice();

        console.log(
          "Appareil Push synchronisé après restauration."
        );
      } catch (error) {
        console.warn(
          "Session restaurée, mais synchronisation Push impossible :",
          error.response?.data || error.message
        );
      }

      return {
        success: true,
        authenticated: true,
        user,
      };

    } catch (error) {
      const status = error.response?.status;

      console.error(
        "Erreur restauration session :",
        status,
        error.response?.data || error.message
      );

      // 401 : le JWT est invalide ou la session a expiré.
      // On peut alors supprimer les tokens locaux.
      if (status === 401) {
        await authService.clearTokens();
        websocketService.disconnect();

        return {
          success: false,
          authenticated: false,
          user: null,
          message: "Votre session a expiré. Veuillez vous reconnecter.",
        };
      }

      // 403 : utilisateur authentifié, mais accès refusé.
      // Ne surtout pas supprimer les JWT.
      if (status === 403) {
        return {
          success: false,
          authenticated: true,
          user: null,
          accessDenied: true,
          message:
            "Votre session existe, mais l'accès à cette ressource est refusé.",
        };
      }

      // Erreur réseau, serveur indisponible ou autre erreur.
      // On conserve les JWT pour permettre une nouvelle tentative.
      return {
        success: false,
        authenticated: false,
        user: null,
        networkError: true,
        message: "Impossible de vérifier la session. Réessayez.",
      };
    }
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
      // 4. Supprimer les JWT locaux.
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
