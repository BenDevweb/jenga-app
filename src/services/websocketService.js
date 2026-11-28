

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
// TIMERS
// ==========================================================

function clearReconnectTimer() {
  if (reconnectTimer !== null) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

// ==========================================================
// FERMETURE DU SOCKET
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

  try {
    if (
      currentSocket.readyState === WebSocket.OPEN ||
      currentSocket.readyState === WebSocket.CONNECTING
    ) {
      currentSocket.close(1000, reason);
    }
  } catch (error) {
    console.warn(
      "Erreur lors de la fermeture du WebSocket :",
      error.message
    );
  }

  notifyStatus(false);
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

      // Récupérer le JWT.
      const accessToken =
        await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);

      // Vérifier que l'opération est toujours valide.
      if (
        generation !== connectionGeneration ||
        !connectionEnabled
      ) {
        return null;
      }

      if (!accessToken) {
        // Ne pas créer de connexion sans authentification.
        // On ne désactive pas le service : un nouvel appel
        // à connect() après le login pourra fonctionner.
        throw new Error(
          "Aucun access token disponible. Connexion reportée."
        );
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
      // RÉCEPTION DES ÉVÉNEMENTS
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

          console.log(
            "Événement WebSocket reçu :",
            data.category || data.notification_type || data.type
          );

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

        // Ignorer les anciennes connexions.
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

        // Codes personnalisés d'authentification refusée.
        if (
          event.code === 4401 ||
          event.code === 4403
        ) {
          console.warn(
            "WebSocket : authentification refusée. " +
            "Un renouvellement du JWT est nécessaire."
          );

          shouldReconnect = false;
          return;
        }

        // Autres fermetures : reconnexion progressive.
        scheduleReconnect();
      };

      // Le socket est retourné dès sa création.
      // La connexion effective est confirmée par onopen.
      return newSocket;
    })();

    connectionPromise = promise;

    try {
      return await promise;

    } catch (error) {

      if (
        generation === connectionGeneration &&
        connectionEnabled &&
        shouldReconnect &&
        !error.message.includes("Aucun access token disponible")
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
  // RENOUVELLEMENT JWT
  // ========================================================

  async refreshConnection() {

    console.log(
      "WebSocket : renouvellement de la connexion JWT."
    );

    // Réactiver explicitement le service.
    connectionEnabled = true;
    shouldReconnect = true;

    reconnectAttempts = 0;

    clearReconnectTimer();

    // Invalider les anciennes opérations.
    connectionGeneration += 1;
    connectionPromise = null;

    // Fermer l'ancienne connexion.
    closeCurrentSocket("Renouvellement du JWT");

    // Recréer une connexion avec le JWT actuellement
    // enregistré dans SecureStore.
    return websocketService.connect();
  },

  // ========================================================
  // DÉCONNEXION UTILISATEUR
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
  // ABONNEMENT AUX NOTIFICATIONS
  // ========================================================

  addNotificationListener(listener) {

    notificationListeners.add(listener);

    return () => {
      notificationListeners.delete(listener);
    };
  },

  // ========================================================
  // ABONNEMENT À L'ÉTAT DE CONNEXION
  // ========================================================

  addStatusListener(listener) {

    statusListeners.add(listener);

    // Fournir immédiatement l'état actuel.
    try {
      listener(websocketService.isConnected());
    } catch (error) {
      console.error(
        "Erreur initialisation listener WebSocket :",
        error
      );
    }

    return () => {
      statusListeners.delete(listener);
    };
  },
};

export default websocketService;