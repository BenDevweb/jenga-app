
import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import {
  GraduationCap,
  BookOpen,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Bell,
  CalendarCheck,
} from "lucide-react-native";

import colors from "../../themes/colors";

export default function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {/* HERO SECTION */}
        <View className="bg-[#10294D] px-6 pb-10 pt-5">

          {/* HEADER */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white">
                <GraduationCap
                  size={27}
                  color={colors.primary}
                />
              </View>

              <View className="ml-3">
                <Text className="text-xl font-extrabold text-white">
                  JengaSchool
                </Text>
                <Text className="text-xs text-blue-200">
                  Espace Parent
                </Text>
              </View>
            </View>

            <View className="rounded-full bg-white/10 p-3">
              <Bell size={20} color="white" />
            </View>
          </View>

          {/* WELCOME TEXT */}
          <View className="mt-12">
            <View className="mb-4 flex-row items-center self-start rounded-full bg-white/10 px-3 py-2">
              <Sparkles size={14} color="#F4B942" />

              <Text className="ml-2 text-xs font-semibold text-white">
                L'éducation connectée
              </Text>
            </View>

            <Text className="text-3xl font-extrabold leading-10 text-white">
              Suivez chaque{"\n"}
              étape de leur{"\n"}
              <Text className="text-[#F4B942]">
                réussite.
              </Text>
            </Text>

            <Text className="mt-4 text-base leading-6 text-blue-100">
              Restez proche de la vie scolaire de vos
              enfants. Toutes leurs actualités dans
              une seule application.
            </Text>
          </View>

          {/* EDUCATIONAL ILLUSTRATION */}
          <View className="mt-10 items-center">
            <View className="h-56 w-full items-center justify-center rounded-[32px] bg-[#1D4579]">

              <View className="absolute right-8 top-7">
                <Sparkles size={24} color="#F4B942" />
              </View>

              <View className="absolute left-8 top-12">
                <BookOpen size={30} color="#A9C9F5" />
              </View>

              <View className="h-32 w-32 items-center justify-center rounded-full bg-[#F4B942]">
                <View className="h-24 w-24 items-center justify-center rounded-full bg-white">
                  <GraduationCap
                    size={65}
                    color={colors.primary}
                  />
                </View>
              </View>

              <View className="mt-5 flex-row items-center rounded-full bg-white px-4 py-2">
                <CalendarCheck size={16} color="#16A36A" />

                <Text className="ml-2 text-xs font-bold text-[#173B70]">
                  La réussite commence ici
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* CONTENT SECTION */}
        <View className="flex-1 rounded-t-[32px] bg-white px-6 pb-8 pt-8">

          <Text className="text-center text-2xl font-extrabold text-[#182B49]">
            Bienvenue chez vous !
          </Text>

          <Text className="mt-3 text-center text-sm leading-6 text-gray-500">
            Votre espace dédié au suivi scolaire,
            à la communication et à l'accompagnement
            de vos enfants.
          </Text>

          {/* FEATURES */}
          <View className="mt-8 gap-5">

            <View className="flex-row items-center">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">
                <GraduationCap size={24} color="#2563EB" />
              </View>

              <View className="ml-4 flex-1">
                <Text className="font-bold text-[#182B49]">
                  Suivi scolaire
                </Text>

                <Text className="mt-1 text-xs text-gray-500">
                  Consultez les résultats et les bulletins.
                </Text>
              </View>
            </View>

            <View className="flex-row items-center">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-amber-50">
                <CalendarCheck size={23} color="#D99A19" />
              </View>

              <View className="ml-4 flex-1">
                <Text className="font-bold text-[#182B49]">
                  Présences et absences
                </Text>

                <Text className="mt-1 text-xs text-gray-500">
                  Restez informé de la présence de vos enfants.
                </Text>
              </View>
            </View>

            <View className="flex-row items-center">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-green-50">
                <BookOpen size={23} color="#16A36A" />
              </View>

              <View className="ml-4 flex-1">
                <Text className="font-bold text-[#182B49]">
                  Communication directe
                </Text>

                <Text className="mt-1 text-xs text-gray-500">
                  Recevez les informations de l'école.
                </Text>
              </View>
            </View>

          </View>

          {/* LOGIN BUTTON */}
          <Pressable
            onPress={() => navigation.navigate("Login")}
            className="mt-10 h-14 flex-row items-center justify-center rounded-2xl bg-[#173B70] active:bg-[#10294D]"
          >
            <Text className="mr-3 text-base font-bold text-white">
              Accéder à mon espace
            </Text>

            <ArrowRight size={20} color="white" />
          </Pressable>

          {/* FOOTER */}
          <View className="mt-6 flex-row items-center justify-center">
            <ShieldCheck size={16} color="#16A36A" />

            <Text className="ml-2 text-xs text-gray-500">
              Vos données scolaires sont protégées.
            </Text>
          </View>

          <Text className="mt-6 text-center text-xs text-gray-400">
            JengaSchool © 2026 — Construisons l'avenir.
          </Text>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
