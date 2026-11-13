
import React from "react";
import { View, Text } from "react-native";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  Home,
  Users,
  ClipboardCheck,
  MessageCircle,
  UserRound,
  Megaphone,
} from "lucide-react-native";

// ======================================================
// SCREENS - PARENT
// ======================================================

import ParentDashboardScreen from "../screens/parent/ParentDashboardScreen";
import MyChildrenScreen from "../screens/parent/MyChildrenScreen";
import PresencesScreen from "../screens/parent/PresencesScreen";
import AnnouncementsScreen from "../screens/parent/AnnouncementsScreen";
import AnnouncementDetailsScreen from "../screens/parent/AnnouncementDetailsScreen";
import ProfileScreen from "../screens/parent/ProfileScreen";
import NotificationsScreen from "../shared/NotificationsScreen";
import MessageTabNavigator from "./MessageTabNavigator";

import StudentDetailsScreen from "../screens/parent/StudentDetailsScreen";
import EditProfileScreen from "../screens/parent/EditProfileScreen";
import SchoolDetailsScreen from "../screens/parent/SchoolDetailsScreen";
import SecurityScreen from "../screens/parent/SecurityScreen";
import SettingsScreen from "../screens/parent/SettingsScreen";
import PrivacyScreen from "../screens/parent/PrivacyScreen";

// ======================================================
// NAVIGATORS
// ======================================================

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// ======================================================
// PLACEHOLDER
// ======================================================

function PlaceholderScreen({ title }) {
  return (
    <View className="flex-1 items-center justify-center bg-[#F5F7FB] px-6">
      <Text className="text-xl font-bold text-[#173B70]">
        {title}
      </Text>

      <Text className="mt-2 text-center text-gray-500">
        Cette fonctionnalité sera bientôt disponible.
      </Text>
    </View>
  );
}

// ======================================================
// BOTTOM TAB NAVIGATOR
// ======================================================

function ParentTabs() {
  const insets = useSafeAreaInsets();

  const bottomInset = Math.max(insets.bottom, 0);
  const baseTabHeight = 62;

  return (
    <Tab.Navigator
      initialRouteName="Accueil"
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: "#173B70",
        tabBarInactiveTintColor: "#94A3B8",

        tabBarStyle: {
          height: baseTabHeight + bottomInset,
          paddingBottom: bottomInset + 4,
          paddingTop: 6,

          borderTopWidth: 1,
          borderTopColor: "#E5EAF1",

          backgroundColor: "#FFFFFF",
          elevation: 8,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginBottom: 2,
        },

        tabBarIconStyle: {
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="Accueil"
        component={ParentDashboardScreen}
        options={{
          tabBarLabel: "Accueil",
          tabBarIcon: ({ color, size }) => (
            <Home color={color} size={size} />
          ),
        }}
      />

      <Tab.Screen
        name="Enfants"
        component={MyChildrenScreen}
        options={{
          tabBarLabel: "Enfants",
          tabBarIcon: ({ color, size }) => (
            <Users color={color} size={size} />
          ),
        }}
      />

      <Tab.Screen
        name="Presences"
        component={PresencesScreen}
        options={{
          tabBarLabel: "Présences",
          tabBarIcon: ({ color, size }) => (
            <ClipboardCheck color={color} size={size} />
          ),
        }}
      />

      <Tab.Screen
        name="Messages"
        component={MessageTabNavigator}
        options={{
          tabBarLabel: "Messages",
          tabBarIcon: ({ color, size }) => (
            <MessageCircle color={color} size={size} />
          ),
        }}
      />

      <Tab.Screen
        name="Annonces"
        component={AnnouncementsScreen}
        options={{
          tabBarLabel: "Annonces",
          tabBarIcon: ({ color, size }) => (
            <Megaphone color={color} size={size} />
          ),
        }}
      />

      <Tab.Screen
        name="Profil"
        component={ProfileScreen}
        options={{
          tabBarLabel: "Profil",
          tabBarIcon: ({ color, size }) => (
            <UserRound color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// ======================================================
// PARENT STACK NAVIGATOR
// ======================================================

export default function ParentTabNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen
        name="ParentTabs"
        component={ParentTabs}
      />

      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
      />

      <Stack.Screen
        name="StudentDetails"
        component={StudentDetailsScreen}
      />

      <Stack.Screen
        name="AnnouncementDetails"
        component={AnnouncementDetailsScreen}
      />

      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
      />

      <Stack.Screen
        name="SchoolDetails"
        component={SchoolDetailsScreen}
      />

      <Stack.Screen
        name="Security"
        component={SecurityScreen}
      />

      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
      />

      <Stack.Screen
        name="Privacy"
        component={PrivacyScreen}
      />
    </Stack.Navigator>
  );
}