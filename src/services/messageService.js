
import api from "./api";

const messageService = {
  /**
   * Récupérer l'historique d'une conversation.
   */
  async getMessages(conversationId) {
    const response = await api.get(`/messages/${conversationId}/`);
    return response.data;
  },

  /**
   * Envoyer un message texte.
   */
  async sendMessage({ conversation, content, type = "text" }) {
    const response = await api.post("/messagesCreation/", {
      conversation,
      content,
      type,
    });

    return response.data;
  },

  /**
   * Envoyer un fichier dans une conversation.
   */
  async uploadFile({
    conversationId,
    file,
    content = "",
    type = "text",
  }) {
    const formData = new FormData();

    formData.append("conversation", String(conversationId));
    formData.append("content", content);
    formData.append("type", type);

    formData.append("file", {
      uri: file.uri,
      name: file.name || "document",
      type:
        file.mimeType ||
        file.type ||
        "application/octet-stream",
    });

    const response = await api.post("/upload-file/", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  },
};

export default messageService;