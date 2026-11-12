
import api from "./api";

const announcementService = {
  async getAnnouncements(params = {}) {
    const response = await api.get("/annonces/", { params });
    const data = response.data;

    // Compatible avec une réponse DRF paginée ou une liste directe.
    return Array.isArray(data) ? data : data.results || [];
  },

  async getAnnouncement(id) {
    const response = await api.get(`/annonces/${id}/`);
    return response.data;
  },
};

export default announcementService;
