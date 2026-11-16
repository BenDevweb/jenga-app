
import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "access_token";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

let socket = null;

const websocketService = {
  /**
   * Connexion au WebSocket Django.
   *
   * callbacks :
   * - onOpen : connexion établie
   * - onNotification : notification reçue
   * - onError : erreur de connexion
   * - onClose : connexion fermée
   */
  async connect({
    onOpen,
    onNotification,
    onError,
    onClose,
  } = {}) {
    try {
      // Vérifier la configuration API.
      if (!API_BASE_URL) {
        throw new Error(
          "EXPO_PUBLIC_API_URL n'est pas configurée."
        );
      }

      // Récupérer le JWT utilisé par Axios.
      const accessToken = await SecureStore.getItemAsync(
        ACCESS_TOKEN_KEY
      );

      if (!accessToken) {
        throw new Error(
          "Aucun access token disponible. Connexion requise."
        );
      }

      // Fermer une ancienne connexion.
      this.disconnect();

      // Construire l'adresse WebSocket à partir de l'URL API.
      const apiUrl = new URL(API_BASE_URL);

      const protocol =
        apiUrl.protocol === "https:" ? "wss:" : "ws:";

      const websocketUrl =
        `${protocol}//${apiUrl.host}` +
        `/ws/notifications/?token=${encodeURIComponent(accessToken)}`;

      console.log("Connexion WebSocket :", `${protocol}//${apiUrl.host}/ws/notifications/`);

      const newSocket = new WebSocket(websocketUrl);

      socket = newSocket;

      // Connexion établie.
      newSocket.onopen = () => {
        if (socket !== newSocket) return;

        console.log("WebSocket connecté.");
        onOpen?.();
      };

      // Réception d'un événement Django.
      newSocket.onmessage = (event) => {
        if (socket !== newSocket) return;

        try {
          const data = JSON.parse(event.data);

          console.log("Notification WebSocket reçue :", data);

          onNotification?.(data);
        } catch (error) {
          console.error(
            "Impossible de lire le message WebSocket :",
            error
          );
        }
      };

      // Erreur WebSocket.
      newSocket.onerror = (error) => {
        if (socket !== newSocket) return;

        console.error("Erreur WebSocket :", error);
        onError?.(error);
      };

      // Fermeture de la connexion.
      newSocket.onclose = (event) => {
        if (socket === newSocket) {
          socket = null;
        }

        console.log(
          "WebSocket fermé :",
          event.code,
          event.reason
        );

        onClose?.(event);
      };

      return newSocket;

    } catch (error) {
      console.error(
        "Échec initialisation WebSocket :",
        error.message
      );

      onError?.(error);

      throw error;
    }
  },

  /**
   * Fermer la connexion WebSocket.
   */
  disconnect() {
    if (socket) {
      const currentSocket = socket;

      socket = null;

      // Éviter les callbacks d'une ancienne connexion.
      currentSocket.onopen = null;
      currentSocket.onmessage = null;
      currentSocket.onerror = null;
      currentSocket.onclose = null;

      if (
        currentSocket.readyState === WebSocket.OPEN ||
        currentSocket.readyState === WebSocket.CONNECTING
      ) {
        currentSocket.close(1000, "Déconnexion utilisateur");
      }

      console.log("WebSocket déconnecté.");
    }
  },

  /**
   * Vérifier si la connexion est active.
   */
  isConnected() {
    return (
      socket !== null &&
      socket.readyState === WebSocket.OPEN
    );
  },
};

export default websocketService;
