
import { navigationRef } from "./navigationService";

import pendingNotificationService from "./pendingNotificationService";

let isProcessing = false;

// ============================================================
// VÉRIFIER QUE L'ESPACE PARENT EST ACTIF
// ============================================================

function isParentSpaceActive() {
  if (!navigationRef.isReady()) {
    return false;
  }

  const rootState = navigationRef.getRootState();

  if (!rootState?.routes?.length) {
    return false;
  }

  const currentRoute = rootState.routes[rootState.index];

  return currentRoute?.name === "Parent";
}

// ============================================================
// SERVICE DE NAVIGATION PUSH
// ============================================================

const notificationNavigationService = {
  async processPendingNotification() {
    if (
      isProcessing ||
      !isParentSpaceActive()
    ) {
      return;
    }

    isProcessing = true;

    try {
      const notification =
        await pendingNotificationService.getPending();

      if (!notification) {
        return;
      }

      switch (notification.type) {
        // ----------------------------------------------------
        // ANNONCE
        // ----------------------------------------------------

        case "ANNONCE":
          navigationRef.navigate("Parent", {
            screen: "AnnouncementDetails",
            params: {
              announcementId: notification.announcementId,
              notificationId: notification.notificationId || null,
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
                  conversationId: notification.conversationId,
                  notificationId: notification.notificationId || null,
                },
              },
            },
          });
          break;
        // ----------------------------------------------------
        // TYPE NON PRIS EN CHARGE
        // ----------------------------------------------------

        default:
          console.warn(
            "Destination Push non prise en charge :",
            notification.type
          );

          return;
      }

      // La notification a été prise en charge par la navigation.
      await pendingNotificationService.clear();

    } catch (error) {
      console.error(
        "Erreur de navigation depuis une notification :",
        error
      );

    } finally {
      isProcessing = false;
    }
  },
};

export default notificationNavigationService;