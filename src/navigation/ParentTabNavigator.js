import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Écrans parent
import ParentDashboardScreen from "../screens/parent/ParentDashboardScreen";
import MyChildrenScreen from "../screens/parent/MyChildrenScreen";
import PresencesScreen from "../screens/parent/PresencesScreen";
import AnnouncementsScreen from "../screens/parent/AnnouncementsScreen";
import ProfileScreen from "../screens/parent/ProfileScreen";
import AttendanceJustificationScreen from "../screens/parent/AttendanceJustificationScreen";

// Autres écrans
// Conserve ici les imports de tes écrans existants :
// NotificationsScreen, StudentDetailsScreen, etc.

// Navigateur Messages
import MessageTabNavigator from "./MessageTabNavigator";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function ParentTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Accueil"
        component={ParentDashboardScreen}
      />

      <Tab.Screen
        name="Enfants"
        component={MyChildrenScreen}
      />

      <Tab.Screen
        name="Presences"
        component={PresencesScreen}
      />

      <Tab.Screen
        name="Messages"
        component={MessageTabNavigator}
      />

      <Tab.Screen
        name="Annonces"
        component={AnnouncementsScreen}
      />

      <Tab.Screen
        name="Profil"
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
}

export default function ParentTabNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      {/* Navigation principale avec les onglets */}
      <Stack.Screen
        name="ParentTabs"
        component={ParentTabs}
      />

      {/* Justification d'une absence : écran secondaire */}
      <Stack.Screen
        name="AttendanceJustification"
        component={AttendanceJustificationScreen}
      />

      {/* Conserve ici les autres Stack.Screen déjà présents */}
    </Stack.Navigator>
  );
}