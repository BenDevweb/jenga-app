
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ParentMessagesScreen from "../screens/parent/messaging/ParentMessagesScreen";
import ConversationDetailScreen from "../screens/parent/messaging/ConversationDetailScreen";
import NewConversationScreen from "../screens/parent/messaging/NewConversationScreen";

const Stack = createNativeStackNavigator();

console.log("ParentMessagesScreen :", typeof ParentMessagesScreen);
console.log("ConversationDetailScreen :", typeof ConversationDetailScreen);
console.log("NewConversationScreen :", typeof NewConversationScreen);

export default function MessageTabNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="ParentMessages"
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen
        name="ParentMessages"
        component={ParentMessagesScreen}
      />

      <Stack.Screen
        name="ConversationDetail"
        component={ConversationDetailScreen}
      />

      <Stack.Screen
        name="NewConversation"
        component={NewConversationScreen}
      />
    </Stack.Navigator>
  );
}