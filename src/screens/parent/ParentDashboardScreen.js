import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Bell,
  ChevronRight,
  GraduationCap,
  CalendarDays,
  ClipboardCheck,
  TrendingUp,
  MessageCircle,
  Clock3,
  Megaphone,
  BookOpen,
} from "lucide-react-native";

const PRIMARY = "#173B70";
const GOLD = "#F4B942";

const children = [
  {
    id: "1",
    name: "Junior Beni",
    className: "5ème primaire",
    school: "Complexe scolaire Jenga",
    photo:
      "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=500",
    average: "85%",
    presence: "96%",
  },
  {
    id: "2",
    name: "Grâce Beni",
    className: "3ème primaire",
    school: "Complexe scolaire Jenga",
    photo:
      "https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=500",
    average: "91%",
    presence: "98%",
  },
  {
    id: "3",
    name: "David Beni",
    className: "1ère secondaire",
    school: "Complexe scolaire Jenga",
    photo:
      "https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?w=500",
    average: "78%",
    presence: "93%",
  },
];

const announcements = [
  {
    id: "1",
    title: "Réunion des parents",
    description:
      "Une réunion avec les parents est prévue ce vendredi à 10h.",
    date: "Aujourd'hui",
    icon: CalendarDays,
  },
  {
    id: "2",
    title: "Évaluation du deuxième trimestre",
    description:
      "Les évaluations débuteront la semaine prochaine.",
    date: "Hier",
    icon: BookOpen,
  },
];

function SectionTitle({ title, action, onPress }) {
  return (
    <View className="mb-4 flex-row items-center justify-between">
      <Text className="text-lg font-extrabold text-[#173B70]">
        {title}
      </Text>

      {action ? (
        <Pressable onPress={onPress} className="flex-row items-center">
          <Text className="mr-1 text-sm font-semibold text-[#173B70]">
            {action}
          </Text>
          <ChevronRight size={17} color={PRIMARY} />
        </Pressable>
      ) : null}
    </View>
  );
}

