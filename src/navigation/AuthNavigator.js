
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
import parentService from "../services/parentService";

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

  // ==========================================================
  // RESTAURATION DE SESSION
  // ==========================================================

  const restoreSession = useCallback(async () => {
    setCheckingSession(true);
    setStartupError(false);

    try {
      // 1. Vérifier la présence des jetons locaux.
      const hasToken = await authService.isAuthenticated();

      if (!hasToken) {
        setInitialRoute("Welcome");
        return;
      }

      // 2. Vérifier la validité du compte auprès de Django.
      await authService.getMe();

      // 3. Vérifier l'accès réel au portail parent.
      // Le backend vérifie le profil Parent et les élèves associés.
      await parentService.getDashboard();

      // 4. Accès autorisé.
      // Le rôle professionnel de l'utilisateur n'intervient pas.
      setInitialRoute("Parent");

    } catch (error) {
      const status = error.response?.status;

      console.error(
        "Erreur restauration session :",
        status || error.message
      );

      if (status === 401) {
        // Jeton invalide ou session expirée.
        await authService.clearTokens();
        setInitialRoute("Welcome");

      } else if (status === 403 || status === 404) {
        // Compte authentifié, mais accès parent indisponible.
        // On conserve les jetons : le compte professionnel
        // reste valide et peut être utilisé ailleurs.
        setInitialRoute("Welcome");

      } else {
        // Erreur réseau ou serveur indisponible.
        // On conserve les jetons pour permettre une nouvelle tentative.
        setStartupError(true);
      }

    } finally {
      setCheckingSession(false);
    }
  }, []);

  // ==========================================================
  // INITIALISATION
  // ==========================================================

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  // ==========================================================
  // CONTINUER SANS RESTAURER LA SESSION
  // ==========================================================

  const continueWithoutRestoring = () => {
    setStartupError(false);
    setInitialRoute("Welcome");
  };

  // ==========================================================
  // AFFICHAGE
  // ==========================================================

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