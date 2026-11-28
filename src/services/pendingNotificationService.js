
import * as SecureStore from "expo-secure-store";

const PENDING_NOTIFICATION_KEY = "pending_push_notification";
const LAST_RESPONSE_ID_KEY = "last_push_response_id";

let saveQueue = Promise.resolve();

function normalizeNotification(data) {
  if (!data || typeof data !== "object") return null;

  const type = String(
    data.type ||
    data.category ||
    data.notification_type ||
    ""
  ).toUpperCase();

  const notificationId =
    data.notification_id || data.id || null;

  const common = {
    notificationId: notificationId
      ? String(notificationId)
      : null,
  };

  switch (type) {
    case "ANNONCE": {
      const announcementId =
        data.annonce_id ||
        data.announcement_id ||
        data.target_id;

      if (!announcementId) return null;

      return {
        ...common,
        type: "ANNONCE",
        announcementId: String(announcementId),
      };
    }

    case "MESSAGE":
    case "CONVERSATION": {
      const conversationId =
        data.conversation_id || data.target_id;

      if (!conversationId) {
        console.warn(
          "Notification MESSAGE sans conversation_id."
        );
        return null;
      }

      return {
        ...common,
        type: "MESSAGE",
        conversationId: String(conversationId),
      };
    }

    case "ABSENCE": {
      const attendanceId =
        data.attendance_id || data.target_id;

      if (!attendanceId) {
        console.warn(
          "Notification ABSENCE sans attendance_id."
        );
        return null;
      }

      return {
        ...common,
        type: "ABSENCE",
        attendanceId: String(attendanceId),
      };
    }

    default:
      console.warn(
        "Type de notification non pris en charge :",
        type
      );
      return null;
  }
}

const pendingNotificationService = {
  async saveResponse(response) {
    const operation = async () => {
      const request = response?.notification?.request;
      const responseId = request?.identifier;

      const data = normalizeNotification(
        request?.content?.data
      );

      if (!data) return false;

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
        JSON.stringify({
          ...data,
          responseId: responseId || null,
        })
      );

      return true;
    };

    saveQueue = saveQueue.then(operation, operation);

    return saveQueue;
  },

  async getPending() {
    const value = await SecureStore.getItemAsync(
      PENDING_NOTIFICATION_KEY
    );

    if (!value) return null;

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

  async clear() {
    const pending = await this.getPending();

    if (pending?.responseId) {
      await SecureStore.setItemAsync(
        LAST_RESPONSE_ID_KEY,
        pending.responseId
      );
    }

    await SecureStore.deleteItemAsync(
      PENDING_NOTIFICATION_KEY
    );
  },
};

export default pendingNotificationService;