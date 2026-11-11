
import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";

import {
  ArrowLeft,
  School,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  Clock,
  UserRound,
  BookOpen,
  ShieldCheck,
} from "lucide-react-native";

import { SafeAreaView } from "react-native-safe-area-context";

const school = {
  name: "Complexe Scolaire Jenga",
  type: "Établissement scolaire privé",
  address: "Kinshasa, République démocratique du Congo",
  phone: "+243 000 000 000",
  email: "contact@jengaschool.cd",
  academicYear: "2026 - 2027",
  director: "Direction générale",
  openingHours: "Lundi - Vendredi",
  schedule: "07h30 - 16h00",
};

function InfoCard({ icon: Icon, title, value, color = "#173B70" }) {
  return (
    <View className="mb-3 flex-row items-center rounded-2xl border border-[#E5EAF1] bg-white p-4">
      <View className="h-12 w-12 items-center justify-center rounded-xl bg-[#F1F5F9]">
        <Icon size={22} color={color} />
      </View>

      <View className="ml-3 flex-1">
        <Text className="text-xs font-medium text-gray-500">
          {title}
        </Text>

        <Text className="mt-1 text-sm font-bold text-[#182B49]">
          {value}
        </Text>
      </View>
    </View>
  );
}

export default function SchoolDetailsScreen({ navigation }) {
  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]" edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {/* Header */}
        <View className="flex-row items-center px-5 pb-5 pt-3">
          <Pressable
            onPress={() => navigation.goBack()}
            className="mr-4 h-11 w-11 items-center justify-center rounded-xl bg-white"
          >
            <ArrowLeft size={22} color="#173B70" />
          </Pressable>

          <View className="flex-1">
            <Text className="text-xl font-extrabold text-[#173B70]">
              Mon établissement
            </Text>

            <Text className="mt-1 text-xs text-gray-500">
              Informations de l'école
            </Text>
          </View>
        </View>

        {/* School identity */}
        <View className="mx-5 mb-6 overflow-hidden rounded-3xl bg-[#173B70] p-6">
          <View className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/5" />

          <View className="h-16 w-16 items-center justify-center rounded-2xl bg-white">
            <School size={34} color="#173B70" />
          </View>

          <Text className="mt-5 text-xl font-extrabold text-white">
            {school.name}
          </Text>

          <Text className="mt-2 text-sm text-blue-100">
            {school.type}
          </Text>

          <View className="mt-5 self-start rounded-full bg-[#F4B942] px-4 py-2">
            <Text className="text-xs font-bold text-[#173B70]">
              Établissement associé
            </Text>
          </View>
        </View>

        {/* General information */}
        <View className="mx-5">
          <Text className="mb-4 text-sm font-extrabold uppercase tracking-wider text-gray-500">
            Informations générales
          </Text>

          <InfoCard
            icon={MapPin}
            title="Adresse"
            value={school.address}
          />

          <InfoCard
            icon={Phone}
            title="Téléphone"
            value={school.phone}
          />

          <InfoCard
            icon={Mail}
            title="Adresse e-mail"
            value={school.email}
          />

          <InfoCard
            icon={CalendarDays}
            title="Année scolaire"
            value={school.academicYear}
          />

          <InfoCard
            icon={UserRound}
            title="Responsable de l'établissement"
            value={school.director}
          />

          {/* School schedule */}
          <Text className="mb-4 mt-5 text-sm font-extrabold uppercase tracking-wider text-gray-500">
            Horaires scolaires
          </Text>

          <View className="rounded-2xl border border-[#E5EAF1] bg-white p-5">
            <View className="flex-row items-center">
              <View className="h-11 w-11 items-center justify-center rounded-xl bg-[#F1F5F9]">
                <Clock size={21} color="#173B70" />
              </View>

              <View className="ml-3 flex-1">
                <Text className="text-sm font-bold text-[#182B49]">
                  Jours d'ouverture
                </Text>
                <Text className="mt-1 text-xs text-gray-500">
                  {school.openingHours}
                </Text>
              </View>
            </View>

            <View className="my-4 h-px bg-[#E5EAF1]" />

            <View className="flex-row items-center">
              <View className="h-11 w-11 items-center justify-center rounded-xl bg-[#F1F5F9]">
                <CalendarDays size={21} color="#173B70" />
              </View>

              <View className="ml-3 flex-1">
                <Text className="text-sm font-bold text-[#182B49]">
                  Heures de cours
                </Text>
                <Text className="mt-1 text-xs text-gray-500">
                  {school.schedule}
                </Text>
              </View>
            </View>
          </View>

          {/* Parent information */}
          <View className="mt-5 rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <View className="flex-row items-center">
              <ShieldCheck size={21} color="#173B70" />
              <Text className="ml-2 text-sm font-bold text-[#173B70]">
                Association scolaire
              </Text>
            </View>

            <Text className="mt-2 text-xs leading-5 text-[#475569]">
              Cet établissement est associé à votre compte parent.
              Vous pouvez consulter ici les informations générales
              de votre école.
            </Text>
          </View>

          <Text className="mt-5 text-center text-xs text-gray-400">
            Informations de démonstration à remplacer par les données
            réelles de l'établissement.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
