import api from "./api";
import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

const authService = {
  /**
   * Connexion utilisateur
   * Identifiant : numéro de téléphone
   */
  async login(phone_number, password) {
    try {
      const response = await api.post("/auth/login/", {
        phone_number,
        password,
      });

      const { access, refresh } = response.data;

      if (!access || !refresh) {
        throw new Error("Le serveur n'a pas retourné les jetons JWT attendus.");
      }

      await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, access);
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refresh);

      return {
        success: true,
        tokens: {
          access,
          refresh,
        },
        data: response.data,
      };
    } catch (error) {
      throw error;
    }
  },

  /**
   * Déconnexion utilisateur
   */
  async logout() {
    try {
      const refreshToken = await SecureStore.getItemAsync(
        REFRESH_TOKEN_KEY
      );

      if (refreshToken) {
        await api.post("/auth/logout/", {
          refresh: refreshToken,
        });
      }

      return {
        success: true,
        message: "Déconnexion réussie.",
      };
    } finally {
      // Toujours supprimer les jetons locaux,
      // même si le serveur est momentanément inaccessible.
      await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    }
  },

  /**
   * Récupérer le profil de l'utilisateur connecté
   */
  async getMe() {
    const response = await api.get("/auth/me/");
    return response.data;
  },

  /**
   * Vérifier si une session locale existe
   */
  async isAuthenticated() {
    const accessToken = await SecureStore.getItemAsync(
      ACCESS_TOKEN_KEY
    );

    return Boolean(accessToken);
  },

  /**
   * Supprimer les jetons locaux
   */
  async clearTokens() {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  },
};

export default authService;
