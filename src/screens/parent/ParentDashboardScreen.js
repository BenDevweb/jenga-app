
import React, { useCallback, useEffect, useState } from "react";

import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { useFocusEffect } from "@react-navigation/native";

import {
  Bell,
  ChevronRight,
  GraduationCap,
  ClipboardCheck,
  TrendingUp,
  CircleCheck,
  CircleAlert,
  CircleX,
  MessageCircle,
  Clock3,
  Megaphone,
  UserRound,
  RefreshCw,
} from "lucide-react-native";

import parentService from "../../services/parentService";
import notificationService from "../../services/notificationService";
import { useNotifications } from "../../contexts/NotificationContext";

// ======================================================
// THEME
// ======================================================

const PRIMARY = "#173B70";
const GOLD = "#F4B942";

// ======================================================
// HELPERS
// ======================================================

const getStudentName = (child) => {
  return (
    child?.full_name ||
    child?.fullName ||
    [
      child?.name,
      child?.surname,
      child?.given_name,
    ]
      .filter(Boolean)
      .join(" ") ||
    "Élève"
  );
};

const getClassName = (child) => {
  const classe = child?.classe || child?.class || {};

  return (
    classe?.display_name ||
    classe?.label ||
    classe?.title ||
    child?.className ||
    child?.class_name ||
    "Classe non renseignée"
  );
};

/**
 * Récupère le nom de l'établissement scolaire.
 *
 * Structure recommandée par l'API Django :
 * child.classe.school.name
 *
 * Les autres chemins permettent de rester compatible
 * avec d'éventuelles anciennes réponses API.
 */
const getSchoolName = (child) => {
  const classe = child?.classe || child?.class || {};

  return (
    classe?.school?.name ||
    child?.school?.name ||
    child?.school_name ||
    child?.schoolName ||
    "Établissement non renseigné"
  );
};

const getAttendance = (child) => {
  return (
    child?.attendance_summary ||
    child?.attendance ||
    child?.attendance_stats ||
    {}
  );
};

const getPhoto = (child) => {
  return (
    child?.photo_url ||
    child?.photo ||
    child?.profile_photo ||
    null
  );
};

const getParentName = (parent, routeUser) => {
  return (
    parent?.full_name ||
    parent?.name ||
    [
      parent?.first_name,
      parent?.last_name,
    ]
      .filter(Boolean)
      .join(" ") ||
    parent?.surname ||
    routeUser?.name ||
    routeUser?.full_name ||
    routeUser?.first_name ||
    "Parent"
  );
};

const getSafeNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

// ======================================================
// REUSABLE COMPONENTS
// ======================================================

function SectionTitle({ title, action, onPress }) {
  return (
    <View className="mb-4 flex-row items-center justify-between">
      <Text className="text-lg font-extrabold text-[#173B70]">
        {title}
      </Text>

      {action ? (
        <Pressable
          onPress={onPress}
          className="flex-row items-center"
          hitSlop={8}
        >
          <Text className="mr-1 text-sm font-semibold text-[#173B70]">
            {action}
          </Text>

          <ChevronRight size={17} color={PRIMARY} />
        </Pressable>
      ) : null}
    </View>
  );
}

function EmptyChildren() {
  return (
    <View className="mx-6 items-center rounded-2xl bg-white p-6">
      <GraduationCap size={35} color="#94A3B8" />

      <Text className="mt-3 text-center text-sm font-bold text-[#173B70]">
        Aucun enfant associé
      </Text>

      <Text className="mt-2 text-center text-xs text-slate-500">
        Aucun élève n'est actuellement associé à votre compte parent.
      </Text>
    </View>
  );
}

// ======================================================
// PARENT DASHBOARD
// ======================================================

