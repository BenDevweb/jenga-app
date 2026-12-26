
import { Platform } from "react-native";

import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";

import api from "./api";

const PUSH_TOKEN_KEY = "expo_push_token";
const PUSH_DEVICE_ID_KEY = "expo_push_device_id";

const expoPushService = {
  // ==========================================================
  // RÉCUPÉRATION DU TOKEN EXPO
  // ==========================================================

  async getExpoPushToken() {
    if (!Device.isDevice) {
      throw new Error(
        "Les notifications Push nécessitent un appareil physique."
      );
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync(
        "default",
        {
          name: "Notifications Jenga",
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#2E7D32",
        }
      );
    }

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } =
        await Notifications.requestPermissionsAsync();

      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      throw new Error(
        "Autorisation des notifications refusée."
      );
    }

    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;

    if (!projectId) {
      throw new Error(
        "Project ID EAS introuvable dans la configuration Expo."
      );
    }

    const tokenResponse =
      await Notifications.getExpoPushTokenAsync({
        projectId,
      });

    return tokenResponse.data;
  },

  // ==========================================================
  // ENREGISTREMENT DE L'APPAREIL
  // ==========================================================

  async registerDevice() {
    try {
      const token = await this.getExpoPushToken();

      const response = await api.post(
        "/push-tokens/register/",
        {
          token,
          platform: Platform.OS,
          device_id: null,
        }
      );

      const device = response.data?.device;

      if (!device?.id) {
        throw new Error(
          "Django n'a pas retourné l'identifiant de l'appareil."
        );
      }

      // Conserver le véritable token Expo.
      await SecureStore.setItemAsync(
        PUSH_TOKEN_KEY,
        token
      );

      await SecureStore.setItemAsync(
        PUSH_DEVICE_ID_KEY,
        String(device.id)
      );

      console.log(
        "Appareil Push enregistré :",
        device.id
      );

      return {
        success: true,
        token,
        device,
        message: response.data?.message || response.data?.detail,
      };

    } catch (error) {
      console.error(
        "Erreur enregistrement Expo Push :",
        error.response?.data || error.message
      );

      throw error;
    }
  },

  // ==========================================================
  // ÉCOUTE DES NOTIFICATIONS
  // ==========================================================

  addNotificationResponseListener(callback) {
    return Notifications.addNotificationResponseReceivedListener(
      callback
    );
  },

  // ==========================================================
  // DERNIÈRE NOTIFICATION REÇUE
  // ==========================================================

  async getLastNotificationResponse() {
    return Notifications.getLastNotificationResponseAsync();
  },

  // ==========================================================
  // DÉSACTIVATION DE L'APPAREIL
  // ==========================================================

  async deactivateDevice() {
    const [token, deviceId] = await Promise.all([
      SecureStore.getItemAsync(PUSH_TOKEN_KEY),
      SecureStore.getItemAsync(PUSH_DEVICE_ID_KEY),
    ]);

    if (!token && !deviceId) {
      return {
        success: true,
        message: "Aucun token Push enregistré localement.",
      };
    }

    try {
      const response = deviceId
        ? await api.post(
            `/push-tokens/${deviceId}/deactivate/`
          )
        : await api.post(
            "/push-tokens/deactivate/",
            { token }
          );

      // Supprimer le token local uniquement après
      // confirmation de la réponse du serveur.
      await Promise.all([
        SecureStore.deleteItemAsync(PUSH_TOKEN_KEY),
        SecureStore.deleteItemAsync(PUSH_DEVICE_ID_KEY),
      ]);

      console.log(
        "Appareil Push désactivé :",
        response.data?.device?.id ||
          response.data?.deactivated_count ||
          "confirmé"
      );

      return {
        success: true,
        data: response.data,
        message: response.data?.message || response.data?.detail,
      };

    } catch (error) {
      console.error(
        "Erreur de désactivation Push :",
        error.response?.data || error.message
      );

      throw error;
    }
  },
};

export default expoPushService;