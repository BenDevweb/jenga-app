
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { AppState } from "react-native";
import websocketService from "../services/websocketService";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [connected, setConnected] = useState(
    websocketService.isConnected()
  );

  const [lastEvent, setLastEvent] = useState(null);

  // Connexion explicite après login ou renouvellement du JWT.
  const refreshConnection = useCallback(async () => {
    try {
      await websocketService.refreshConnection();
    } catch (error) {
      console.log(
        "WebSocket : actualisation de la connexion impossible :",
        error.message
      );
    }
  }, []);

  useEffect(() => {
    const unsubscribeNotification =
      websocketService.addNotificationListener((data) => {
        if (!data || typeof data !== "object") return;

        console.log("Événement WebSocket reçu :", data);
        setLastEvent(data);
      });

    const unsubscribeStatus =
      websocketService.addStatusListener(setConnected);

    // Tentative initiale : l'absence de token ne doit pas
    // empêcher une connexion ultérieure après authentification.
    websocketService.connect().catch((error) => {
      console.log(
        "WebSocket : connexion initiale reportée :",
        error.message
      );
    });

    const appStateSubscription = AppState.addEventListener(
      "change",
      (nextAppState) => {
        if (nextAppState === "active") {
          websocketService.connect().catch((error) => {
            console.log(
              "WebSocket : reprise impossible :",
              error.message
            );
          });
        }
      }
    );

    return () => {
      unsubscribeNotification();
      unsubscribeStatus();
      appStateSubscription.remove();

      // Ne pas appeler disconnect() ici :
      // le provider peut être démonté/remonté par la navigation.
    };
  }, []);

  const value = {
    connected,
    lastEvent,
    refreshConnection,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications doit être utilisé dans NotificationProvider."
    );
  }

  return context;
}