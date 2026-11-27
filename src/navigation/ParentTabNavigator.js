import React from "react";

import {
  createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";

import {
  createNativeStackNavigator,
} from "@react-navigation/native-stack";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  House,
  Users,
  CalendarCheck,
  MessagesSquare,
  Megaphone,
  UserRound,
} from "lucide-react-native";

// ============================================================
// ÉCRANS PARENT
// ============================================================

import EditProfileScreen from "../screens/parent/EditProfileScreen";
import ParentDashboardScreen from "../screens/parent/ParentDashboardScreen";
import MyChildrenScreen from "../screens/parent/MyChildrenScreen";
import StudentDetailsScreen from "../screens/parent/StudentDetailsScreen";
import PresencesScreen from "../screens/parent/PresencesScreen";
import AnnouncementsScreen from "../screens/parent/AnnouncementsScreen";
import ProfileScreen from "../screens/parent/ProfileScreen";
import AttendanceJustificationScreen from "../screens/parent/AttendanceJustificationScreen";

// ============================================================
// ÉCRAN NOTIFICATIONS
// ============================================================

import NotificationsScreen from "../shared/NotificationsScreen";

// ============================================================
// NAVIGATEUR MESSAGES
// ============================================================

import MessageTabNavigator from "./MessageTabNavigator";

// ============================================================
// NAVIGATEURS
// ============================================================

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// ============================================================
// COULEURS JENGA
// ============================================================

const COLORS = {
  primary: "#173B70",
  inactive: "#9CA3AF",
  background: "#FFFFFF",
  activeBackground: "#E8F5E9",
  border: "#E5E7EB",
};

// ============================================================
// CONFIGURATION DES ICÔNES
// ============================================================

const TAB_ICONS = {
  Accueil: House,
  Enfants: Users,
  Presences: CalendarCheck,
  Messages: MessagesSquare,
  Annonces: Megaphone,
  Profil: UserRound,
};

// ============================================================
// ONGLETS PARENT
// ============================================================

function ParentTabs() {
  const insets = useSafeAreaInsets();

  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        // Couleurs des onglets
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.inactive,

        tabBarShowLabel: true,

        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
          marginTop: 2,
        },

        
        // Style général de la barre
        tabBarStyle: {
          height: 58 + bottomInset,
          paddingTop: 7,
          paddingBottom: bottomInset,
          backgroundColor: COLORS.background,
          borderTopWidth: 0.7,
          borderTopColor: COLORS.border,
          elevation: 10,
        },

        // Icônes des onglets
        tabBarIcon: ({ focused, color, size }) => {
          const Icon = TAB_ICONS[route.name];

          if (!Icon) return null;

          return (
            <Icon
              size={size}
              color={color}
              strokeWidth={focused ? 2.5 : 1.8}
            />
          );
        },
      })}
    >
      {/* Accueil */}
      <Tab.Screen
        name="Accueil"
        component={ParentDashboardScreen}
      />

      {/* Enfants */}
      <Tab.Screen
        name="Enfants"
        component={MyChildrenScreen}
      />

      {/* Présences */}
      <Tab.Screen
        name="Presences"
        component={PresencesScreen}
      />

      {/* Messages */}
      <Tab.Screen
        name="Messages"
        component={MessageTabNavigator}
      />

      {/* Annonces */}
      <Tab.Screen
        name="Annonces"
        component={AnnouncementsScreen}
      />

      {/* Profil */}
      <Tab.Screen
        name="Profil"
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
}

// ============================================================
// STACK PARENT
// ============================================================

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

      {/* Notifications */}
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
      />

      {/* Fiche détaillée d'un élève */}
      <Stack.Screen
        name="StudentDetails"
        component={StudentDetailsScreen}
      />

      {/* Modification du profil parent */}
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
      />

      {/* Justification d'une absence */}
      <Stack.Screen
        name="AttendanceJustification"
        component={AttendanceJustificationScreen}
      />
    </Stack.Navigator>
  );
}
