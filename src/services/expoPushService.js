
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";

import api from "./api";

const PUSH_DEVICE_ID_KEY = "expo_push_device_id";

const expoPushService = {
  /**
   * Prépare les permissions et récupère le token Expo.
   */
  async getExpoPushToken() {
    if (!Device.isDevice) {
      throw new Error(
        "Les notifications Push nécessitent un appareil physique."
      );
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "Notifications Jenga",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#2E7D32",
      });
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
        "Autorisation des notifications refusée par l'utilisateur."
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

  /**
   * Enregistre l'appareil auprès de Django.
   */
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

      await SecureStore.setItemAsync(
        PUSH_DEVICE_ID_KEY,
        String(device.id)
      );

      console.log(
        "Appareil enregistré pour les notifications Push :",
        device.id
      );

      return {
        success: true,
        token,
        device,
        message: response.data.message,
      };
    } catch (error) {
      console.error(
        "Erreur d'enregistrement Expo Push :",
        error.response?.data || error.message
      );

      throw error;
    }
  },

  // ==========================================================
  // ECOUTE DES CLICS SUR LES NOTIFICATIONS
  // ==========================================================

  /**
   * Écoute les clics lorsque l'application est ouverte
   * ou lorsqu'elle revient de l'arrière-plan.
   */
  addNotificationResponseListener(callback) {
    return Notifications.addNotificationResponseReceivedListener(
      callback
    );
  },

  /**
   * Récupère la dernière notification ayant ouvert
   * l'application lorsqu'elle était complètement fermée.
   */
  async getLastNotificationResponse() {
    return Notifications.getLastNotificationResponseAsync();
  },

  // ==========================================================
  // DESACTIVATION DE L'APPAREIL
  // ==========================================================

  /**
   * Désactive l'appareil courant auprès de Django.
   */
  async deactivateDevice() {
    const deviceId = await SecureStore.getItemAsync(
      PUSH_DEVICE_ID_KEY
    );

    if (!deviceId) {
      return {
        success: true,
        message: "Aucun appareil Push enregistré localement.",
      };
    }

    const response = await api.post(
      `/push-tokens/${deviceId}/deactivate/`
    );

    await SecureStore.deleteItemAsync(PUSH_DEVICE_ID_KEY);

    console.log(
      "Appareil Push désactivé :",
      deviceId
    );

    return {
      success: true,
      data: response.data,
    };
  },
};

export default expoPushService;