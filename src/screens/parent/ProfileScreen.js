
import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";

import {
  UserRound,
  Phone,
  Mail,
  MapPin,
  School,
  ChevronRight,
  Settings,
  ShieldCheck,
  Bell,
  CircleHelp,
  LogOut,
  Pencil,
  LockKeyhole,
  FileText,
} from "lucide-react-native";

import { SafeAreaView } from "react-native-safe-area-context";

const parent = {
  fullName: "Béni Bimpula",
  phone: "+243 812 345 678",
  email: "beni.parent@email.com",
  address: "Kinshasa, RDC",
  school: "Complexe Scolaire Jenga",
};

function ProfileItem({
  icon: Icon,
  title,
  subtitle,
  onPress,
  color = "#173B70",
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center px-4 py-4 active:bg-gray-50"
    >
      <View className="h-11 w-11 items-center justify-center rounded-xl bg-[#F1F5F9]">
        <Icon size={21} color={color} />
      </View>

      <View className="ml-3 flex-1">
        <Text className="text-sm font-semibold text-[#182B49]">
          {title}
        </Text>

        {subtitle ? (
          <Text className="mt-1 text-xs text-gray-500">
            {subtitle}
          </Text>
        ) : null}
      </View>

      <ChevronRight size={19} color="#94A3B8" />
    </Pressable>
  );
}

function Section({ title, children }) {
  return (
    <View className="mb-5">
      <Text className="mb-3 px-1 text-sm font-bold uppercase tracking-wider text-gray-500">
        {title}
      </Text>

      <View className="overflow-hidden rounded-2xl border border-[#E5EAF1] bg-white">
        {children}
      </View>
    </View>
  );
}

export default function ProfileScreen({ navigation }) {
  const handleEditProfile = () => {
    navigation.navigate("EditProfile");
  };

  const handleLogout = () => {
    Alert.alert(
      "Déconnexion",
      "Voulez-vous vraiment vous déconnecter ?",
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Se déconnecter",
          style: "destructive",
          onPress: () => {
            // TODO: Effacer le token et revenir à l'écran de connexion.
            navigation.getParent()?.reset({
              index: 0,
              routes: [{ name: "Welcome" }],
            });
          },
        },
      ]
    );
  };

  const handleComingSoon = (feature) => {
    Alert.alert(
      feature,
      "Cette fonctionnalité sera bientôt disponible."
    );
  };

  return (
    <SafeAreaView
      className="flex-1 bg-[#F5F7FB]"
      edges={["top"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {/* Header */}
        <View className="px-5 pb-5 pt-3">
          <Text className="text-2xl font-extrabold text-[#173B70]">
            Mon profil
          </Text>

          <Text className="mt-1 text-sm text-gray-500">
            Gérez vos informations et votre compte.
          </Text>
        </View>

        {/* Profile card */}
        <View className="mx-5 mb-6 overflow-hidden rounded-3xl bg-[#173B70] p-5">
          <View className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/5" />

          <View className="flex-row items-center">
            <View className="h-20 w-20 items-center justify-center rounded-full border-2 border-[#F4B942] bg-white">
              <UserRound size={38} color="#173B70" />
            </View>

            <View className="ml-4 flex-1">
              <Text className="text-lg font-bold text-white">
                {parent.fullName}
              </Text>

              <Text className="mt-1 text-sm text-blue-100">
                Parent d'élève
              </Text>

              <View className="mt-2 self-start rounded-full bg-[#F4B942] px-3 py-1">
                <Text className="text-xs font-bold text-[#173B70]">
                  Compte actif
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={handleEditProfile}
            className="mt-5 flex-row items-center justify-center rounded-xl bg-white/10 py-3"
          >
            <Pencil size={16} color="#FFFFFF" />

            <Text className="ml-2 text-sm font-semibold text-white">
              Modifier mon profil
            </Text>
          </Pressable>
        </View>

        {/* Personal information */}
        <View className="mx-5">
          <Section title="Informations personnelles">
            <ProfileItem
              icon={UserRound}
              title="Nom complet"
              subtitle={parent.fullName}
              onPress={handleEditProfile}
            />

            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={Phone}
              title="Téléphone"
              subtitle={parent.phone}
              onPress={handleEditProfile}
            />

            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={Mail}
              title="Adresse e-mail"
              subtitle={parent.email}
              onPress={handleEditProfile}
            />

            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={MapPin}
              title="Adresse"
              subtitle={parent.address}
              onPress={handleEditProfile}
            />
          </Section>

          {/* School */}
          <Section title="Établissement scolaire">
            <ProfileItem
              icon={School}
              title="Établissement associé"
              subtitle={parent.school}
              onPress={() => navigation.navigate("SchoolDetails")}
            />

            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={FileText}
              title="Mes enfants inscrits"
              subtitle="Consulter les élèves associés à mon compte"
              onPress={() => navigation.navigate("MyChildren")}
            />
          </Section>

          {/* Account settings */}
          <Section title="Compte et paramètres">
             <ProfileItem
              icon={LockKeyhole}
              title="Sécurité et mot de passe"
              subtitle="Modifier votre mot de passe et protéger votre compte"
              onPress={() => navigation.navigate("Security")}
            />

            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={Bell}
              title="Notifications"
              subtitle="Gérer vos préférences"
              onPress={() => handleComingSoon("Notifications")}
            />

            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={Settings}
              title="Paramètres"
              subtitle="Notifications et préférences de l'application"
              onPress={() => navigation.navigate("Settings")}
            />
            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={ShieldCheck}
              title="Confidentialité"
              subtitle="Gérer vos données personnelles"
              onPress={() => navigation.navigate("Privacy")}
            />
          </Section>

          {/* Help */}
          <Section title="Assistance">
            <ProfileItem
              icon={CircleHelp}
              title="Centre d'aide"
              subtitle="Questions fréquentes et assistance"
              onPress={() => handleComingSoon("Centre d'aide")}
            />
          </Section>

          {/* Logout */}
          <Pressable
            onPress={handleLogout}
            className="mb-5 flex-row items-center justify-center rounded-2xl border border-red-200 bg-white py-4"
          >
            <LogOut size={19} color="#DC2626" />

            <Text className="ml-2 font-bold text-red-600">
              Se déconnecter
            </Text>
          </Pressable>

          <Text className="text-center text-xs text-gray-400">
            JengaSchool · Ensemble,construisons l'avenir.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}