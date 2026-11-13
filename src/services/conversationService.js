
import api from "./api";

const conversationService = {
  // Récupérer toutes les conversations du parent connecté.
  async getConversations() {
    const response = await api.get("/conversations/");

    // Compatible avec une réponse DRF paginée ou non paginée.
    return Array.isArray(response.data)
      ? response.data
      : response.data.results || [];
  },

  // Créer une nouvelle conversation.
  async createConversation({ student, subject, initial_message }) {
    const response = await api.post("/conversationsCreate/", {
      student,
      subject,
      initial_message,
    });

    return response.data;
  },
};

export default conversationService;