export default function ParentDashboardScreen({ navigation, route }) {
  const [selectedChild, setSelectedChild] = useState(children[0]);

  // Récupération des informations du parent connecté
  const user = route?.params?.user;
  const parentName = user?.name || "Parent";

  // Détermination du message selon l'heure locale
  const currentHour = new Date().getHours();
  const greeting =
    currentHour >= 5 && currentHour < 12
      ? "Bonjour"
      : currentHour >= 12 && currentHour < 18
      ? "Bon après-midi"
      : "Bonsoir";

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-8"
      >
        {/* HEADER */}
        <View className="mx-6 mb-7 mt-4 flex-row items-center justify-between">
          <View>
            <Text className="text-sm text-slate-500">
              {greeting}, bienvenue 👋
            </Text>

            <Text className="mt-1 text-2xl font-extrabold text-[#173B70]">
              {parentName}
            </Text>

            <Text className="mt-1 text-xs text-slate-400">
              Heureux de vous retrouver !
            </Text>
          </View>

          <Pressable
            className="relative h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm"
            onPress={() => navigation.navigate("Messages")}
          >
            <Bell size={23} color={PRIMARY} />
            <View className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />
          </Pressable>
        </View>

        {/* CHILDREN CAROUSEL */}
        <View className="mb-7">
          <View className="px-6">
            <SectionTitle
              title="Mes enfants"
              action="Voir tout"
              onPress={() => navigation.navigate("Enfants")}
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="px-6"
          >
            {children.map((child) => {
              const active = selectedChild.id === child.id;

              return (
                <Pressable
                  key={child.id}
                  onPress={() => setSelectedChild(child)}
                  className={`mr-4 w-64 overflow-hidden rounded-3xl border-2 bg-white ${
                    active ? "border-[#F4B942]" : "border-transparent"
                  }`}
                >
                  <Image
                    source={{ uri: child.photo }}
                    className="h-36 w-full"
                    resizeMode="cover"
                  />

                  <View className="p-4">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-base font-extrabold text-[#173B70]">
                        {child.name}
                      </Text>

                      {active ? (
                        <View className="rounded-full bg-amber-100 px-2 py-1">
                          <Text className="text-xs font-bold text-amber-700">
                            Sélectionné
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    <Text className="mt-1 text-sm text-slate-500">
                      {child.className}
                    </Text>

                    <View className="mt-3 flex-row items-center">
                      <GraduationCap size={15} color={PRIMARY} />
                      <Text className="ml-2 text-xs text-slate-500">
                        {child.school}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* CHILD SUMMARY */}
        <View className="mx-6 mb-7 rounded-3xl bg-[#173B70] p-5">
          <Text className="text-sm font-medium text-blue-100">
            Situation scolaire de
          </Text>

          <Text className="mt-1 text-xl font-extrabold text-white">
            {selectedChild.name}
          </Text>

          <View className="mt-5 flex-row">
            <View className="flex-1">
              <Text className="text-3xl font-extrabold text-[#F4B942]">
                {selectedChild.average}
              </Text>
              <Text className="mt-1 text-xs text-blue-100">
                Moyenne scolaire
              </Text>
            </View>

            <View className="mx-4 w-px bg-blue-300/30" />

            <View className="flex-1">
              <Text className="text-3xl font-extrabold text-white">
                {selectedChild.presence}
              </Text>
              <Text className="mt-1 text-xs text-blue-100">
                Taux de présence
              </Text>
            </View>
          </View>
        </View>

        {/* STATISTICS */}
        <View className="px-6">
          <SectionTitle
            title="Suivi scolaire"
            action="Détails"
            onPress={() => navigation.navigate("Presences")}
          />

          <View className="flex-row gap-3">
            <View className="flex-1 rounded-2xl border border-slate-100 bg-white p-4">
              <View
                className="mb-3 h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: "#16A36A15" }}
              >
                <ClipboardCheck size={21} color="#16A36A" />
              </View>
              <Text className="text-2xl font-extrabold text-[#173B70]">
                {selectedChild.presence}
              </Text>
              <Text className="mt-1 text-sm font-bold text-slate-700">
                Présences
              </Text>
              <Text className="mt-1 text-xs text-slate-400">
                Ce trimestre
              </Text>
            </View>

            <View className="flex-1 rounded-2xl border border-slate-100 bg-white p-4">
              <View
                className="mb-3 h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: "#F59E0B15" }}
              >
                <TrendingUp size={21} color="#F59E0B" />
              </View>
              <Text className="text-2xl font-extrabold text-[#173B70]">
                {selectedChild.average}
              </Text>
              <Text className="mt-1 text-sm font-bold text-slate-700">
                Résultats
              </Text>
              <Text className="mt-1 text-xs text-slate-400">
                Moyenne générale
              </Text>
            </View>
          </View>
        </View>

        {/* QUICK ACCESS */}
        <View className="mt-7 px-6">
          <SectionTitle title="Accès rapide" />

          <View className="flex-row gap-3">
            <Pressable
              onPress={() => navigation.navigate("Presences")}
              className="flex-1 items-center rounded-2xl bg-white p-4"
            >
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">
                <Clock3 size={23} color={PRIMARY} />
              </View>
              <Text className="mt-3 text-center text-xs font-bold text-slate-700">
                Présences
              </Text>
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate("Enfants")}
              className="flex-1 items-center rounded-2xl bg-white p-4"
            >
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-amber-50">
                <GraduationCap size={23} color="#D99A19" />
              </View>
              <Text className="mt-3 text-center text-xs font-bold text-slate-700">
                Mes enfants
              </Text>
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate("Messages")}
              className="flex-1 items-center rounded-2xl bg-white p-4"
            >
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-green-50">
                <MessageCircle size={23} color="#16A36A" />
              </View>
              <Text className="mt-3 text-center text-xs font-bold text-slate-700">
                Messages
              </Text>
            </Pressable>
          </View>
        </View>

        {/* ANNOUNCEMENTS */}
        <View className="mt-7 px-6">
          <SectionTitle
            title="Annonces de l'école"
            action="Tout voir"
            onPress={() => navigation.navigate("Messages")}
          />

          {announcements.map((item) => {
            const Icon = item.icon;

            return (
              <Pressable
                key={item.id}
                className="mb-3 flex-row rounded-2xl border border-slate-100 bg-white p-4"
              >
                <View className="mr-3 h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                  <Icon size={21} color={PRIMARY} />
                </View>

                <View className="flex-1">
                  <View className="flex-row items-center justify-between">
                    <Text className="flex-1 text-sm font-bold text-[#173B70]">
                      {item.title}
                    </Text>
                    <Text className="ml-2 text-xs text-slate-400">
                      {item.date}
                    </Text>
                  </View>

                  <Text className="mt-2 text-xs leading-5 text-slate-500">
                    {item.description}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* FOOTER */}
        <View className="mt-5 items-center">
          <Megaphone size={18} color={GOLD} />
          <Text className="mt-2 text-xs text-slate-400">
            JengaSchool · Ensemble, construisons l'avenir !
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}