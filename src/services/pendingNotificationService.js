
import * as SecureStore from "expo-secure-store";

const PENDING_NOTIFICATION_KEY = "pending_push_notification";
const LAST_RESPONSE_ID_KEY = "last_push_response_id";

let saveQueue = Promise.resolve();

// ============================================================
// NORMALISATION DU PAYLOAD PUSH
// ============================================================

function normalizeNotification(data) {
  if (!data || typeof data !== "object") {
    return null;
  }

  const type = String(data.type || "").toUpperCase();

  // ----------------------------------------------------------
  // ANNONCE
  // ----------------------------------------------------------

  if (type === "ANNONCE") {
    const announcementId = data.annonce_id;
    const notificationId = data.notification_id;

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
    const notificationId = data.notification_id;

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
  // CONVERSATION NON ATTRIBUÉE
  // ----------------------------------------------------------

  // Cette notification concerne les responsables autorisés.
  // Le parcours Parent ne doit pas ouvrir une conversation
  // non attribuée dans l'espace parent.
  if (type === "NEW_UNASSIGNED_CONVERSATION") {
    console.warn(
      "Notification de conversation non attribuée : parcours responsable non configuré."
    );

    return null;
  }

  console.warn(
    "Type de notification Push inconnu :",
    type
  );

  return null;
}

// ============================================================
// SERVICE
// ============================================================

const pendingNotificationService = {
  // ----------------------------------------------------------
  // ENREGISTRER UNE RÉPONSE À UN PUSH
  // ----------------------------------------------------------

  async saveResponse(response) {
    const operation = async () => {
      const request = response?.notification?.request;
      const responseId = request?.identifier;

      const data = normalizeNotification(
        request?.content?.data
      );

      if (!data) {
        return false;
      }

      // Éviter de traiter deux fois la même interaction Push.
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

    // Sérialiser les écritures pour éviter les collisions.
    saveQueue = saveQueue.then(operation, operation);

    return saveQueue;
  },

  // ----------------------------------------------------------
  // RÉCUPÉRER LA NOTIFICATION EN ATTENTE
  // ----------------------------------------------------------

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
        "Notification Push en attente illisible :",
        error
      );

      await this.clear();

      return null;
    }
  },

  // ----------------------------------------------------------
  // SUPPRIMER LA NOTIFICATION EN ATTENTE
  // ----------------------------------------------------------

  async clear() {
    await SecureStore.deleteItemAsync(
      PENDING_NOTIFICATION_KEY
    );
  },
};

export default pendingNotificationService;