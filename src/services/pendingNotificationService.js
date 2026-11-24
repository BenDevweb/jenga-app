
import * as SecureStore from "expo-secure-store";

const PENDING_NOTIFICATION_KEY =
  "pending_push_notification";

const LAST_RESPONSE_ID_KEY =
  "last_push_response_id";

let saveQueue = Promise.resolve();

// ============================================================
// NORMALISATION DU PAYLOAD
// ============================================================

function normalizeNotification(data) {
  if (!data || typeof data !== "object") {
    return null;
  }

  const type = String(
    data.type || data.category || ""
  ).toUpperCase();

  const notificationId =
    data.notification_id || data.id || null;

  // ----------------------------------------------------------
  // ANNONCE
  // ----------------------------------------------------------

  if (type === "ANNONCE") {
    const announcementId = data.annonce_id;

    if (!announcementId) {
      return null;
    }

    return {
      type: "ANNONCE",
      announcementId: String(announcementId),
      notificationId: notificationId
        ? String(notificationId)
        : null,
    };
  }

  // ----------------------------------------------------------
  // MESSAGE PRIVÉ
  // ----------------------------------------------------------

  if (type === "MESSAGE") {
    const conversationId = data.conversation_id;

    if (!conversationId) {
      return null;
    }

    return {
      type: "MESSAGE",
      conversationId: String(conversationId),
      notificationId: notificationId
        ? String(notificationId)
        : null,
    };
  }

  // ----------------------------------------------------------
  // ABSENCE
  // ----------------------------------------------------------

  if (type === "ABSENCE") {
    const attendanceId =
      data.attendance_id || data.target_id;

    if (!attendanceId) {
      console.warn(
        "Notification ABSENCE sans attendance_id."
      );

      return null;
    }

    return {
      type: "ABSENCE",
      attendanceId: String(attendanceId),
      notificationId: notificationId
        ? String(notificationId)
        : null,
    };
  }

  console.warn(
    "Type de notification Push non pris en charge :",
    type
  );

  return null;
}

// ============================================================
// SERVICE
// ============================================================

const pendingNotificationService = {
  /**
   * Enregistre une réponse à une notification.
   */
  async saveResponse(response) {
    const operation = async () => {
      const request =
        response?.notification?.request;

      const responseId = request?.identifier;

      const data = normalizeNotification(
        request?.content?.data
      );

      if (!data) {
        return false;
      }

      // Éviter le double traitement du même clic.
      if (responseId) {
        const lastResponseId =
          await SecureStore.getItemAsync(
            LAST_RESPONSE_ID_KEY
          );

        if (lastResponseId === responseId) {
          return false;
        }
      }

      await SecureStore.setItemAsync(
        PENDING_NOTIFICATION_KEY,
        JSON.stringify(data)
      );

      if (responseId) {
        await SecureStore.setItemAsync(
          LAST_RESPONSE_ID_KEY,
          responseId
        );
      }

      return true;
    };

    // Sérialisation des écritures.
    saveQueue = saveQueue.then(
      operation,
      operation
    );

    return saveQueue;
  },

  /**
   * Récupère la notification en attente.
   */
  async getPending() {
    const value = await SecureStore.getItemAsync(
      PENDING_NOTIFICATION_KEY
    );

    if (!value) {
      return null;
    }

    try {
      return JSON.parse(value);
    } catch (error) {
      console.error(
        "Notification Push illisible :",
        error
      );

      await this.clear();

      return null;
    }
  },

  /**
   * Supprime la notification en attente.
   */
  async clear() {
    await SecureStore.deleteItemAsync(
      PENDING_NOTIFICATION_KEY
    );
  },
};

export default pendingNotificationService;