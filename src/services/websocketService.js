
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
const INITIAL_RECONNECT_DELAY = 2000;

// ==========================================================
// NOTIFICATIONS ET ÉTAT
// ==========================================================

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

// ==========================================================
// GESTION DES TIMERS
// ==========================================================

function clearReconnectTimer() {
  if (reconnectTimer !== null) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

// ==========================================================
// FERMETURE D'UNE CONNEXION
// ==========================================================

function closeCurrentSocket(reason = "Reconnexion") {
  const currentSocket = socket;

  socket = null;

  if (!currentSocket) return;

  // Neutraliser les événements de l'ancienne connexion.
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

// ==========================================================
// RECONNEXION AUTOMATIQUE
// ==========================================================

function scheduleReconnect() {
  if (
    !connectionEnabled ||
    !shouldReconnect ||
    reconnectTimer !== null
  ) {
    return;
  }

  const delay = Math.min(
    INITIAL_RECONNECT_DELAY * Math.pow(2, reconnectAttempts),
    MAX_RECONNECT_DELAY
  );

  reconnectAttempts += 1;

  console.log(
    `WebSocket : nouvelle tentative dans ${delay / 1000}s`
  );

  reconnectTimer = setTimeout(async () => {
    reconnectTimer = null;

    if (!connectionEnabled || !shouldReconnect) {
      return;
    }

    try {
      await websocketService.connect();
    } catch (error) {
      console.warn(
        "WebSocket : échec de reconnexion :",
        error.message
      );
    }
  }, delay);
}

// ==========================================================
// SERVICE WEBSOCKET
// ==========================================================

const websocketService = {

  // ========================================================
  // CONNEXION
  // ========================================================

  async connect() {
    // Une connexion est déjà ouverte ou en cours.
    if (
      socket &&
      (
        socket.readyState === WebSocket.OPEN ||
        socket.readyState === WebSocket.CONNECTING
      )
    ) {
      connectionEnabled = true;
      shouldReconnect = true;

      clearReconnectTimer();

      return socket;
    }

    // Une opération de connexion est déjà en cours.
    if (connectionPromise) {
      return connectionPromise;
    }

    connectionEnabled = true;
    shouldReconnect = true;

    clearReconnectTimer();

    const generation = ++connectionGeneration;

    const promise = (async () => {
      if (!API_BASE_URL) {
        throw new Error(
          "EXPO_PUBLIC_API_URL n'est pas configurée."
        );
      }

      const accessToken =
        await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);

      // Vérifier que cette opération est toujours valide.
      if (
        generation !== connectionGeneration ||
        !connectionEnabled
      ) {
        return null;
      }

      if (!accessToken) {
        // Aucun token : ne pas maintenir un état de connexion
        // artificiellement actif.
        connectionEnabled = false;
        shouldReconnect = false;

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

      // ------------------------------------------------------
      // CONNEXION ÉTABLIE
      // ------------------------------------------------------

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

      // ------------------------------------------------------
      // RÉCEPTION DES MESSAGES
      // ------------------------------------------------------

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

      // ------------------------------------------------------
      // ERREUR
      // ------------------------------------------------------

      newSocket.onerror = (error) => {
        if (
          socket !== newSocket ||
          generation !== connectionGeneration
        ) {
          return;
        }

        console.error("Erreur WebSocket :", error);
      };

      // ------------------------------------------------------
      // FERMETURE
      // ------------------------------------------------------

      newSocket.onclose = (event) => {
        if (socket === newSocket) {
          socket = null;
        }

        // Ignorer les événements des anciennes connexions.
        if (generation !== connectionGeneration) {
          return;
        }

        notifyStatus(false);

        console.log(
          "WebSocket fermé :",
          event.code,
          event.reason
        );

        if (!connectionEnabled || !shouldReconnect) {
          return;
        }

        // JWT invalide ou accès refusé par le serveur.
        // Le renouvellement HTTP pourra réactiver la connexion.
        if (
          event.code === 4401 ||
          event.code === 4403
        ) {
          shouldReconnect = false;
          return;
        }

        scheduleReconnect();
      };

      // Attention : cette opération retourne le socket
      // dès sa création, pas après son événement onopen.
      return newSocket;
    })();

    connectionPromise = promise;

    try {
      return await promise;
    } catch (error) {
      // Une erreur de construction ou de configuration
      // peut nécessiter une nouvelle tentative.
      if (
        generation === connectionGeneration &&
        connectionEnabled &&
        shouldReconnect &&
        error.message !== "Aucun access token disponible."
      ) {
        scheduleReconnect();
      }

      throw error;
    } finally {
      if (connectionPromise === promise) {
        connectionPromise = null;
      }
    }
  },

  // ========================================================
  // RECONNEXION APRÈS RENOUVELLEMENT JWT
  // ========================================================

  async refreshConnection() {
    // Ne jamais reconnecter après un logout volontaire.
    if (!connectionEnabled) {
      return null;
    }

    console.log(
      "WebSocket : renouvellement de la connexion JWT."
    );

    shouldReconnect = true;
    reconnectAttempts = 0;

    clearReconnectTimer();

    // Invalider les anciennes opérations.
    connectionGeneration += 1;
    connectionPromise = null;

    // Fermer l'ancien socket.
    closeCurrentSocket("Renouvellement du JWT");

    // Ouvrir une nouvelle connexion avec le nouveau JWT.
    return websocketService.connect();
  },

  // ========================================================
  // DÉCONNEXION
  // ========================================================

  disconnect() {
    connectionEnabled = false;
    shouldReconnect = false;

    // Invalider les opérations précédentes.
    connectionGeneration += 1;
    connectionPromise = null;

    clearReconnectTimer();

    closeCurrentSocket("Déconnexion utilisateur");

    reconnectAttempts = 0;

    notifyStatus(false);

    console.log("WebSocket global déconnecté.");
  },

  // ========================================================
  // ÉTAT DE CONNEXION
  // ========================================================

  isConnected() {
    return (
      socket !== null &&
      socket.readyState === WebSocket.OPEN
    );
  },

  isConnecting() {
    return (
      socket !== null &&
      socket.readyState === WebSocket.CONNECTING
    );
  },

  // ========================================================
  // LISTENERS NOTIFICATIONS
  // ========================================================

  addNotificationListener(listener) {
    notificationListeners.add(listener);

    return () => {
      notificationListeners.delete(listener);
    };
  },

  // ========================================================
  // LISTENERS ÉTAT
  // ========================================================

  addStatusListener(listener) {
    statusListeners.add(listener);

    return () => {
      statusListeners.delete(listener);
    };
  },
};

export default websocketService;