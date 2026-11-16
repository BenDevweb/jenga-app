
import api from "./api";
import * as SecureStore from "expo-secure-store";
import websocketService from "./websocketService";
import expoPushService from "./expoPushService";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

const authService = {
  /**
   * Connexion utilisateur
   */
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

    // Enregistrer les jetons JWT.
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, access);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refresh);

    // Enregistrer l'appareil pour les notifications Push.
    // Une erreur Push ne doit pas bloquer la connexion.
    try {
      const pushResult = await expoPushService.registerDevice();

      console.log(
        "Enregistrement Expo Push réussi :",
        pushResult.device.id
      );
    } catch (error) {
      console.warn(
        "Connexion réussie, mais enregistrement Expo Push impossible :",
        error.response?.data || error.message
      );
    }

    return {
      success: true,
      tokens: { access, refresh },
      data: response.data,
    };
  },

  /**
   * Déconnexion utilisateur
   */
  async logout() {
    const refreshToken = await SecureStore.getItemAsync(
      REFRESH_TOKEN_KEY
    );

    let serverRevoked = false;
    let pushDeactivated = false;

    try {
      // 1. Désactiver l'appareil avant de révoquer la session JWT.
      try {
        const pushResult =
          await expoPushService.deactivateDevice();

        pushDeactivated = pushResult.success;

        console.log("Désactivation Expo Push :", pushResult.message);
      } catch (error) {
        console.warn(
          "Impossible de désactiver le token Expo :",
          error.response?.data || error.message
        );
      }

      // 2. Révoquer la session côté Django.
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
      // 3. Fermer le WebSocket.
      websocketService.disconnect();

      // 4. Supprimer la session locale.
      await this.clearTokens();
    }

    return {
      success: true,
      serverRevoked,
      pushDeactivated,
      message: "Session locale supprimée.",
    };
  },

  /**
   * Récupérer le profil connecté
   */
  async getMe() {
    const response = await api.get("/auth/me/");
    return response.data;
  },

  /**
   * Vérifier la présence d'un token local
   */
  async isAuthenticated() {
    const accessToken = await SecureStore.getItemAsync(
      ACCESS_TOKEN_KEY
    );

    return Boolean(accessToken);
  },

  /**
   * Supprimer les tokens locaux
   */
  async clearTokens() {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  },
};

export default authService;