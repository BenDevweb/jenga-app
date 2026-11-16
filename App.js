
import React, { useEffect, useCallback } from "react";
import "./global.css";

import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import AuthNavigator from "./src/navigation/AuthNavigator";

import { navigationRef } from "./src/services/navigationService";
import expoPushService from "./src/services/expoPushService";
import pendingNotificationService from "./src/services/pendingNotificationService";
import notificationNavigationService from "./src/services/notificationNavigationService";

export default function App() {

  // ----------------------------------------------------------
  // TRAITEMENT D'UNE NOTIFICATION CLIQUEE
  // ----------------------------------------------------------

  const handleNotificationResponse = useCallback(
    async (response) => {
      try {
        const saved =
          await pendingNotificationService.saveResponse(response);

        if (saved) {
          await notificationNavigationService.processPendingNotification();
        }
      } catch (error) {
        console.error(
          "Erreur traitement réponse Push :",
          error
        );
      }
    },
    []
  );

  // ----------------------------------------------------------
  // INITIALISATION DES LISTENERS PUSH
  // ----------------------------------------------------------

  useEffect(() => {
    const subscription =
      expoPushService.addNotificationResponseListener(
        handleNotificationResponse
      );

    expoPushService
      .getLastNotificationResponse()
      .then((response) => {
        if (response) {
          handleNotificationResponse(response);
        }
      })
      .catch((error) => {
        console.error(
          "Erreur récupération dernière notification :",
          error
        );
      });

    return () => {
      subscription.remove();
    };
  }, [handleNotificationResponse]);

  // ----------------------------------------------------------
  // NAVIGATION PRETE
  // ----------------------------------------------------------

  const handleNavigationReady = useCallback(() => {
    notificationNavigationService.processPendingNotification();
  }, []);

  const handleNavigationStateChange = useCallback(() => {
    notificationNavigationService.processPendingNotification();
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer
        ref={navigationRef}
        onReady={handleNavigationReady}
        onStateChange={handleNavigationStateChange}
      >
        <AuthNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}