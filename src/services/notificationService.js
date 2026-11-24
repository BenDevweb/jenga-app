
import api from "./api";

const notificationService = {
  /**
   * Récupérer les notifications du parent connecté.
   */
  async getNotifications(params = {}) {
    const response = await api.get(
      "/notifications/",
      { params }
    );

    return response.data;
  },

  /**
   * Récupérer le nombre de notifications non lues.
   */
  async getUnreadCount() {
    const response = await api.get(
      "/notifications/unread-count/"
    );

    return response.data;
  },

  /**
   * Marquer une notification comme lue.
   */
  async markAsRead(notificationId) {
    const response = await api.patch(
      `/notifications/${notificationId}/read/`
    );

    return response.data;
  },

  /**
   * Marquer toutes les notifications comme lues.
   */
  async markAllAsRead() {
    const response = await api.post(
      "/notifications/mark-all-read/"
    );

    return response.data;
  },
};

export default notificationService;