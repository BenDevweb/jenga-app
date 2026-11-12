
import api from "./api";
import * as SecureStore from "expo-secure-store";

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

    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, access);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refresh);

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

    try {
      if (refreshToken) {
        await api.post("/auth/logout/", {
          refresh: refreshToken,
        });

        serverRevoked = true;
      }
    } catch (error) {
      console.warn(
        "La révocation serveur a échoué. Suppression de la session locale.",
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
