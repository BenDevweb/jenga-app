
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Switch,
  Alert,
} from "react-native";
import {
  ArrowLeft,
  Bell,
  CalendarCheck,
  BookOpen,
  Megaphone,
  Globe,
  ChevronRight,
  Settings,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function SettingSwitch({ icon: Icon, title, description, value, onToggle }) {
  return (
    <View className="flex-row items-center border-b border-[#F0F2F5] py-4">
      <View className="h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
        <Icon size={20} color="#173B70" />
      </View>

      <View className="ml-3 flex-1">
        <Text className="text-sm font-bold text-[#182B49]">{title}</Text>
        <Text className="mt-1 text-xs leading-4 text-gray-500">
          {description}
        </Text>
      </View>

      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: "#CBD5E1", true: "#A7C5EF" }}
        thumbColor={value ? "#173B70" : "#F8FAFC"}
      />
    </View>
  );
}

export default function SettingsScreen({ navigation }) {
  const [generalNotifications, setGeneralNotifications] = useState(true);
  const [attendanceNotifications, setAttendanceNotifications] = useState(true);
  const [resultNotifications, setResultNotifications] = useState(true);
  const [announcementNotifications, setAnnouncementNotifications] = useState(true);
  const [language, setLanguage] = useState("Français");

  const chooseLanguage = () => {
    Alert.alert("Langue de l'application", "Choisissez votre langue.", [
      {
        text: "Français",
        onPress: () => setLanguage("Français"),
      },
      {
        text: "English",
        onPress: () => setLanguage("English"),
      },
      {
        text: "Annuler",
        style: "cancel",
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]" edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 35 }}
      >
        <View className="flex-row items-center px-5 pb-5 pt-3">
          <Pressable
            onPress={() => navigation.goBack()}
            className="mr-4 h-11 w-11 items-center justify-center rounded-xl bg-white"
          >
            <ArrowLeft size={22} color="#173B70" />
          </Pressable>

          <View>
            <Text className="text-xl font-extrabold text-[#173B70]">
              Paramètres
            </Text>
            <Text className="mt-1 text-xs text-gray-500">
              Personnalisez votre application
            </Text>
          </View>
        </View>

        <View className="mx-5 mb-5 rounded-3xl bg-[#173B70] p-5">
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <Settings size={29} color="#F4B942" />
          </View>

          <Text className="mt-4 text-lg font-extrabold text-white">
            Vos préférences
          </Text>

          <Text className="mt-2 text-sm leading-5 text-blue-100">
            Configurez les notifications et la langue de votre espace parent.
          </Text>
        </View>

        <View className="mx-5 mb-5 rounded-2xl border border-[#E5EAF1] bg-white p-5">
          <View className="mb-2 flex-row items-center">
            <Bell size={19} color="#173B70" />
            <Text className="ml-2 text-base font-extrabold text-[#182B49]">
              Notifications
            </Text>
          </View>

          <SettingSwitch
            icon={Bell}
            title="Notifications générales"
            description="Recevoir les informations importantes de l'école"
            value={generalNotifications}
            onToggle={setGeneralNotifications}
          />

          <SettingSwitch
            icon={CalendarCheck}
            title="Présences et absences"
            description="Être informé des présences de vos enfants"
            value={attendanceNotifications}
            onToggle={setAttendanceNotifications}
          />

          <SettingSwitch
            icon={BookOpen}
            title="Résultats scolaires"
            description="Recevoir les notes et bulletins scolaires"
            value={resultNotifications}
            onToggle={setResultNotifications}
          />

          <SettingSwitch
            icon={Megaphone}
            title="Annonces de l'école"
            description="Recevoir les communications de l'établissement"
            value={announcementNotifications}
            onToggle={setAnnouncementNotifications}
          />
        </View>

        <View className="mx-5 rounded-2xl border border-[#E5EAF1] bg-white p-5">
          <View className="mb-4 flex-row items-center">
            <Globe size={19} color="#173B70" />
            <Text className="ml-2 text-base font-extrabold text-[#182B49]">
              Langue
            </Text>
          </View>

          <Pressable
            onPress={chooseLanguage}
            className="flex-row items-center justify-between rounded-xl bg-[#F5F7FB] p-4"
          >
            <View>
              <Text className="text-sm font-bold text-[#182B49]">
                Langue de l'application
              </Text>
              <Text className="mt-1 text-xs text-gray-500">
                {language}
              </Text>
            </View>

            <ChevronRight size={19} color="#718096" />
          </Pressable>
        </View>

        <Text className="mx-8 mt-5 text-center text-xs leading-5 text-gray-400">
          Ces préférences sont actuellement conservées uniquement pendant
          l'utilisation de cette session de démonstration.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
