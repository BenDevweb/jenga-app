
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
import PresencesScreen from "../screens/parent/PresencesScreen";
import AnnouncementsScreen from "../screens/parent/AnnouncementsScreen";
import ProfileScreen from "../screens/parent/ProfileScreen";
import AttendanceJustificationScreen from "../screens/parent/AttendanceJustificationScreen";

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
  primary: "#2E7D32",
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

        // Couleurs
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.inactive,

        tabBarShowLabel: true,

        // Labels
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
          marginTop: 2,
        },

        // Barre adaptative Android / iOS
        tabBarStyle: {
          height: 58 + bottomInset,
          paddingTop: 7,
          paddingBottom: bottomInset,
          backgroundColor: COLORS.background,
          borderTopWidth: 0.7,
          borderTopColor: COLORS.border,
          elevation: 10,
        },

        // Icônes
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

        // Suppression de l'effet bleu natif Android
        tabBarButton: (props) => {
          const { children, style, onPress, onLongPress, accessibilityState, accessibilityLabel, testID } = props;

          return (
            <React.Fragment>
              {/*
                Le bouton natif de React Navigation
                conserve son comportement d'accessibilité.
              */}
              <TabButton
                style={style}
                onPress={onPress}
                onLongPress={onLongPress}
                accessibilityState={accessibilityState}
                accessibilityLabel={accessibilityLabel}
                testID={testID}
              >
                {children}
              </TabButton>
            </React.Fragment>
          );
        },

      })}
    >
      <Tab.Screen name="Accueil" component={ParentDashboardScreen} />
      <Tab.Screen name="Enfants" component={MyChildrenScreen} />
      <Tab.Screen name="Presences" component={PresencesScreen} />
      <Tab.Screen name="Messages" component={MessageTabNavigator} />
      <Tab.Screen name="Annonces" component={AnnouncementsScreen} />
      <Tab.Screen name="Profil" component={ProfileScreen} />

    </Tab.Navigator>
  );
}

// ============================================================
// BOUTON PERSONNALISÉ
// ============================================================

import {
  Pressable,
} from "react-native";

function TabButton({
  children,
  style,
  onPress,
  onLongPress,
  accessibilityState,
  accessibilityLabel,
  testID,
}) {
  const focused = accessibilityState?.selected;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      android_ripple={{
        color: "rgba(46, 125, 50, 0.12)",
        borderless: false,
      }}
      style={[
        style,
        {
          backgroundColor: focused
            ? COLORS.activeBackground
            : "transparent",
        },
      ]}
    >
      {children}
    </Pressable>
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
