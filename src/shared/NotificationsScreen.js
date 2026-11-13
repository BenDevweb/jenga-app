import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  ArrowLeft,
  Bell,
  CheckCheck,
  MessageCircle,
  Megaphone,
  CalendarCheck,
  Info,
  AlertCircle,
  Check,
} from "lucide-react-native";

import notificationService from "../services/notificationService";

// =====================================================
// CONSTANTES
// =====================================================

const PRIMARY = "#173B70";

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const [error, setError] = useState("");

  // =====================================================
  // NORMALISATION DE LA RÉPONSE DJANGO
  // =====================================================

  const extractNotifications = (data) => {
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.results)) {
      return data.results;
    }

    if (Array.isArray(data?.notifications)) {
      return data.notifications;
    }

    return [];
  };

  // =====================================================
  // CHARGER LE COMPTEUR DES NON LUES
  // =====================================================

  const loadUnreadCount = useCallback(async () => {
    try {
      const response = await notificationService.getUnreadCount();

      setUnreadCount(
        Number(response?.unread_count ?? 0)
      );
    } catch (err) {
      console.log(
        "Erreur compteur notifications :",
        err.response?.data || err.message
      );
    }
  }, []);

  // =====================================================
  // CHARGER LES NOTIFICATIONS
  // =====================================================

  const loadNotifications = useCallback(async () => {
    try {
      setError("");

      const response =
        await notificationService.getNotifications();

      const data = extractNotifications(response);

      setNotifications(data);

      await loadUnreadCount();
    } catch (err) {
      console.log(
        "Erreur chargement notifications :",
        err.response?.data || err.message
      );

      setError(
        "Impossible de charger les notifications. Vérifiez votre connexion."
      );
    }
  }, [loadUnreadCount]);

  // =====================================================
  // INITIALISATION
  // =====================================================

  useEffect(() => {
    const initialize = async () => {
      setLoading(true);

      await loadNotifications();

      setLoading(false);
    };

    initialize();
  }, [loadNotifications]);

  // =====================================================
  // ACTUALISATION
  // =====================================================

  const handleRefresh = async () => {
    setRefreshing(true);

    await loadNotifications();

    setRefreshing(false);
  };

  // =====================================================
  // MARQUER UNE NOTIFICATION COMME LUE
  // =====================================================

  const handleMarkAsRead = async (notification) => {
    if (notification.is_read) {
      return;
    }

    try {
      // Mise à jour backend
      await notificationService.markAsRead(notification.id);

      // Mise à jour immédiate de l'interface
      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id
            ? { ...item, is_read: true }
            : item
        )
      );

      // Mise à jour du compteur
      setUnreadCount((previous) =>
        Math.max(0, previous - 1)
      );
    } catch (err) {
      console.log(
        "Erreur lecture notification :",
        err.response?.data || err.message
      );
    }
  };

  // =====================================================
  // MARQUER TOUTES LES NOTIFICATIONS COMME LUES
  // =====================================================

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0 || markingAll) {
      return;
    }

    try {
      setMarkingAll(true);

      await notificationService.markAllAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          is_read: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.log(
        "Erreur lecture globale :",
        err.response?.data || err.message
      );
    } finally {
      setMarkingAll(false);
    }
  };

  // =====================================================
  // ICÔNE SELON LE TYPE DE NOTIFICATION
  // =====================================================

  const getNotificationIcon = (notification) => {
    const type = String(
      notification.notification_type || ""
    ).toLowerCase();

    if (type.includes("message")) {
      return MessageCircle;
    }

    if (
      type.includes("announcement") ||
      type.includes("annonce")
    ) {
      return Megaphone;
    }

    if (
      type.includes("presence") ||
      type.includes("attendance")
    ) {
      return CalendarCheck;
    }

    if (type.includes("alert")) {
      return AlertCircle;
    }

    return Info;
  };

  // =====================================================
  // FORMATAGE DE LA DATE
  // =====================================================

  const formatDate = (value) => {
    if (!value) {
      return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // =====================================================
  // RENDU D'UNE NOTIFICATION
  // =====================================================

  const renderNotification = ({ item }) => {
    const Icon = getNotificationIcon(item);

    const read = Boolean(item.is_read);

    return (
      <Pressable
        onPress={() => handleMarkAsRead(item)}
        className={`mb-3 flex-row rounded-2xl border p-4 ${
          read
            ? "border-gray-100 bg-white"
            : "border-blue-100 bg-blue-50"
        }`}
      >
        {/* ICÔNE */}

        <View
          className="mr-3 h-12 w-12 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: read
              ? "#F1F5F9"
              : "#DBEAFE",
          }}
        >
          <Icon
            size={22}
            color={read ? "#64748B" : PRIMARY}
          />
        </View>

        {/* CONTENU */}

        <View className="flex-1">
          <View className="flex-row items-start justify-between">
            <Text className="mr-2 flex-1 text-sm font-bold text-[#173B70]">
              {item.notification_type_display || "Notification"}
            </Text>

            {!read && (
              <View className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-600" />
            )}
          </View>

          <Text className="mt-1 text-sm leading-5 text-gray-600">
            {item.message || ""}
          </Text>

          {/* DATE ET ÉTAT */}

          <View className="mt-3 flex-row items-center justify-between">
            <Text className="text-xs text-gray-400">
              {formatDate(item.created_at)}
            </Text>

            {!read && (
              <View className="flex-row items-center">
                <Check size={13} color={PRIMARY} />

                <Text className="ml-1 text-xs font-semibold text-[#173B70]">
                  Marquer comme lue
                </Text>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    );
  };

  // =====================================================
  // AFFICHAGE
  // =====================================================

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]">
      <StatusBar
        backgroundColor="#F5F7FB"
        barStyle="dark-content"
      />

      {/* =================================================
          HEADER
      ================================================= */}

      <View className="flex-row items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
        <View className="flex-row items-center">
          <Pressable
            onPress={() => navigation.goBack()}
            className="mr-4 h-10 w-10 items-center justify-center rounded-xl bg-gray-100"
          >
            <ArrowLeft size={21} color={PRIMARY} />
          </Pressable>

          <View>
            <Text className="text-xl font-bold text-[#173B70]">
              Notifications
            </Text>

            <Text className="mt-0.5 text-xs text-gray-500">
              {unreadCount} non lue(s)
            </Text>
          </View>
        </View>

        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-blue-50">
          <Bell size={22} color={PRIMARY} />
        </View>
      </View>

      {/* =================================================
          ACTIONS
      ================================================= */}

      <View className="flex-row items-center justify-between px-5 py-4">
        <Text className="text-base font-bold text-[#173B70]">
          Récentes
        </Text>

        {unreadCount > 0 && (
          <Pressable
            onPress={handleMarkAllAsRead}
            disabled={markingAll}
            className="flex-row items-center"
          >
            {markingAll ? (
              <ActivityIndicator
                size="small"
                color={PRIMARY}
              />
            ) : (
              <>
                <CheckCheck size={16} color={PRIMARY} />

                <Text className="ml-1.5 text-xs font-bold text-[#173B70]">
                  Tout lire
                </Text>
              </>
            )}
          </Pressable>
        )}
      </View>

      {/* =================================================
          CONTENU
      ================================================= */}

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator
            size="large"
            color={PRIMARY}
          />

          <Text className="mt-3 text-sm text-gray-500">
            Chargement des notifications...
          </Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-8">
          <Info size={35} color="#94A3B8" />

          <Text className="mt-4 text-center text-sm text-gray-600">
            {error}
          </Text>

          <Pressable
            onPress={handleRefresh}
            className="mt-4 rounded-xl bg-[#173B70] px-5 py-3"
          >
            <Text className="font-bold text-white">
              Réessayer
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderNotification}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: 30,
            flexGrow: 1,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[PRIMARY]}
            />
          }
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              <View className="h-20 w-20 items-center justify-center rounded-full bg-blue-50">
                <Bell size={34} color="#94A3B8" />
              </View>

              <Text className="mt-5 text-base font-bold text-[#173B70]">
                Aucune notification
              </Text>

              <Text className="mt-2 text-center text-sm text-gray-500">
                Vous retrouverez ici les informations importantes
                concernant vos enfants et leur établissement.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
