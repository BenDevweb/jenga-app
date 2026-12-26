
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  ArrowLeft,
  CheckCheck,
  Clock,
  MessageCircle,
  Send,
} from "lucide-react-native";

import { useFocusEffect } from "@react-navigation/native";

import messageService from "../../../services/messageService";
import conversationService from "../../../services/conversationService";
import notificationService from "../../../services/notificationService";
import { useNotifications } from "../../../contexts/NotificationContext";

const COLORS = {
  primary: "#173B70",
  gold: "#F4B942",
  background: "#F5F7FB",
  white: "#FFFFFF",
  text: "#172B4D",
  muted: "#64748B",
  border: "#E5EAF1",
  received: "#FFFFFF",
  sent: "#173B70",
  danger: "#DC2626",
  success: "#16A34A",
};

const STATUS_LABELS = {
  new: "Nouvelle",
  in_progress: "En cours",
  waiting_parent: "En attente de votre réponse",
  resolved: "Résolue",
  closed: "Clôturée",
};

// ============================================================
// UTILITAIRES
// ============================================================

const formatTime = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStudentName = (conversation) => {
  if (!conversation) return "Votre enfant";

  if (conversation.student_details?.full_name) {
    return conversation.student_details.full_name;
  }

  return conversation.student_name || "Votre enfant";
};

const getResponsibleName = (conversation) => {
  if (!conversation) return "Établissement scolaire";

  return (
    conversation.responsible_details?.full_name ||
    conversation.responsible_name ||
    "Responsable scolaire"
  );
};

const getSenderName = (message) => {
  return (
    message.sender_details?.full_name ||
    message.sender_name ||
    "Utilisateur"
  );
};

// ============================================================
// IDENTIFICATION DE L'EXPÉDITEUR
// ============================================================

/**
 * Dans l'espace Parent, on identifie le parent par son
 * identifiant User et non par son rôle professionnel.
 *
 * Un même utilisateur peut être ADMIN et Parent.
 * Dans ce cas, sender_details.role peut retourner "admin".
 *
 * Le backend doit exposer :
 *
 * conversation.parent_details.user_id
 * message.sender_details.id
 */

const isMyMessage = (message, conversation) => {
  if (!message || !conversation) {
    return false;
  }

  // Identifiant du compte User ayant envoyé le message.
  const senderId =
    message.sender_details?.id ??
    (typeof message.sender === "object"
      ? message.sender?.id
      : message.sender);

  // Identifiant User du parent propriétaire de la conversation.
  const parentUserId =
    conversation.parent_details?.user_id ??
    conversation.parent_details?.user?.id;

  // PRIORITÉ ABSOLUE : comparaison des identifiants.
  if (
    senderId !== null &&
    senderId !== undefined &&
    parentUserId !== null &&
    parentUserId !== undefined
  ) {
    return String(senderId) === String(parentUserId);
  }

  // Compatibilité avec les anciennes réponses API
  // qui ne fournissent pas encore parent_details.user_id.
  const role = String(
    message.sender_details?.role || ""
  ).toLowerCase();

  if (!parentUserId && role === "parent") {
    return true;
  }

  return false;
};

// ============================================================
// GESTION DES ERREURS
// ============================================================

const getErrorMessage = (error) => {
  const data = error?.response?.data;

  if (typeof data === "string") {
    return data;
  }

  if (data?.detail) {
    return data.detail;
  }

  if (data?.message) {
    return data.message;
  }

  if (data && typeof data === "object") {
    const firstError = Object.values(data)[0];

    if (Array.isArray(firstError)) {
      return firstError[0];
    }

    if (typeof firstError === "string") {
      return firstError;
    }
  }

  return (
    error?.message ||
    "Une erreur est survenue. Veuillez réessayer."
  );
};

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================

