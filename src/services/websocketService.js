
import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "access_token";
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

let socket = null;
let connectionPromise = null;
let reconnectTimer = null;
let reconnectAttempts = 0;

let shouldReconnect = true;
let connectionEnabled = false;
let connectionGeneration = 0;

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

function clearReconnectTimer() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function closeCurrentSocket(reason = "Reconnexion") {
  const currentSocket = socket;

  socket = null;

  if (!currentSocket) return;

  currentSocket.onopen = null;
  currentSocket.onmessage = null;
  currentSocket.onerror = null;
  currentSocket.onclose = null;

  if (
    currentSocket.readyState === WebSocket.OPEN ||
    currentSocket.readyState === WebSocket.CONNECTING
  ) {
    currentSocket.close(1000, reason);
  }
}

function scheduleReconnect() {
  if (
    !connectionEnabled ||
    !shouldReconnect ||
    reconnectTimer
  ) {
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
  // ==========================================================
  // CONNEXION
  // ==========================================================

  async connect() {
    if (
      socket &&
      (
        socket.readyState === WebSocket.OPEN ||
        socket.readyState === WebSocket.CONNECTING
      )
    ) {
      connectionEnabled = true;
      shouldReconnect = true;
      return socket;
    }

    if (connectionPromise) {
      return connectionPromise;
    }

    connectionEnabled = true;
    shouldReconnect = true;

    const generation = ++connectionGeneration;

    const promise = (async () => {
      if (!API_BASE_URL) {
        throw new Error(
          "EXPO_PUBLIC_API_URL n'est pas configurée."
        );
      }

      const accessToken =
        await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);

      // Une déconnexion ou une nouvelle connexion a pu intervenir
      // pendant la lecture du token.
      if (
        generation !== connectionGeneration ||
        !connectionEnabled
      ) {
        return null;
      }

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
        if (
          socket !== newSocket ||
          generation !== connectionGeneration
        ) {
          return;
        }

        reconnectAttempts = 0;

        console.log("WebSocket global connecté.");

        notifyStatus(true);
      };

      newSocket.onmessage = (event) => {
        if (
          socket !== newSocket ||
          generation !== connectionGeneration
        ) {
          return;
        }

        try {
          const data = JSON.parse(event.data);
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

        // Ignorer les événements d'une ancienne connexion.
        if (generation !== connectionGeneration) {
          return;
        }

        notifyStatus(false);

        console.log(
          "WebSocket fermé :",
          event.code,
          event.reason
        );

        if (!connectionEnabled) {
          return;
        }

        // Authentification invalide ou accès refusé.
        // Un refresh HTTP réussi pourra réactiver la connexion.
        if (event.code === 4401 || event.code === 4403) {
          shouldReconnect = false;
          return;
        }

        scheduleReconnect();
      }
      
      return newSocket;
    })();

    connectionPromise = promise;

    try {
      return await promise;
    } finally {
      if (connectionPromise === promise) {
        connectionPromise = null;
      }
    }
  },

  // ==========================================================
  // RECONNEXION APRÈS RENOUVELLEMENT JWT
  // ==========================================================

  async refreshConnection() {
    // Ne jamais réouvrir une connexion après une déconnexion
    // volontaire de l'utilisateur.
    if (!connectionEnabled) {
      return null;
    }

    console.log(
      "WebSocket : renouvellement de la connexion JWT."
    );

    shouldReconnect = true;
    reconnectAttempts = 0;

    clearReconnectTimer();

    // Invalider les anciennes opérations de connexion.
    connectionGeneration += 1;
    connectionPromise = null;

    closeCurrentSocket("Renouvellement du JWT");

    return this.connect();
  },

  // ==========================================================
  // DÉCONNEXION
  // ==========================================================

  disconnect() {
    connectionEnabled = false;
    shouldReconnect = false;

    connectionGeneration += 1;
    connectionPromise = null;

    clearReconnectTimer();

    closeCurrentSocket("Déconnexion utilisateur");

    reconnectAttempts = 0;

    notifyStatus(false);

    console.log("WebSocket global déconnecté.");
  },

  // ==========================================================
  // ÉTAT DE LA CONNEXION
  // ==========================================================

  isConnected() {
    return (
      socket !== null &&
      socket.readyState === WebSocket.OPEN
    );
  },

  // ==========================================================
  // LISTENERS
  // ==========================================================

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