export default function ParentDashboardScreen({
  navigation,
  route,
}) {
  const [dashboard, setDashboard] = useState(null);
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Compteur des notifications non lues.
  const [unreadCount, setUnreadCount] = useState(0);

  const user = route?.params?.user;
  const { lastEvent } = useNotifications();

  // ====================================================
  // NAVIGATION
  // ====================================================

  const openAnnouncements = () => {
    navigation.navigate("Annonces");
  };

  const openMessages = () => {
    navigation.navigate("Messages");
  };

  const openNotifications = () => {
    navigation.navigate("Notifications");
  };

  const openChildren = () => {
    navigation.navigate("Enfants");
  };

  const openAttendances = () => {
    if (!selectedChild) return;

    navigation.navigate("Presences", {
      child: selectedChild,
    });
  };

  // ====================================================
  // FETCH NOTIFICATION COUNT
  // ====================================================

  const loadUnreadCount = useCallback(async () => {
    try {
      const response =
        await notificationService.getUnreadCount();

      setUnreadCount(
        Math.max(
          0,
          getSafeNumber(response?.unread_count)
        )
      );
    } catch (err) {
      console.log(
        "Erreur compteur notifications Dashboard :",
        err.response?.data || err.message
      );
    }
  }, []);

  // Actualiser le compteur chaque fois que le Dashboard
  // retrouve le focus.
  useFocusEffect(
    useCallback(() => {
      loadUnreadCount();
    }, [loadUnreadCount])
  );

  useEffect(() => {
    if (lastEvent) {
      loadUnreadCount();
    }
  }, [lastEvent, loadUnreadCount]);

  // ====================================================
  // FETCH DASHBOARD
  // ====================================================

  const loadDashboard = useCallback(async () => {
    try {
      setError("");

      const response = await parentService.getDashboard();

      const receivedChildren = Array.isArray(response?.children)
        ? response.children
        : [];

      setDashboard(response);
      setChildren(receivedChildren);

      // Conserver l'enfant sélectionné après actualisation.
      setSelectedChild((previous) => {
        if (previous) {
          const updatedChild = receivedChildren.find(
            (child) =>
              String(child.id) === String(previous.id)
          );

          if (updatedChild) {
            return updatedChild;
          }
        }

        return receivedChildren[0] || null;
      });

    } catch (err) {
      console.log("========== ERREUR DASHBOARD PARENT ==========");
      console.log("Message :", err.message);
      console.log("Status HTTP :", err.response?.status);
      console.log("Réponse :", err.response?.data);
      console.log("==============================================");

      setError(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Impossible de charger votre tableau de bord."
      );

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // ====================================================
  // REFRESH
  // ====================================================

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await Promise.all([
        loadDashboard(),
        loadUnreadCount(),
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  // ====================================================
  // PARENT INFORMATION
  // ====================================================

  const parentName = getParentName(
    dashboard?.parent,
    user
  );

  const currentHour = new Date().getHours();

  const greeting =
    currentHour >= 5 && currentHour < 12
      ? "Bonjour"
      : currentHour >= 12 && currentHour < 18
      ? "Bon après-midi"
      : "Bonsoir";

  // ====================================================
  // SELECTED CHILD STATISTICS
  // ====================================================

  const attendance = selectedChild
    ? getAttendance(selectedChild)
    : {};

  const attendanceRate = getSafeNumber(
    attendance?.attendance_rate
  );

  const present = getSafeNumber(attendance?.present);
  const absent = getSafeNumber(attendance?.absent);
  const justifiedAbsences = getSafeNumber(
    attendance?.justified_absences
  );
  const unjustifiedAbsences = getSafeNumber(
    attendance?.unjustified_absences
  );
  const pendingJustifications = getSafeNumber(
    attendance?.pending_justifications ??
    attendance?.pending_absences
  );
  const rejectedJustifications = getSafeNumber(
    attendance?.rejected_justifications ??
    attendance?.rejected_absences
  );

  const attendanceCards = [
    {
      label: "Présences",
      value: present,
      subtitle: `${attendanceRate}% de présence`,
      icon: ClipboardCheck,
      color: "#16A36A",
      background: "#16A36A15",
    },
    {
      label: "Absences",
      value: absent,
      subtitle: "Tout l'historique",
      icon: TrendingUp,
      color: "#F59E0B",
      background: "#F59E0B15",
    },
    {
      label: "Absences justifiées",
      value: justifiedAbsences,
      subtitle: "Justifications approuvées",
      icon: CircleCheck,
      color: "#16A36A",
      background: "#16A36A15",
    },
    {
      label: "Absences non justifiées",
      value: unjustifiedAbsences,
      subtitle: "Sans justification soumise",
      icon: CircleAlert,
      color: "#DC2626",
      background: "#DC262615",
    },
    {
      label: "En attente",
      value: pendingJustifications,
      subtitle: "Justifications à traiter",
      icon: Clock3,
      color: "#D97706",
      background: "#D9770615",
    },
    {
      label: "Justifications refusées",
      value: rejectedJustifications,
      subtitle: "Absences non approuvées",
      icon: CircleX,
      color: "#DC2626",
      background: "#DC262615",
    },
  ];

  const totalChildren =
    dashboard?.children_count ?? children.length;

  // ====================================================
  // LOADING SCREEN
  // ====================================================

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#F5F7FB]">
        <ActivityIndicator
          size="large"
          color={PRIMARY}
        />

        <Text className="mt-4 text-sm text-slate-500">
          Chargement de votre espace parent...
        </Text>
      </SafeAreaView>
    );
  }

  // ====================================================
  // ERROR SCREEN
  // ====================================================

  if (error && !dashboard) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#F5F7FB] px-6">
        <View className="items-center rounded-3xl bg-white p-6">
          <RefreshCw size={38} color="#DC2626" />

          <Text className="mt-4 text-center text-lg font-extrabold text-[#173B70]">
            Chargement impossible
          </Text>

          <Text className="mt-2 text-center text-sm text-slate-500">
            {error}
          </Text>

          <Pressable
            onPress={loadDashboard}
            className="mt-5 rounded-xl bg-[#173B70] px-6 py-3"
          >
            <Text className="font-bold text-white">
              Réessayer
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ====================================================
  // MAIN SCREEN
  // ====================================================

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]">

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-8"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[PRIMARY]}
          />
        }
      >

        {/* HEADER */}

        <View className="mx-6 mb-7 mt-4 flex-row items-center justify-between">

          <View className="flex-1">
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

          {/* NOTIFICATIONS */}

          <Pressable
            className="relative h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm"
            onPress={openNotifications}
            accessibilityRole="button"
            accessibilityLabel={
              unreadCount > 0
                ? `Ouvrir les notifications, ${unreadCount} non lues`
                : "Ouvrir les notifications"
            }
          >
            <Bell size={23} color={PRIMARY} />

            {unreadCount > 0 && (
              <View className="absolute -right-1 -top-1 min-w-[21px] h-[21px] items-center justify-center rounded-full border-2 border-white bg-red-500 px-1">
                <Text className="text-[10px] font-extrabold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Text>
              </View>
            )}
          </Pressable>

        </View>

        {/* CHILDREN CAROUSEL */}

        <View className="mb-7">

          <View className="px-6">
            <SectionTitle
              title={`Mes enfants (${totalChildren})`}
              action="Voir tout"
              onPress={openChildren}
            />
          </View>

          {children.length === 0 ? (
            <EmptyChildren />
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="px-6"
            >

              {children.map((child) => {
                const active =
                  String(selectedChild?.id) === String(child.id);

                const photo = getPhoto(child);

                return (
                  <Pressable
                    key={child.id}
                    onPress={() => setSelectedChild(child)}
                    className={`mr-4 w-64 overflow-hidden rounded-3xl border-2 bg-white ${
                      active
                        ? "border-[#F4B942]"
                        : "border-transparent"
                    }`}
                  >

                    {photo ? (
                      <Image
                        source={{ uri: photo }}
                        className="h-36 w-full"
                        resizeMode="cover"
                      />
                    ) : (
                      <View className="h-36 w-full items-center justify-center bg-blue-50">
                        <UserRound
                          size={55}
                          color={PRIMARY}
                        />
                      </View>
                    )}

                    <View className="p-4">

                      <View className="flex-row items-center justify-between">

                        <Text
                          numberOfLines={1}
                          className="flex-1 text-base font-extrabold text-[#173B70]"
                        >
                          {getStudentName(child)}
                        </Text>

                        {active ? (
                          <View className="ml-2 rounded-full bg-amber-100 px-2 py-1">
                            <Text className="text-xs font-bold text-amber-700">
                              Sélectionné
                            </Text>
                          </View>
                        ) : null}

                      </View>

                      <Text className="mt-1 text-sm text-slate-500">
                        {getClassName(child)}
                      </Text>

                      {/* ÉTABLISSEMENT SCOLAIRE */}

                      <View className="mt-3 flex-row items-center">
                        <GraduationCap
                          size={15}
                          color={PRIMARY}
                        />

                        <Text
                          className="ml-2 flex-1 text-xs text-slate-500"
                          numberOfLines={1}
                        >
                          {getSchoolName(child)}
                        </Text>
                      </View>

                    </View>
                  </Pressable>
                );
              })}

            </ScrollView>
          )}

        </View>

        {/* CHILD SUMMARY */}

        {selectedChild ? (
          <View className="mx-6 mb-7 rounded-3xl bg-[#173B70] p-5">

            <Text className="text-sm font-medium text-blue-100">
              Situation scolaire de
            </Text>

            <Text className="mt-1 text-xl font-extrabold text-white">
              {getStudentName(selectedChild)}
            </Text>

            <View className="mt-5 flex-row">

              <View className="flex-1">
                <Text className="text-3xl font-extrabold text-[#F4B942]">
                  {attendanceRate}%
                </Text>

                <Text className="mt-1 text-xs text-blue-100">
                  Taux de présence
                </Text>
              </View>

              <View className="mx-4 w-px bg-blue-300/30" />

              <View className="flex-1">
                <Text className="text-3xl font-extrabold text-white">
                  {present}
                </Text>

                <Text className="mt-1 text-xs text-blue-100">
                  Jours de présence
                </Text>
              </View>

            </View>
          </View>
        ) : null}

        {/* SCHOOL FOLLOW-UP */}

        <View className="px-6">

          <SectionTitle
            title="Suivi scolaire"
            action="Détails"
            onPress={openAttendances}
          />

          <View className="flex-row flex-wrap justify-between">
            {attendanceCards.map((card) => {
              const Icon = card.icon;

              return (
                <View
                  key={card.label}
                  className="mb-3 w-[48%] rounded-2xl border border-slate-100 bg-white p-4"
                >
                  <View
                    className="mb-3 h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: card.background }}
                  >
                    <Icon size={21} color={card.color} />
                  </View>

                  <Text className="text-2xl font-extrabold text-[#173B70]">
                    {selectedChild ? card.value : "—"}
                  </Text>

                  <Text className="mt-1 text-sm font-bold text-slate-700">
                    {card.label}
                  </Text>

                  <Text className="mt-1 text-xs text-slate-400">
                    {selectedChild ? card.subtitle : "Sélectionnez un enfant"}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* QUICK ACCESS */}

        <View className="mt-7 px-6">

          <SectionTitle title="Accès rapide" />

          <View className="flex-row gap-3">

            {/* PRESENCES */}

            <Pressable
              onPress={openAttendances}
              className="flex-1 items-center rounded-2xl bg-white p-4"
            >
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">
                <Clock3
                  size={23}
                  color={PRIMARY}
                />
              </View>

              <Text className="mt-3 text-center text-xs font-bold text-slate-700">
                Présences
              </Text>
            </Pressable>

            {/* CHILDREN */}

            <Pressable
              onPress={openChildren}
              className="flex-1 items-center rounded-2xl bg-white p-4"
            >
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-amber-50">
                <GraduationCap
                  size={23}
                  color="#D99A19"
                />
              </View>

              <Text className="mt-3 text-center text-xs font-bold text-slate-700">
                Mes enfants
              </Text>
            </Pressable>

            {/* MESSAGES */}

            <Pressable
              onPress={openMessages}
              className="flex-1 items-center rounded-2xl bg-white p-4"
            >
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-green-50">
                <MessageCircle
                  size={23}
                  color="#16A36A"
                />
              </View>

              <Text className="mt-3 text-center text-xs font-bold text-slate-700">
                Messages
              </Text>
            </Pressable>

          </View>
        </View>

        {/* SCHOOL ANNOUNCEMENTS */}

        <View className="mt-7 px-6">

          <SectionTitle
            title="Annonces de l'école"
            action="Tout voir"
            onPress={openAnnouncements}
          />

          <Pressable
            onPress={openAnnouncements}
            android_ripple={{ color: "#E8EEF7" }}
            className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-5"
          >

            <View className="flex-row items-center">

              <View className="mr-3 h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
                <Megaphone
                  size={23}
                  color={PRIMARY}
                />
              </View>

              <View className="flex-1">

                <Text className="text-sm font-bold text-[#173B70]">
                  Annonces scolaires
                </Text>

                <Text className="mt-1 text-xs leading-5 text-slate-500">
                  Consultez les communications et informations
                  publiées par l'établissement.
                </Text>

                <Text className="mt-2 text-xs font-bold text-[#173B70]">
                  Consulter les annonces
                </Text>

              </View>

              <ChevronRight
                size={21}
                color="#94A3B8"
              />

            </View>

          </Pressable>
        </View>

        {/* FOOTER */}

        <View className="mt-7 items-center">

          <Megaphone
            size={18}
            color={GOLD}
          />

          <Text className="mt-2 text-xs text-slate-400">
            JengaSchool · Ensemble, construisons l'avenir !
          </Text>

        </View>

      </ScrollView>
    </SafeAreaView>
  );
}