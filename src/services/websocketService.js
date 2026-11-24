
import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "access_token";
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

let socket = null;
let connectionPromise = null;
let reconnectTimer = null;
let reconnectAttempts = 0;
let shouldReconnect = true;

const notificationListeners = new Set();
const statusListeners = new Set();

const MAX_RECONNECT_DELAY = 30000;

function notifyStatus(connected) {
  statusListeners.forEach((listener) => {
    try {
      listener(connected);
    } catch (error) {
      console.error("Erreur listener WebSocket :", error);
    }
  });
}

function notifyNotification(data) {
  notificationListeners.forEach((listener) => {
    try {
      listener(data);
    } catch (error) {
      console.error("Erreur listener notification :", error);
    }
  });
}

function scheduleReconnect() {
  if (!shouldReconnect || reconnectTimer) {
    return;
  }

  const delay = Math.min(
    2000 * Math.pow(2, reconnectAttempts),
    MAX_RECONNECT_DELAY
  );

  reconnectAttempts += 1;

  console.log(
    `WebSocket : nouvelle tentative dans ${delay / 1000}s`
  );

  reconnectTimer = setTimeout(async () => {
    reconnectTimer = null;

    try {
      await websocketService.connect();
    } catch (error) {
      console.log(
        "WebSocket : échec de reconnexion :",
        error.message
      );
    }
  }, delay);
}

const websocketService = {
  async connect() {
    // Une connexion déjà ouverte ou en cours suffit.
    if (
      socket &&
      (
        socket.readyState === WebSocket.OPEN ||
        socket.readyState === WebSocket.CONNECTING
      )
    ) {
      shouldReconnect = true;
      return socket;
    }

    // Éviter plusieurs initialisations simultanées.
    if (connectionPromise) {
      return connectionPromise;
    }

    shouldReconnect = true;

    connectionPromise = (async () => {
      try {
        if (!API_BASE_URL) {
          throw new Error(
            "EXPO_PUBLIC_API_URL n'est pas configurée."
          );
        }

        const accessToken =
          await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);

        if (!accessToken) {
          throw new Error("Aucun access token disponible.");
        }

        const apiUrl = new URL(API_BASE_URL);

        const protocol =
          apiUrl.protocol === "https:" ? "wss:" : "ws:";

        const websocketUrl =
          `${protocol}//${apiUrl.host}` +
          `/ws/notifications/?token=${encodeURIComponent(accessToken)}`;

        console.log(
          "Initialisation WebSocket :",
          `${protocol}//${apiUrl.host}/ws/notifications/`
        );

        const newSocket = new WebSocket(websocketUrl);

        socket = newSocket;

        newSocket.onopen = () => {
          if (socket !== newSocket) return;

          reconnectAttempts = 0;

          console.log("WebSocket global connecté.");

          notifyStatus(true);
        };

        newSocket.onmessage = (event) => {
          if (socket !== newSocket) return;

          try {
            const data = JSON.parse(event.data);

            console.log(
              "Événement WebSocket reçu :",
              data
            );

            notifyNotification(data);
          } catch (error) {
            console.error(
              "Message WebSocket JSON invalide :",
              error
            );
          }
        };

        newSocket.onerror = (error) => {
          if (socket !== newSocket) return;

          console.error("Erreur WebSocket :", error);
        };

        newSocket.onclose = (event) => {
          if (socket === newSocket) {
            socket = null;
          }

          notifyStatus(false);

          console.log(
            "WebSocket fermé :",
            event.code,
            event.reason
          );

          // JWT invalide ou compte non autorisé :
          // ne pas multiplier les tentatives.
          if (event.code === 4401 || event.code === 4403) {
            shouldReconnect = false;
            return;
          }

          scheduleReconnect();
        };

        return newSocket;

      } finally {
        connectionPromise = null;
      }
    })();

    return connectionPromise;
  },

  disconnect() {
    shouldReconnect = false;

    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }

    const currentSocket = socket;
    socket = null;

    if (currentSocket) {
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
    }

    notifyStatus(false);

    console.log("WebSocket global déconnecté.");
  },

  isConnected() {
    return (
      socket !== null &&
      socket.readyState === WebSocket.OPEN
    );
  },

  addNotificationListener(listener) {
    notificationListeners.add(listener);

    return () => {
      notificationListeners.delete(listener);
    };
  },

  addStatusListener(listener) {
    statusListeners.add(listener);

    return () => {
      statusListeners.delete(listener);
    };
  },
};

export default websocketService;
