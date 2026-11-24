
import React, { useEffect, useCallback } from "react";
import "./global.css";

import * as Notifications from "expo-notifications";

import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import AuthNavigator from "./src/navigation/AuthNavigator";

import { navigationRef } from "./src/services/navigationService";
import expoPushService from "./src/services/expoPushService";
import pendingNotificationService from "./src/services/pendingNotificationService";
import notificationNavigationService from "./src/services/notificationNavigationService";

import {
  NotificationProvider,
} from "./src/contexts/NotificationContext";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function App() {
  const handleNotificationResponse = useCallback(
    async (response) => {
      const saved =
        await pendingNotificationService.saveResponse(response);

      if (saved) {
        await notificationNavigationService.processPendingNotification();
      }
    },
    []
  );

  useEffect(() => {
    const subscription =
      expoPushService.addNotificationResponseListener(
        handleNotificationResponse
      );

    expoPushService.getLastNotificationResponse()
      .then(async (response) => {
        if (response) {
          await handleNotificationResponse(response);
        }
      })
      .catch((error) => {
        console.log(
          "Erreur récupération dernière notification Push :",
          error
        );
      });

    return () => subscription.remove();
  }, [handleNotificationResponse]);

  const handleNavigationReady = useCallback(() => {
    notificationNavigationService.processPendingNotification();
  }, []);

  const handleNavigationStateChange = useCallback(() => {
    notificationNavigationService.processPendingNotification();
  }, []);

  return (
    <SafeAreaProvider>
      <NotificationProvider>
        <NavigationContainer
          ref={navigationRef}
          onReady={handleNavigationReady}
          onStateChange={handleNavigationStateChange}
        >
          <AuthNavigator />
        </NavigationContainer>
      </NotificationProvider>
    </SafeAreaProvider>
  );
}