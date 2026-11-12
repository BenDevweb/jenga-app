
import React from "react";
import { View, Text } from "react-native";

import {
  createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";

import {
  createNativeStackNavigator,
} from "@react-navigation/native-stack";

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

// Dashboard et navigation principale
import ParentDashboardScreen from "../screens/parent/ParentDashboardScreen";
import MyChildrenScreen from "../screens/parent/MyChildrenScreen";
import PresencesScreen from "../screens/parent/PresencesScreen";
import AnnouncementsScreen from "../screens/parent/AnnouncementsScreen";
import AnnouncementDetailsScreen from "../screens/parent/AnnouncementDetailsScreen";
import ProfileScreen from "../screens/parent/ProfileScreen";

// Détails et gestion du profil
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
// PLACEHOLDER - FUTURES FONCTIONNALITÉS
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
  return (
    <Tab.Navigator
      initialRouteName="Accueil"
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: "#173B70",
        tabBarInactiveTintColor: "#94A3B8",

        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: "#E5EAF1",
          backgroundColor: "#FFFFFF",
          elevation: 8,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
      }}
    >

      {/* ==================================================
          1. ACCUEIL
      ================================================== */}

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

      {/* ==================================================
          2. MES ENFANTS
      ================================================== */}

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

      {/* ==================================================
          3. PRÉSENCES
      ================================================== */}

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

      {/* ==================================================
          4. MESSAGERIE
      ================================================== */}

      <Tab.Screen
        name="Messages"
        options={{
          tabBarLabel: "Messages",

          tabBarIcon: ({ color, size }) => (
            <MessageCircle color={color} size={size} />
          ),
        }}
      >
        {() => (
          <PlaceholderScreen title="Messagerie" />
        )}
      </Tab.Screen>

      {/* ==================================================
          5. ANNONCES SCOLAIRES
      ================================================== */}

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

      {/* ==================================================
          6. PROFIL PARENT
      ================================================== */}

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

      {/* ==================================================
          NAVIGATION PRINCIPALE
      ================================================== */}

      <Stack.Screen
        name="ParentTabs"
        component={ParentTabs}
      />

      {/* ==================================================
          DÉTAILS D'UN ÉLÈVE
      ================================================== */}

      <Stack.Screen
        name="StudentDetails"
        component={StudentDetailsScreen}
        options={{
          headerShown: false,
        }}
      />

      {/* ==================================================
          DÉTAIL D'UNE ANNONCE
      ================================================== */}

      <Stack.Screen
        name="AnnouncementDetails"
        component={AnnouncementDetailsScreen}
        options={{
          headerShown: false,
        }}
      />

      {/* ==================================================
          GESTION DU PROFIL
      ================================================== */}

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
