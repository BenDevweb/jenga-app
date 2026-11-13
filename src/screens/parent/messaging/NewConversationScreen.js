
import React, { useCallback, useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  ArrowLeft,
  Check,
  ChevronDown,
  GraduationCap,
  MessageCircle,
  Send,
  UserRound,
} from "lucide-react-native";

import studentParentService from "../../../services/studentParentService";
import conversationService from "../../../services/conversationService";

const COLORS = {
  primary: "#173B70",
  gold: "#F4B942",
  background: "#F5F7FB",
  white: "#FFFFFF",
  border: "#E5EAF1",
  muted: "#64748B",
  text: "#172B4D",
  danger: "#DC2626",
};

export default function NewConversationScreen({
  navigation,
}) {
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);

  const [subject, setSubject] = useState("");
  const [initialMessage, setInitialMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [showChildren, setShowChildren] = useState(false);

  const getStudentName = (student) => {
    if (!student) return "Élève sans nom";

    if (student.full_name) {
      return student.full_name;
    }

    return [
      student.given_name,
      student.name,
      student.surname,
    ]
      .filter((part) => part && String(part).trim())
      .join(" ");
  };

  const loadChildren = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await studentParentService.getMyChildren();

      const validChildren = data.filter(
        (item) => item.studentId && item.student
      );

      setChildren(validChildren);
    } catch (err) {
      console.log(
        "Erreur chargement enfants :",
        err.response?.data || err.message
      );

      setError(
        "Impossible de récupérer vos enfants. Vérifiez votre connexion."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChildren();
  }, [loadChildren]);

  const handleSelectChild = (child) => {
    setSelectedChild(child);
    setShowChildren(false);
  };

  const getErrorMessage = (err) => {
    const data = err.response?.data;

    if (!data) {
      return "Une erreur est survenue. Veuillez réessayer.";
    }

    if (typeof data === "string") {
      return data;
    }

    if (data.detail) {
      return data.detail;
    }

    const firstKey = Object.keys(data)[0];

    if (firstKey) {
      const value = data[firstKey];

      if (Array.isArray(value)) {
        return value[0];
      }

      return String(value);
    }

    return "Impossible de créer la conversation.";
  };

  const handleCreateConversation = async () => {
    if (!selectedChild) {
      Alert.alert(
        "Enfant requis",
        "Veuillez sélectionner l'enfant concerné."
      );
      return;
    }

    if (!subject.trim()) {
      Alert.alert(
        "Objet requis",
        "Veuillez renseigner l'objet de votre conversation."
      );
      return;
    }

    if (!initialMessage.trim()) {
      Alert.alert(
        "Message requis",
        "Veuillez rédiger votre premier message."
      );
      return;
    }

    try {
      setSubmitting(true);

      const conversation =
        await conversationService.createConversation({
          student: selectedChild.studentId,
          subject: subject.trim(),
          initial_message: initialMessage.trim(),
        });

      navigation.replace("ConversationDetail", {
        conversationId: conversation.id,
        conversation,
      });
    } catch (err) {
      console.log(
        "Erreur création conversation :",
        err.response?.data || err.message
      );

      Alert.alert(
        "Création impossible",
        getErrorMessage(err)
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedStudentName = selectedChild
    ? getStudentName(selectedChild.student)
    : null;

  return (
    <KeyboardAvoidingView
      className="flex-1"
      style={{ backgroundColor: COLORS.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* HEADER */}
      <View
        className="flex-row items-center px-5 py-4"
        style={{
          backgroundColor: COLORS.white,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        }}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="w-10 h-10 rounded-full items-center justify-center"
          style={{ backgroundColor: "#EFF4FA" }}
        >
          <ArrowLeft size={21} color={COLORS.primary} />
        </TouchableOpacity>

        <View className="ml-4 flex-1">
          <Text
            className="text-lg font-bold"
            style={{ color: COLORS.primary }}
          >
            Nouvelle conversation
          </Text>

          <Text
            className="text-xs mt-1"
            style={{ color: COLORS.muted }}
          >
            Écrivez à l'établissement scolaire
          </Text>
        </View>

        <MessageCircle size={25} color={COLORS.gold} />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 35,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* INTRODUCTION */}
        <View className="mb-6">
          <Text
            className="text-xl font-bold"
            style={{ color: COLORS.text }}
          >
            Contactez l'école
          </Text>

          <Text
            className="text-sm mt-2 leading-5"
            style={{ color: COLORS.muted }}
          >
            Sélectionnez l'enfant concerné, puis
            expliquez votre demande à l'équipe scolaire.
          </Text>
        </View>

        {/* CHILD SELECTION */}
        <View className="mb-6">
          <Text
            className="text-sm font-bold mb-3"
            style={{ color: COLORS.text }}
          >
            Enfant concerné *
          </Text>

          {loading ? (
            <View
              className="rounded-2xl p-5 items-center"
              style={{ backgroundColor: COLORS.white }}
            >
              <ActivityIndicator color={COLORS.primary} />

              <Text
                className="text-xs mt-3"
                style={{ color: COLORS.muted }}
              >
                Chargement de vos enfants...
              </Text>
            </View>
          ) : error ? (
            <View
              className="rounded-2xl p-4"
              style={{
                backgroundColor: COLORS.white,
                borderWidth: 1,
                borderColor: "#FECACA",
              }}
            >
              <Text
                className="text-sm"
                style={{ color: COLORS.danger }}
              >
                {error}
              </Text>

              <TouchableOpacity
                onPress={loadChildren}
                className="mt-3 self-start"
              >
                <Text
                  className="font-bold text-sm"
                  style={{ color: COLORS.primary }}
                >
                  Réessayer
                </Text>
              </TouchableOpacity>
            </View>
          ) : children.length === 0 ? (
            <View
              className="rounded-2xl p-5 items-center"
              style={{ backgroundColor: COLORS.white }}
            >
              <GraduationCap
                size={32}
                color={COLORS.muted}
              />

              <Text
                className="font-bold mt-3"
                style={{ color: COLORS.text }}
              >
                Aucun enfant disponible
              </Text>

              <Text
                className="text-xs text-center mt-2"
                style={{ color: COLORS.muted }}
              >
                Aucun élève n'est actuellement associé
                à votre compte parent.
              </Text>
            </View>
          ) : (
            <>
              <TouchableOpacity
                onPress={() => setShowChildren(!showChildren)}
                className="flex-row items-center p-4 rounded-2xl"
                style={{
                  backgroundColor: COLORS.white,
                  borderWidth: 1,
                  borderColor: selectedChild
                    ? COLORS.primary
                    : COLORS.border,
                }}
              >
                <View
                  className="w-11 h-11 rounded-full items-center justify-center"
                  style={{ backgroundColor: "#EAF0F8" }}
                >
                  <UserRound
                    size={22}
                    color={COLORS.primary}
                  />
                </View>

                <View className="flex-1 ml-3">
                  <Text
                    className="text-sm font-bold"
                    style={{ color: COLORS.text }}
                  >
                    {selectedStudentName || "Sélectionner un enfant"}
                  </Text>

                  <Text
                    className="text-xs mt-1"
                    style={{ color: COLORS.muted }}
                  >
                    {selectedChild
                      ? `Matricule : ${
                          selectedChild.student?.matricule || "Non renseigné"
                        }`
                      : "Choisissez parmi vos enfants"}
                  </Text>
                </View>

                <ChevronDown
                  size={21}
                  color={COLORS.muted}
                />
              </TouchableOpacity>

              {showChildren && (
                <View
                  className="mt-2 rounded-2xl overflow-hidden"
                  style={{
                    backgroundColor: COLORS.white,
                    borderWidth: 1,
                    borderColor: COLORS.border,
                  }}
                >
                  {children.map((child, index) => {
                    const isSelected =
                      selectedChild?.studentId === child.studentId;

                    return (
                      <TouchableOpacity
                        key={child.associationId}
                        onPress={() => handleSelectChild(child)}
                        className="flex-row items-center p-4"
                        style={{
                          borderBottomWidth:
                            index === children.length - 1 ? 0 : 1,
                          borderBottomColor: COLORS.border,
                        }}
                      >
                        <View
                          className="w-10 h-10 rounded-full items-center justify-center"
                          style={{ backgroundColor: "#EAF0F8" }}
                        >
                          <GraduationCap
                            size={20}
                            color={COLORS.primary}
                          />
                        </View>

                        <View className="flex-1 ml-3">
                          <Text
                            className="font-bold text-sm"
                            style={{ color: COLORS.text }}
                          >
                            {getStudentName(child.student)}
                          </Text>

                          <Text
                            className="text-xs mt-1"
                            style={{ color: COLORS.muted }}
                          >
                            {child.student?.matricule || "Élève"}
                          </Text>
                        </View>

                        {isSelected && (
                          <Check
                            size={21}
                            color={COLORS.primary}
                          />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </>
          )}
        </View>

        {/* SUBJECT */}
        <View className="mb-6">
          <Text
            className="text-sm font-bold mb-3"
            style={{ color: COLORS.text }}
          >
            Objet de la conversation *
          </Text>

          <TextInput
            value={subject}
            onChangeText={setSubject}
            placeholder="Ex. : Absence de mon enfant"
            placeholderTextColor="#94A3B8"
            maxLength={200}
            className="rounded-2xl px-4 py-4 text-sm"
            style={{
              backgroundColor: COLORS.white,
              borderWidth: 1,
              borderColor: COLORS.border,
              color: COLORS.text,
            }}
          />

          <Text
            className="text-right text-xs mt-2"
            style={{ color: COLORS.muted }}
          >
            {subject.length}/200
          </Text>
        </View>

        {/* INITIAL MESSAGE */}
        <View className="mb-7">
          <Text
            className="text-sm font-bold mb-3"
            style={{ color: COLORS.text }}
          >
            Votre message *
          </Text>

          <TextInput
            value={initialMessage}
            onChangeText={setInitialMessage}
            placeholder="Expliquez votre demande à l'établissement..."
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
            className="rounded-2xl px-4 py-4 text-sm"
            style={{
              minHeight: 170,
              backgroundColor: COLORS.white,
              borderWidth: 1,
              borderColor: COLORS.border,
              color: COLORS.text,
            }}
          />

          <Text
            className="text-xs mt-2"
            style={{ color: COLORS.muted }}
          >
            Soyez précis afin de faciliter le traitement
            de votre demande.
          </Text>
        </View>

        {/* PRIVACY INFORMATION */}
        <View
          className="flex-row p-4 rounded-2xl mb-7"
          style={{ backgroundColor: "#EAF0F8" }}
        >
          <MessageCircle
            size={21}
            color={COLORS.primary}
          />

          <View className="flex-1 ml-3">
            <Text
              className="text-sm font-bold"
              style={{ color: COLORS.primary }}
            >
              Conversation privée
            </Text>

            <Text
              className="text-xs mt-1 leading-5"
              style={{ color: COLORS.muted }}
            >
              Votre conversation sera accessible aux
              participants autorisés conformément aux
              règles de confidentialité de l'établissement.
            </Text>
          </View>
        </View>

        {/* SUBMIT */}
        <TouchableOpacity
          onPress={handleCreateConversation}
          disabled={
            loading ||
            submitting ||
            children.length === 0
          }
          className="flex-row items-center justify-center py-4 rounded-2xl"
          style={{
            backgroundColor:
              loading || submitting || children.length === 0
                ? "#94A3B8"
                : COLORS.primary,
          }}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Send size={18} color={COLORS.white} />

              <Text
                className="font-bold ml-3"
                style={{ color: COLORS.white }}
              >
                Créer la conversation
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}