export default function ConversationDetailScreen({
  navigation,
  route,
}) {
  const {
    conversationId,
    conversation: initialConversation,
    notificationId,
  } = route.params || {};

  const [conversation, setConversation] = useState(
    initialConversation || null
  );

  const [messages, setMessages] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sending, setSending] = useState(false);

  const [messageText, setMessageText] = useState("");

  const flatListRef = useRef(null);
  const { lastEvent } = useNotifications();

  const readNotificationIdRef = useRef(null);

  const isClosed =
    conversation?.status === "resolved" ||
    conversation?.status === "closed";

  // ============================================================
  // MARQUER LA NOTIFICATION COMME LUE
  // ============================================================

  const markNotificationAsRead = useCallback(async () => {
    if (!notificationId) return;

    const currentNotificationId = String(notificationId);

    if (
      readNotificationIdRef.current === currentNotificationId
    ) {
      return;
    }

    try {
      await notificationService.markAsRead(
        currentNotificationId
      );

      readNotificationIdRef.current =
        currentNotificationId;

      console.log(
        "Notification de messagerie marquée comme lue :",
        currentNotificationId
      );
    } catch (error) {
      console.error(
        "Erreur lors du marquage de la notification :",
        error?.response?.data || error
      );
    }
  }, [notificationId]);

  // ============================================================
  // CHARGER LA CONVERSATION
  // ============================================================

  const loadConversation = useCallback(async () => {
    if (!conversationId) return;

    // Si une conversation complète est déjà fournie,
    // on l'utilise immédiatement.
    if (
      initialConversation &&
      String(initialConversation.id) === String(conversationId)
    ) {
      setConversation(initialConversation);
      return;
    }

    try {
      const conversations =
        await conversationService.getConversations();

      const found = conversations.find(
        (item) =>
          String(item.id) === String(conversationId)
      );

      if (found) {
        setConversation(found);
      } else {
        setConversation(null);

        console.warn(
          "Conversation introuvable dans la liste accessible."
        );
      }
    } catch (error) {
      console.error(
        "Erreur chargement conversation :",
        error?.response?.data || error
      );

      // Ne pas conserver une ancienne conversation
      // si le serveur refuse l'accès à la nouvelle.
      setConversation(null);

      Alert.alert(
        "Conversation inaccessible",
        getErrorMessage(error)
      );
    }
  }, [conversationId, initialConversation]);

  // ============================================================
  // CHARGER LES MESSAGES
  // ============================================================

  const loadMessages = useCallback(
    async (showLoader = true) => {
      if (!conversationId) {
        setLoading(false);
        setRefreshing(false);
        return;
      }

      try {
        if (showLoader) {
          setLoading(true);
        }

        const result =
          await messageService.getMessages(conversationId);

        const messagesList = Array.isArray(result)
          ? result
          : result?.results || [];

        setMessages(messagesList);
      } catch (error) {
        console.error(
          "Erreur chargement messages :",
          error?.response?.data || error
        );

        Alert.alert(
          "Erreur",
          getErrorMessage(error)
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [conversationId]
  );

  useEffect(() => {
    const category = String(
      lastEvent?.category ||
      lastEvent?.notification_type ||
      ""
    ).toUpperCase();
    const eventConversationId = lastEvent?.conversation_id;

    if (
      (category === "MESSAGE" || category === "CONVERSATION") &&
      String(eventConversationId) === String(conversationId)
    ) {
      loadMessages(false);
    }
  }, [conversationId, lastEvent, loadMessages]);

  // ============================================================
  // INITIALISATION À CHAQUE OUVERTURE
  // ============================================================

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const initialize = async () => {
        await Promise.all([
          loadConversation(),
          loadMessages(true),
          markNotificationAsRead(),
        ]);
      };

      if (isActive) {
        initialize();
      }

      return () => {
        isActive = false;
      };
    }, [
      loadConversation,
      loadMessages,
      markNotificationAsRead,
    ])
  );

  // ============================================================
  // ACTUALISATION MANUELLE
  // ============================================================

  const handleRefresh = useCallback(() => {
    setRefreshing(true);

    loadMessages(false);
  }, [loadMessages]);

  // ============================================================
  // DÉFILEMENT AUTOMATIQUE
  // ============================================================

  useEffect(() => {
    if (messages.length > 0) {
      const timeout = setTimeout(() => {
        flatListRef.current?.scrollToEnd({
          animated: true,
        });
      }, 100);

      return () => clearTimeout(timeout);
    }
  }, [messages.length]);

  // ============================================================
  // ENVOYER UN MESSAGE
  // ============================================================

  const handleSendMessage = async () => {
    const content = messageText.trim();

    if (!content || sending) return;

    if (!conversationId) {
      Alert.alert(
        "Erreur",
        "Impossible d'identifier cette conversation."
      );
      return;
    }

    if (!conversation) {
      Alert.alert(
        "Erreur",
        "Les informations de la conversation ne sont pas disponibles."
      );
      return;
    }

    if (isClosed) {
      Alert.alert(
        "Conversation fermée",
        "Cette conversation ne permet plus l'envoi de messages."
      );
      return;
    }

    try {
      setSending(true);

      const newMessage =
        await messageService.sendMessage({
          conversation: conversationId,
          content,
        });

      setMessageText("");

      // Ajout immédiat du message envoyé.
      if (newMessage?.id) {
        setMessages((previous) => {
          const alreadyExists = previous.some(
            (item) =>
              String(item.id) === String(newMessage.id)
          );

          return alreadyExists
            ? previous
            : [...previous, newMessage];
        });
      }

      // Synchronisation avec la réponse réelle du serveur.
      await loadMessages(false);

      // Actualisation du statut de la conversation.
      await loadConversation();

    } catch (error) {
      console.error(
        "Erreur envoi message :",
        error?.response?.data || error
      );

      Alert.alert(
        "Message non envoyé",
        getErrorMessage(error)
      );
    } finally {
      setSending(false);
    }
  };

  // ============================================================
  // AFFICHAGE D'UN MESSAGE
  // ============================================================

  const renderMessage = ({ item }) => {
    const mine = isMyMessage(item, conversation);

    return (
      <View
        className={`w-full mb-4 ${
          mine ? "items-end" : "items-start"
        }`}
      >
        {!mine && (
          <Text className="text-xs text-slate-500 mb-1 ml-2">
            {getSenderName(item)}
          </Text>
        )}

        <View
          className={`max-w-[85%] px-4 py-3 rounded-2xl ${
            mine
              ? "bg-[#173B70] rounded-br-sm"
              : "bg-white border border-[#E5EAF1] rounded-bl-sm"
          }`}
        >
          {!!item.content && (
            <Text
              className={`text-[15px] leading-6 ${
                mine ? "text-white" : "text-[#172B4D]"
              }`}
            >
              {item.content}
            </Text>
          )}

          {item.file && (
            <Text
              className={`mt-2 text-xs underline ${
                mine ? "text-white" : "text-[#173B70]"
              }`}
            >
              Pièce jointe disponible
            </Text>
          )}

          <View className="flex-row items-center justify-end mt-2">
            <Text
              className={`text-[10px] mr-1 ${
                mine ? "text-blue-100" : "text-slate-400"
              }`}
            >
              {formatTime(item.timestamp)}
            </Text>

            {mine && (
              <CheckCheck
                size={14}
                color="#DCEBFF"
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  // ============================================================
  // ÉTAT VIDE
  // ============================================================

  const renderEmptyMessages = () => (
    <View className="flex-1 justify-center items-center px-8 py-16">
      <View className="w-16 h-16 rounded-full bg-blue-50 items-center justify-center mb-4">
        <MessageCircle
          size={30}
          color={COLORS.primary}
        />
      </View>

      <Text className="text-[#172B4D] font-bold text-base text-center">
        Aucun message pour le moment
      </Text>

      <Text className="text-slate-500 text-sm text-center mt-2 leading-5">
        Vous pouvez commencer la discussion en envoyant
        votre premier message.
      </Text>
    </View>
  );

  // ============================================================
  // INTERFACE
  // ============================================================

  return (
    <View className="flex-1 bg-[#F5F7FB]">

      <StatusBar
        backgroundColor={COLORS.primary}
        barStyle="light-content"
      />

      {/* HEADER */}

      <View className="bg-[#173B70] px-4 pt-12 pb-5">

        <View className="flex-row items-center">

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="w-10 h-10 rounded-full bg-white/15 items-center justify-center mr-3"
          >
            <ArrowLeft
              size={22}
              color="white"
            />
          </TouchableOpacity>

          <View className="flex-1">

            <Text
              className="text-white font-bold text-base"
              numberOfLines={1}
            >
              {conversation?.subject || "Conversation"}
            </Text>

            <Text className="text-blue-100 text-xs mt-1">
              {getResponsibleName(conversation)}
            </Text>

          </View>

          <View className="w-10 h-10 rounded-full bg-white/15 items-center justify-center">
            <MessageCircle
              size={21}
              color="white"
            />
          </View>

        </View>

        <View className="mt-4 pt-3 border-t border-white/20 flex-row justify-between items-center">

          <View className="flex-1 mr-3">

            <Text className="text-blue-100 text-[11px]">
              CONCERNANT L'ÉLÈVE
            </Text>

            <Text className="text-white font-semibold text-sm mt-1">
              {getStudentName(conversation)}
            </Text>

          </View>

          <View className="items-end">

            <Text className="text-blue-100 text-[11px]">
              STATUT
            </Text>

            <Text className="text-white font-semibold text-xs mt-1">
              {STATUS_LABELS[conversation?.status] ||
                "En cours de chargement"}
            </Text>

          </View>

        </View>

      </View>

      {/* HISTORIQUE */}

      <KeyboardAvoidingView
        className="flex-1"
        behavior={
          Platform.OS === "ios" ? "padding" : undefined
        }
        keyboardVerticalOffset={
          Platform.OS === "ios" ? 10 : 0
        }
      >

        {loading ? (

          <View className="flex-1 justify-center items-center">

            <ActivityIndicator
              size="large"
              color={COLORS.primary}
            />

            <Text className="text-slate-500 text-sm mt-3">
              Chargement des messages...
            </Text>

          </View>

        ) : (

          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderMessage}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingTop: 20,
              paddingBottom: 20,
              flexGrow: 1,
            }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={COLORS.primary}
                colors={[COLORS.primary]}
              />
            }
            ListEmptyComponent={renderEmptyMessages}
            onContentSizeChange={() => {
              flatListRef.current?.scrollToEnd({
                animated: true,
              });
            }}
            keyboardShouldPersistTaps="handled"
          />

        )}

        {/* CONVERSATION FERMÉE */}

        {isClosed ? (

          <View className="bg-white border-t border-[#E5EAF1] px-5 py-4">

            <View className="flex-row items-center justify-center">

              <Clock
                size={17}
                color={COLORS.muted}
              />

              <Text className="text-slate-500 text-sm ml-2 text-center">
                Cette conversation est{" "}
                {conversation.status === "resolved"
                  ? "résolue"
                  : "clôturée"}.
                {" "}L'envoi de messages est désactivé.
              </Text>

            </View>

          </View>

        ) : (

          /* ZONE DE SAISIE */

          <View className="bg-white border-t border-[#E5EAF1] px-3 py-3">

            <View className="flex-row items-end">

              <View className="flex-1 bg-[#F5F7FB] rounded-2xl border border-[#E5EAF1] px-4 py-2 mr-2">

                <TextInput
                  value={messageText}
                  onChangeText={setMessageText}
                  placeholder="Écrire votre message..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  maxLength={5000}
                  editable={!sending && !!conversation}
                  className="text-[#172B4D] text-sm max-h-28 min-h-10"
                  style={{
                    textAlignVertical: "center",
                  }}
                />

              </View>

              <TouchableOpacity
                onPress={handleSendMessage}
                disabled={
                  sending ||
                  !messageText.trim() ||
                  !conversation
                }
                className={`w-12 h-12 rounded-full items-center justify-center ${
                  sending ||
                  !messageText.trim() ||
                  !conversation
                    ? "bg-slate-300"
                    : "bg-[#173B70]"
                }`}
              >

                {sending ? (

                  <ActivityIndicator color="white" />

                ) : (

                  <Send
                    size={20}
                    color="white"
                  />

                )}

              </TouchableOpacity>

            </View>

            <Text className="text-[10px] text-slate-400 mt-2 ml-2">
              Votre message sera transmis au responsable scolaire.
            </Text>

          </View>

        )}

      </KeyboardAvoidingView>

    </View>
  );
}