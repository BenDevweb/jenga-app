
import React from "react";
import { View, Text } from "react-native";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import {
  Home,
  Users,
  ClipboardCheck,
  MessageCircle,
  UserRound,
} from "lucide-react-native";

import ParentDashboardScreen from "../screens/parent/ParentDashboardScreen";
import ProfileScreen from "../screens/parent/ProfileScreen";
import EditProfileScreen from "../screens/parent/EditProfileScreen";
import SchoolDetailsScreen from "../screens/parent/SchoolDetailsScreen";
import MyChildrenScreen from "../screens/parent/MyChildrenScreen";
import StudentDetailsScreen from "../screens/parent/StudentDetailsScreen";  
import SecurityScreen from "../screens/parent/SecurityScreen";
import SettingsScreen from "../screens/parent/SettingsScreen";
import PrivacyScreen from "../screens/parent/PrivacyScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function PlaceholderScreen({ title }) {
  return (
    <View className="flex-1 items-center justify-center bg-[#F5F7FB]">
      <Text className="text-xl font-bold text-[#173B70]">
        {title}
      </Text>

      <Text className="mt-2 text-gray-500">
        Cette fonctionnalité sera bientôt disponible.
      </Text>
    </View>
  );
}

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
        options={{
          tabBarLabel: "Enfants",
          tabBarIcon: ({ color, size }) => (
            <Users color={color} size={size} />
          ),
        }}
      >
        {() => <PlaceholderScreen title="Mes enfants" />}
      </Tab.Screen>

      <Tab.Screen
        name="Presences"
        options={{
          tabBarLabel: "Présences",
          tabBarIcon: ({ color, size }) => (
            <ClipboardCheck color={color} size={size} />
          ),
        }}
      >
        {() => <PlaceholderScreen title="Suivi des présences" />}
      </Tab.Screen>

      <Tab.Screen
        name="Messages"
        options={{
          tabBarLabel: "Messages",
          tabBarIcon: ({ color, size }) => (
            <MessageCircle color={color} size={size} />
          ),
        }}
      >
        {() => <PlaceholderScreen title="Messagerie" />}
      </Tab.Screen>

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
        name="EditProfile"
        component={EditProfileScreen}
      />

      <Stack.Screen
        name="SchoolDetails"
        component={SchoolDetailsScreen}
      />

      <Stack.Screen
        name="MyChildren"
        component={MyChildrenScreen}
      />
      <Stack.Screen
        name="StudentDetails"
        component={StudentDetailsScreen}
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