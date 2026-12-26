
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import {
  Search,
  Plus,
  MessageCircle,
  ChevronRight,
  Inbox,
  AlertCircle,
  RefreshCw,
  GraduationCap,
} from "lucide-react-native";

import conversationService from "../../../services/conversationService";
import { useNotifications } from "../../../contexts/NotificationContext";

// ======================================================
// CONSTANTES
// ======================================================

const COLORS = {
  primary: "#173B70",
  secondary: "#F4B942",
  background: "#F5F7FB",
  white: "#FFFFFF",
  border: "#E5EAF1",
  text: "#1E293B",
  muted: "#64748B",
  success: "#15803D",
  warning: "#D97706",
  danger: "#DC2626",
};

// ======================================================
// STATUTS DES CONVERSATIONS
// ======================================================

const STATUS_LABELS = {
  new: "Nouvelle",
  in_progress: "En cours",
  waiting_parent: "En attente de votre réponse",
  resolved: "Résolue",
  closed: "Clôturée",
};

// ======================================================
// OUTILS
// ======================================================

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();

  const isToday =
    date.toDateString() === now.toDateString();

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const isYesterday =
    date.toDateString() === yesterday.toDateString();

  if (isToday) {
    return `Aujourd'hui, ${date.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  }

  if (isYesterday) {
    return "Hier";
  }

  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
  });
}

function getStatusColor(status) {
  switch (status) {
    case "in_progress":
      return COLORS.success;

    case "waiting_parent":
      return COLORS.warning;

    case "resolved":
    case "closed":
      return COLORS.muted;

    default:
      return COLORS.primary;
  }
}

function normalizeText(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

// ======================================================
// COMPOSANT : STATUT
// ======================================================

function ConversationStatus({ status }) {
  const label =
    STATUS_LABELS[status] || "Conversation";

  const color = getStatusColor(status);

  return (
    <View
      className="self-start rounded-full px-3 py-1"
      style={{
        backgroundColor: `${color}15`,
      }}
    >
      <Text
        className="text-xs font-semibold"
        style={{ color }}
      >
        {label}
      </Text>
    </View>
  );
}

// ======================================================
// COMPOSANT : CARTE CONVERSATION
// ======================================================

function ConversationCard({ conversation, onPress }) {
  const date =
    conversation.last_message_at ||
    conversation.updated_at ||
    conversation.created_at;

  const responsibleName =
    conversation.responsible_name ||
    "Équipe scolaire";

  const studentName =
    conversation.student_name ||
    "Votre enfant";

  const preview =
    conversation.last_message_preview ||
    "Aucun message pour le moment";

  const unreadCount =
    Number(conversation.unread_count) || 0;

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      className="mb-3 rounded-2xl bg-white p-4"
      style={{
        borderWidth: 1,
        borderColor: COLORS.border,
        elevation: 1,
      }}
    >
      {/* EN-TÊTE DE LA CARTE */}

      <View className="flex-row items-center">

        {/* AVATAR */}

        <View
          className="mr-3 h-12 w-12 items-center justify-center rounded-full"
          style={{
            backgroundColor: "#EAF0F8",
          }}
        >
          <MessageCircle
            size={23}
            color={COLORS.primary}
          />
        </View>

        {/* INFORMATIONS PRINCIPALES */}

        <View className="flex-1">

          <Text
            className="text-base font-bold"
            style={{ color: COLORS.text }}
            numberOfLines={1}
          >
            {conversation.subject ||
              "Conversation scolaire"}
          </Text>

          <Text
            className="mt-1 text-xs font-medium"
            style={{ color: COLORS.primary }}
            numberOfLines={1}
          >
            {responsibleName}
          </Text>

        </View>

        {/* DATE */}

        <Text
          className="ml-2 text-xs"
          style={{ color: COLORS.muted }}
        >
          {formatDate(date)}
        </Text>

      </View>

      {/* ENFANT CONCERNÉ */}

      <View className="mt-4 flex-row items-center">

        <GraduationCap
          size={17}
          color={COLORS.muted}
        />

        <Text
          className="ml-2 flex-1 text-xs"
          style={{ color: COLORS.muted }}
          numberOfLines={1}
        >
          Concernant : {studentName}
        </Text>

      </View>

      {/* APERÇU DU DERNIER MESSAGE */}

      <View className="mt-3 flex-row items-center">

        <View className="flex-1">

          <Text
            className="text-sm"
            style={{ color: COLORS.text }}
            numberOfLines={2}
          >
            {preview}
          </Text>

        </View>

        {/* NOMBRE DE MESSAGES NON LUS */}

        {unreadCount > 0 && (
          <View
            className="ml-3 h-7 min-w-7 items-center justify-center rounded-full px-2"
            style={{
              backgroundColor: COLORS.primary,
            }}
          >
            <Text className="text-xs font-bold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </Text>
          </View>
        )}

      </View>

      {/* PIED DE LA CARTE */}

      <View className="mt-4 flex-row items-center justify-between">

        <ConversationStatus
          status={conversation.status}
        />

        <View className="flex-row items-center">

          <Text
            className="mr-1 text-xs font-semibold"
            style={{ color: COLORS.primary }}
          >
            Voir les messages
          </Text>

          <ChevronRight
            size={18}
            color={COLORS.primary}
          />

        </View>

      </View>

    </TouchableOpacity>
  );
}

// ======================================================
// ÉCRAN PRINCIPAL
// ======================================================

export default function ParentMessagesScreen({ navigation }) {

  const [conversations, setConversations] = useState([]);
  const { lastEvent } = useNotifications();

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  // ====================================================
  // CHARGEMENT DES CONVERSATIONS
  // ====================================================

  const loadConversations = useCallback(
    async (isRefresh = false) => {

      try {

        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const data =
          await conversationService.getConversations();

        setConversations(
          Array.isArray(data) ? data : []
        );

      } catch (err) {

        console.error(
          "Erreur chargement conversations :",
          err.response?.data || err.message
        );

        setError(
          "Impossible de charger vos conversations. Vérifiez votre connexion puis réessayez."
        );

      } finally {

        setLoading(false);
        setRefreshing(false);

      }

    },
    []
  );

  // ====================================================
  // ACTUALISATION À CHAQUE OUVERTURE DE L'ONGLET
  // ====================================================

  useFocusEffect(
    useCallback(() => {

      loadConversations();

    }, [loadConversations])
  );

  useEffect(() => {
    const category = String(
      lastEvent?.category ||
      lastEvent?.notification_type ||
      ""
    ).toUpperCase();

    if (category === "MESSAGE" || category === "CONVERSATION") {
      loadConversations(true);
    }
  }, [lastEvent, loadConversations]);

  // ====================================================
  // RECHERCHE ET TRI
  // ====================================================

  const filteredConversations = useMemo(() => {

    const query = normalizeText(search);

    const sorted = [...conversations].sort((a, b) => {

      const dateA = new Date(
        a.last_message_at ||
        a.updated_at ||
        a.created_at ||
        0
      ).getTime();

      const dateB = new Date(
        b.last_message_at ||
        b.updated_at ||
        b.created_at ||
        0
      ).getTime();

      return dateB - dateA;

    });

    if (!query) return sorted;

    return sorted.filter((conversation) => {

      const subject = normalizeText(
        conversation.subject
      );

      const student = normalizeText(
        conversation.student_name
      );

      const responsible = normalizeText(
        conversation.responsible_name
      );

      const preview = normalizeText(
        conversation.last_message_preview
      );

      return (
        subject.includes(query) ||
        student.includes(query) ||
        responsible.includes(query) ||
        preview.includes(query)
      );

    });

  }, [conversations, search]);

  // ====================================================
  // NAVIGATION
  // ====================================================

  const openConversation = (conversation) => {

    navigation.navigate("ConversationDetail", {
      conversationId: conversation.id,
      conversation,
    });

  };

  const openNewConversation = () => {

    navigation.navigate("NewConversation");

  };

  // ====================================================
  // ÉTAT : CHARGEMENT
  // ====================================================

  if (loading && !refreshing) {

    return (
      <View
        className="flex-1 items-center justify-center"
        style={{
          backgroundColor: COLORS.background,
        }}
      >

        <StatusBar
          barStyle="dark-content"
          backgroundColor={COLORS.background}
        />

        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text
          className="mt-4 text-sm font-medium"
          style={{ color: COLORS.muted }}
        >
          Chargement de vos messages...
        </Text>

      </View>
    );

  }

  // ====================================================
  // ÉTAT : ERREUR DE CHARGEMENT
  // ====================================================

  if (error && conversations.length === 0) {

    return (
      <View
        className="flex-1 items-center justify-center px-6"
        style={{
          backgroundColor: COLORS.background,
        }}
      >

        <StatusBar
          barStyle="dark-content"
          backgroundColor={COLORS.background}
        />

        <AlertCircle
          size={48}
          color={COLORS.danger}
        />

        <Text
          className="mt-4 text-center text-lg font-bold"
          style={{ color: COLORS.text }}
        >
          Oups ! Une erreur est survenue
        </Text>

        <Text
          className="mt-2 text-center text-sm"
          style={{ color: COLORS.muted }}
        >
          {error}
        </Text>

        <TouchableOpacity
          onPress={() => loadConversations()}
          className="mt-6 flex-row items-center rounded-xl px-5 py-3"
          style={{
            backgroundColor: COLORS.primary,
          }}
        >

          <RefreshCw
            size={17}
            color={COLORS.white}
          />

          <Text className="ml-2 font-semibold text-white">
            Réessayer
          </Text>

        </TouchableOpacity>

      </View>
    );

  }

  // ====================================================
  // AFFICHAGE PRINCIPAL
  // ====================================================

  return (
    <View
      className="flex-1"
      style={{
        backgroundColor: COLORS.background,
      }}
    >

      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
      />

      {/* ================================================
          EN-TÊTE
      ================================================= */}

      <View className="px-5 pb-5 pt-12">

        <View className="flex-row items-center justify-between">

          <View>

            <Text
              className="text-2xl font-extrabold"
              style={{ color: COLORS.primary }}
            >
              Ma messagerie
            </Text>

            <Text
              className="mt-1 text-sm"
              style={{ color: COLORS.muted }}
            >
              Échangez facilement avec votre école.
            </Text>

          </View>

          <View
            className="h-12 w-12 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: "#EAF0F8",
            }}
          >

            <MessageCircle
              size={25}
              color={COLORS.primary}
            />

          </View>

        </View>

        {/* NOUVELLE CONVERSATION */}

        <TouchableOpacity
          onPress={openNewConversation}
          activeOpacity={0.85}
          className="mt-5 flex-row items-center justify-center rounded-2xl py-4"
          style={{
            backgroundColor: COLORS.primary,
            elevation: 3,
          }}
        >

          <Plus
            size={21}
            color={COLORS.white}
          />

          <Text className="ml-2 text-sm font-bold text-white">
            Nouvelle conversation
          </Text>

        </TouchableOpacity>

      </View>

      {/* ================================================
          CONTENU
      ================================================= */}

      <View className="flex-1 rounded-t-3xl bg-white px-5 pt-5">

        {/* TITRE ET COMPTEUR */}

        <View className="mb-4 flex-row items-center justify-between">

          <View>

            <Text
              className="text-lg font-bold"
              style={{ color: COLORS.text }}
            >
              Mes conversations
            </Text>

            <Text
              className="mt-1 text-xs"
              style={{ color: COLORS.muted }}
            >
              Retrouvez tous vos échanges avec l'école.
            </Text>

          </View>

          <View
            className="rounded-full px-3 py-2"
            style={{
              backgroundColor: "#EAF0F8",
            }}
          >

            <Text
              className="text-xs font-bold"
              style={{ color: COLORS.primary }}
            >
              {conversations.length}
            </Text>

          </View>

        </View>

        {/* BARRE DE RECHERCHE */}

        <View
          className="mb-4 flex-row items-center rounded-xl px-4"
          style={{
            backgroundColor: COLORS.background,
            borderWidth: 1,
            borderColor: COLORS.border,
          }}
        >

          <Search
            size={19}
            color={COLORS.muted}
          />

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher un sujet, un enfant..."
            placeholderTextColor="#94A3B8"
            className="ml-3 flex-1 py-3 text-sm"
            style={{
              color: COLORS.text,
            }}
          />

        </View>

        {/* ERREUR LORS D'UN RAFRAÎCHISSEMENT */}

        {error ? (
          <Text
            className="mb-3 text-xs"
            style={{ color: COLORS.danger }}
          >
            {error}
          </Text>
        ) : null}

        {/* LISTE DES CONVERSATIONS */}

        <FlatList
          data={filteredConversations}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (

            <ConversationCard
              conversation={item}
              onPress={() => openConversation(item)}
            />

          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: 30,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadConversations(true)}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={

            <View className="flex-1 items-center justify-center px-5 py-12">

              <View
                className="h-20 w-20 items-center justify-center rounded-full"
                style={{
                  backgroundColor: "#EAF0F8",
                }}
              >

                <Inbox
                  size={38}
                  color={COLORS.primary}
                />

              </View>

              <Text
                className="mt-5 text-center text-lg font-bold"
                style={{ color: COLORS.text }}
              >
                {search
                  ? "Aucun résultat trouvé"
                  : "Aucune conversation pour le moment"}
              </Text>

              <Text
                className="mt-2 text-center text-sm leading-6"
                style={{ color: COLORS.muted }}
              >
                {search
                  ? "Essayez un autre mot pour retrouver votre conversation."
                  : "Vous pouvez commencer un échange avec l'établissement scolaire en créant une nouvelle conversation."}
              </Text>

              {!search && (

                <TouchableOpacity
                  onPress={openNewConversation}
                  className="mt-5 flex-row items-center rounded-xl px-5 py-3"
                  style={{
                    backgroundColor: COLORS.primary,
                  }}
                >

                  <Plus
                    size={18}
                    color={COLORS.white}
                  />

                  <Text className="ml-2 font-semibold text-white">
                    Démarrer un échange
                  </Text>

                </TouchableOpacity>

              )}

            </View>

          }
        />

      </View>

    </View>
  );
}
