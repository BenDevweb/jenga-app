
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

  const currentRoute = rootState.routes[rootState.index];

  return currentRoute?.name === "Parent";
}

// ============================================================
// SERVICE DE NAVIGATION
// ============================================================

const notificationNavigationService = {
  async processPendingNotification() {
    // Éviter les traitements simultanés.
    if (isProcessing || !isParentSpaceActive()) {
      return false;
    }

    isProcessing = true;

    try {
      // Récupérer la notification en attente.
      const notification =
        await pendingNotificationService.getPending();

      if (!notification) {
        return false;
      }

      switch (notification.type) {
        // ----------------------------------------------------
        // NOUVELLE ANNONCE
        // ----------------------------------------------------

        case "ANNONCE": {
          if (!notification.announcementId) {
            console.warn(
              "Notification ANNONCE sans announcementId."
            );
            return false;
          }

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
        }

        // ----------------------------------------------------
        // NOUVEAU MESSAGE PRIVÉ
        // ----------------------------------------------------

        case "MESSAGE": {
          if (!notification.conversationId) {
            console.warn(
              "Notification MESSAGE sans conversationId."
            );
            return false;
          }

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
        }

        // ----------------------------------------------------
        // NOTIFICATION D'ABSENCE
        // ----------------------------------------------------

        case "ABSENCE": {
          if (!notification.attendanceId) {
            console.warn(
              "Notification ABSENCE sans attendanceId."
            );
            return false;
          }

          navigationRef.navigate("Parent", {
            screen: "ParentTabs",
            params: {
              screen: "Presences",
              params: {
                attendanceId:
                  notification.attendanceId,

                notificationId:
                  notification.notificationId || null,
              },
            },
          });

          break;
        }

        // ----------------------------------------------------
        // TYPE INCONNU
        // ----------------------------------------------------

        default: {
          console.warn(
            "Destination Push non prise en charge :",
            notification.type
          );

          return false;
        }
      }

      // ------------------------------------------------------
      // NETTOYAGE DE LA NOTIFICATION TRAITÉE
      // ------------------------------------------------------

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