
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

    // --------------------------------------------------------
    // 1. Fermer une éventuelle ancienne connexion.
    // --------------------------------------------------------

    websocketService.disconnect();

    // --------------------------------------------------------
    // 2. Enregistrer les JWT.
    // --------------------------------------------------------

    await SecureStore.setItemAsync(
      ACCESS_TOKEN_KEY,
      access
    );

    await SecureStore.setItemAsync(
      REFRESH_TOKEN_KEY,
      refresh
    );

    // --------------------------------------------------------
    // 3. Démarrer le WebSocket global.
    // --------------------------------------------------------

    // Une indisponibilité WebSocket ne doit pas empêcher
    // l'utilisateur de se connecter à l'application.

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

    // --------------------------------------------------------
    // 4. Enregistrer l'appareil pour Expo Push.
    // --------------------------------------------------------

    // Une erreur Push ne doit jamais empêcher la connexion.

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

    // --------------------------------------------------------
    // 5. Retourner les informations de connexion.
    // --------------------------------------------------------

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
      await SecureStore.getItemAsync(
        REFRESH_TOKEN_KEY
      );

    let serverRevoked = false;
    let pushDeactivated = false;

    // --------------------------------------------------------
    // 1. Fermer immédiatement le WebSocket.
    // --------------------------------------------------------

    // Cela empêche les notifications temps réel de continuer
    // à arriver pendant la procédure de déconnexion.

    websocketService.disconnect();

    try {
      // ------------------------------------------------------
      // 2. Désactiver l'appareil Expo Push.
      // ------------------------------------------------------

      // On conserve le JWT local pour permettre à Axios
      // d'authentifier cette requête.

      try {
        const pushResult =
          await expoPushService.deactivateDevice();

        pushDeactivated = Boolean(
          pushResult?.success
        );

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

      // ------------------------------------------------------
      // 3. Révoquer la session côté Django.
      // ------------------------------------------------------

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
      // ------------------------------------------------------
      // 4. Supprimer les JWT locaux.
      // ------------------------------------------------------

      await authService.clearTokens();

      // Sécurité supplémentaire : s'assurer que le WebSocket
      // ne reste pas actif après le logout.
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
    const accessToken =
      await SecureStore.getItemAsync(
        ACCESS_TOKEN_KEY
      );

    return Boolean(accessToken);
  },

  // ==========================================================
  // RÉCUPÉRATION DU TOKEN ACCESS
  // ==========================================================

  async getAccessToken() {
    return SecureStore.getItemAsync(
      ACCESS_TOKEN_KEY
    );
  },

  // ==========================================================
  // SUPPRESSION DES TOKENS
  // ==========================================================

  async clearTokens() {
    await SecureStore.deleteItemAsync(
      ACCESS_TOKEN_KEY
    );

    await SecureStore.deleteItemAsync(
      REFRESH_TOKEN_KEY
    );
  },
};

export default authService;