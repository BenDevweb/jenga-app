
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
  ShieldCheck,
  UserRound,
  Users,
  Eye,
  FileText,
  LockKeyhole,
  ChevronRight,
  Info,
  Trash2,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function PrivacySwitch({ icon: Icon, title, description, value, onToggle }) {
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

export default function PrivacyScreen({ navigation }) {
  const [profileVisibility, setProfileVisibility] = useState(false);
  const [studentInformation, setStudentInformation] = useState(true);
  const [usageAnalytics, setUsageAnalytics] = useState(false);

  const showPolicy = () => {
    Alert.alert(
      "Politique de confidentialité",
      "Cette rubrique présentera les informations sur la collecte, l'utilisation, la conservation et la protection des données personnelles des parents et des élèves."
    );
  };

  const showTerms = () => {
    Alert.alert(
      "Conditions d'utilisation",
      "Les conditions d'utilisation de JengaSchoolApp seront accessibles dans cette rubrique."
    );
  };

  const requestDeletion = () => {
    Alert.alert(
      "Demande de suppression",
      "Pour protéger votre compte et les données scolaires de vos enfants, veuillez contacter l'administration de votre établissement pour effectuer une demande officielle.",
      [
        { text: "Annuler", style: "cancel" },
        { text: "Compris", style: "default" },
      ]
    );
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
              Confidentialité
            </Text>
            <Text className="mt-1 text-xs text-gray-500">
              Gérez vos données personnelles
            </Text>
          </View>
        </View>

        <View className="mx-5 mb-5 rounded-3xl bg-[#173B70] p-5">
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <ShieldCheck size={30} color="#F4B942" />
          </View>

          <Text className="mt-4 text-lg font-extrabold text-white">
            Vos données sont importantes
          </Text>

          <Text className="mt-2 text-sm leading-5 text-blue-100">
            Consultez les informations relatives à la protection de votre
            compte et des données scolaires de vos enfants.
          </Text>
        </View>

        <View className="mx-5 mb-5 rounded-2xl border border-[#E5EAF1] bg-white p-5">
          <Text className="mb-2 text-base font-extrabold text-[#182B49]">
            Préférences de confidentialité
          </Text>

          <PrivacySwitch
            icon={UserRound}
            title="Visibilité du profil"
            description="Autoriser l'affichage de certaines informations du profil"
            value={profileVisibility}
            onToggle={setProfileVisibility}
          />

          <PrivacySwitch
            icon={Users}
            title="Informations des enfants"
            description="Afficher les informations scolaires dans votre espace parent"
            value={studentInformation}
            onToggle={setStudentInformation}
          />

          <PrivacySwitch
            icon={Eye}
            title="Données d'utilisation"
            description="Autoriser l'utilisation de données anonymisées pour améliorer l'application"
            value={usageAnalytics}
            onToggle={setUsageAnalytics}
          />
        </View>

        <View className="mx-5 mb-5 rounded-2xl border border-[#E5EAF1] bg-white p-5">
          <Text className="mb-4 text-base font-extrabold text-[#182B49]">
            Informations légales
          </Text>

          <Pressable
            onPress={showPolicy}
            className="flex-row items-center border-b border-[#F0F2F5] py-4"
          >
            <View className="h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
              <LockKeyhole size={20} color="#173B70" />
            </View>

            <View className="ml-3 flex-1">
              <Text className="text-sm font-bold text-[#182B49]">
                Politique de confidentialité
              </Text>
              <Text className="mt-1 text-xs text-gray-500">
                Comprendre l'utilisation de vos données
              </Text>
            </View>

            <ChevronRight size={19} color="#718096" />
          </Pressable>

          <Pressable
            onPress={showTerms}
            className="flex-row items-center py-4"
          >
            <View className="h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
              <FileText size={20} color="#173B70" />
            </View>

            <View className="ml-3 flex-1">
              <Text className="text-sm font-bold text-[#182B49]">
                Conditions d'utilisation
              </Text>
              <Text className="mt-1 text-xs text-gray-500">
                Consulter les règles d'utilisation
              </Text>
            </View>

            <ChevronRight size={19} color="#718096" />
          </Pressable>
        </View>

        <View className="mx-5 rounded-2xl border border-orange-100 bg-orange-50 p-4">
          <View className="flex-row items-center">
            <Info size={19} color="#C2410C" />
            <Text className="ml-2 text-sm font-bold text-orange-800">
              Gestion de votre compte
            </Text>
          </View>

          <Text className="mt-2 text-xs leading-5 text-orange-900">
            La suppression d'un compte parent peut avoir des conséquences
            sur l'accès aux informations scolaires. Toute demande doit être
            traitée avec l'administration de l'établissement.
          </Text>

          <Pressable
            onPress={requestDeletion}
            className="mt-4 flex-row items-center justify-center rounded-xl border border-orange-200 bg-white py-3"
          >
            <Trash2 size={17} color="#C2410C" />
            <Text className="ml-2 text-xs font-bold text-orange-800">
              Demander la suppression du compte
            </Text>
          </Pressable>
        </View>

        <Text className="mx-8 mt-5 text-center text-xs leading-5 text-gray-400">
          Les préférences affichées sont locales à cette démonstration.
          Elles ne modifient pas encore les autorisations réelles du compte.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
