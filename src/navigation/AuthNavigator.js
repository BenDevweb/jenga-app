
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

// ==========================================================
// ÉCRAN DE CHARGEMENT
// ==========================================================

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

// ==========================================================
// ÉCRAN D'ERREUR
// ==========================================================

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

// ==========================================================
// AUTH NAVIGATOR
// ==========================================================

export default function AuthNavigator() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [initialRoute, setInitialRoute] = useState("Welcome");
  const [startupError, setStartupError] = useState(false);

  // ========================================================
  // DÉTERMINER LA DESTINATION UTILISATEUR
  // ========================================================

  const resolveUserRoute = useCallback((user) => {
    if (user?.has_parent_access === true) {
      return "Parent";
    }

    // Les espaces professionnels seront ajoutés ici.
    // Le rôle professionnel reste indépendant de l'accès Parent.
    return "Welcome";
  }, []);

  // ========================================================
  // RESTAURATION DE SESSION
  // ========================================================

  const restoreSession = useCallback(async () => {
    setCheckingSession(true);
    setStartupError(false);

    try {
      // 1. Vérifier la présence des tokens.
      const hasToken = await authService.isAuthenticated();

      if (!hasToken) {
        setInitialRoute("Welcome");
        return;
      }

      // 2. Récupérer le profil connecté.
      const user = await authService.getMe();

      if (!user || !user.id) {
        throw new Error(
          "Le serveur n'a pas retourné un profil utilisateur valide."
        );
      }

      // 3. Déterminer la destination.
      const destination = resolveUserRoute(user);

      console.log("Session restaurée :", {
        userId: user.id,
        role: user.role,
        hasParentAccess: user.has_parent_access,
        destination,
      });

      setInitialRoute(destination);

    } catch (error) {
      const status = error.response?.status;

      console.error(
        "Erreur restauration session :",
        status || error.message,
        error.response?.data || ""
      );

      if (status === 401) {
        // JWT invalide ou session expirée.
        await authService.clearTokens();

        setInitialRoute("Welcome");

      } else if (status === 403) {
        // Un 403 ne signifie pas que le JWT est expiré.
        // On conserve les tokens.
        setInitialRoute("Welcome");

      } else {
        // Erreur réseau ou serveur indisponible.
        // Les tokens sont conservés.
        setStartupError(true);
      }

    } finally {
      setCheckingSession(false);
    }
  }, [resolveUserRoute]);

  // ========================================================
  // INITIALISATION
  // ========================================================

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  // ========================================================
  // CONTINUER VERS L'ACCUEIL
  // ========================================================

  const continueWithoutRestoring = async () => {
    setStartupError(false);
    setInitialRoute("Welcome");
  };

  // ========================================================
  // AFFICHAGE
  // ========================================================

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
      key={initialRoute}
      initialRouteName={initialRoute}
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen
        name="Welcome"
        component={WelcomeScreen}
      />

      <Stack.Screen
        name="Login"
        component={LoginScreen}
      />

      <Stack.Screen
        name="Parent"
        component={ParentTabNavigator}
      />
    </Stack.Navigator>
  );
}
