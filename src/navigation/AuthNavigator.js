
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  Pressable,
} from "react-native";

import { createNativeStackNavigator } from "@react-navigation/native-stack";

import WelcomeScreen from "../screens/auth/WelcomeScreen";
import LoginScreen from "../screens/auth/LoginScreen";
import ParentTabNavigator from "./ParentTabNavigator";

import authService from "../services/authService";

const Stack = createNativeStackNavigator();

function SessionLoadingScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-[#F5F7FB]">
      <ActivityIndicator size="large" color="#173B70" />
      <Text className="mt-4 text-sm text-gray-500">
        Vérification de votre session...
      </Text>
    </View>
  );
}

function SessionErrorScreen({ onRetry, onContinue }) {
  return (
    <View className="flex-1 items-center justify-center bg-[#F5F7FB] px-6">
      <Text className="text-lg font-bold text-[#173B70]">
        Connexion au serveur impossible
      </Text>

      <Text className="mt-3 text-center text-sm text-gray-500">
        Nous n'avons pas pu vérifier votre session.
        Vérifiez votre connexion Internet puis réessayez.
      </Text>

      <Pressable
        onPress={onRetry}
        className="mt-6 rounded-xl bg-[#173B70] px-6 py-3"
      >
        <Text className="font-semibold text-white">
          Réessayer
        </Text>
      </Pressable>

      <Pressable onPress={onContinue} className="mt-4">
        <Text className="font-semibold text-[#173B70]">
          Continuer vers l'accueil
        </Text>
      </Pressable>
    </View>
  );
}

export default function AuthNavigator() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [initialRoute, setInitialRoute] = useState("Welcome");
  const [startupError, setStartupError] = useState(false);

  const restoreSession = useCallback(async () => {
    setCheckingSession(true);
    setStartupError(false);

    try {
      const hasToken = await authService.isAuthenticated();

      if (!hasToken) {
        setInitialRoute("Welcome");
        return;
      }

      const user = await authService.getMe();

      if (user?.role === "parent") {
        setInitialRoute("Parent");
      } else {
        // Compte valide, mais rôle non pris en charge
        // par cette application mobile.
        setInitialRoute("Welcome");
      }

    } catch (error) {
      const status = error.response?.status;

      console.error(
        "Erreur restauration session :",
        status || error.message
      );

      if (status === 401 || status === 403) {
        // Session rejetée par Django.
        await authService.clearTokens();
        setInitialRoute("Welcome");
      } else {
        // Erreur réseau ou serveur indisponible.
        // On conserve les tokens locaux.
        setStartupError(true);
      }

    } finally {
      setCheckingSession(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const continueWithoutRestoring = () => {
    setStartupError(false);
    setInitialRoute("Welcome");
  };

  if (checkingSession) {
    return <SessionLoadingScreen />;
  }

  if (startupError) {
    return (
      <SessionErrorScreen
        onRetry={restoreSession}
        onContinue={continueWithoutRestoring}
      />
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Parent" component={ParentTabNavigator} />
    </Stack.Navigator>
  );
}