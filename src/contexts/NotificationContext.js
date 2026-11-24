
import React, {
  createContext,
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

  useEffect(() => {
    // Écouter les événements reçus par la connexion globale.
    const unsubscribeNotification =
      websocketService.addNotificationListener((data) => {
        setLastEvent(data);
      });

    // Suivre l'état de la connexion.
    const unsubscribeStatus =
      websocketService.addStatusListener(setConnected);

    // Restaurer la connexion si un token existe déjà.
    websocketService.connect().catch((error) => {
      console.log(
        "WebSocket : connexion initiale indisponible :",
        error.message
      );
    });

    // Reconnecter lorsque l'application revient au premier plan.
    const appStateSubscription = AppState.addEventListener(
      "change",
      (nextAppState) => {
        if (nextAppState === "active") {
          websocketService.connect().catch((error) => {
            console.log(
              "WebSocket : reconnexion impossible :",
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
    };
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        connected,
        lastEvent,
      }}
    >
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
