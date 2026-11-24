
import { navigationRef } from "./navigationService";

import pendingNotificationService from "./pendingNotificationService";

let isProcessing = false;

// ============================================================
// VÉRIFICATION DE L'ESPACE PARENT
// ============================================================

function isParentSpaceActive() {
  if (!navigationRef.isReady()) {
    return false;
  }

  const rootState = navigationRef.getRootState();

  if (!rootState?.routes?.length) {
    return false;
  }

  const currentRoute =
    rootState.routes[rootState.index];

  return currentRoute?.name === "Parent";
}

// ============================================================
// SERVICE DE NAVIGATION
// ============================================================

const notificationNavigationService = {
  async processPendingNotification() {
    if (
      isProcessing ||
      !isParentSpaceActive()
    ) {
      return false;
    }

    isProcessing = true;

    try {
      const notification =
        await pendingNotificationService.getPending();

      if (!notification) {
        return false;
      }

      switch (notification.type) {
        // ----------------------------------------------------
        // ANNONCE
        // ----------------------------------------------------

        case "ANNONCE":
          navigationRef.navigate("Parent", {
            screen: "AnnouncementDetails",
            params: {
              announcementId:
                notification.announcementId,

              notificationId:
                notification.notificationId || null,
            },
          });
          break;

        // ----------------------------------------------------
        // MESSAGE PRIVÉ
        // ----------------------------------------------------

        case "MESSAGE":
          navigationRef.navigate("Parent", {
            screen: "ParentTabs",
            params: {
              screen: "Messages",
              params: {
                screen: "ConversationDetail",
                params: {
                  conversationId:
                    notification.conversationId,

                  notificationId:
                    notification.notificationId || null,
                },
              },
            },
          });
          break;

        // ----------------------------------------------------
        // ABSENCE
        // ----------------------------------------------------

        case "ABSENCE":
          navigationRef.navigate("Parent", {
            screen: "AttendanceJustification",
            params: {
              attendanceId:
                notification.attendanceId,

              notificationId:
                notification.notificationId || null,
            },
          });
          break;

        // ----------------------------------------------------
        // TYPE INCONNU
        // ----------------------------------------------------

        default:
          console.warn(
            "Destination Push non prise en charge :",
            notification.type
          );

          return false;
      }

      // La notification a été prise en charge.
      await pendingNotificationService.clear();

      return true;
    } catch (error) {
      console.error(
        "Erreur de navigation Push :",
        error
      );

      return false;
    } finally {
      isProcessing = false;
    }
  },
};

export default notificationNavigationService;