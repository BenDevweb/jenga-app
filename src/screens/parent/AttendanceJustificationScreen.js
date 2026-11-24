
import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import * as DocumentPicker from "expo-document-picker";

import {
  ArrowLeft,
  FileText,
  Upload,
  X,
  Send,
  CalendarDays,
  UserRound,
  AlertCircle,
  ShieldCheck,
} from "lucide-react-native";

import parentService from "../../services/parentService";

const PRIMARY = "#173B70";
const GREEN = "#16A36A";
const RED = "#DC2626";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

const formatDate = (dateString) => {
  if (!dateString) return "Date non disponible";

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getChildName = (child) => {
  if (!child) return "Élève";

  return (
    child.full_name ||
    `${child.name || ""} ${child.surname || ""}`.trim() ||
    "Élève"
  );
};

export default function AttendanceJustificationScreen({
  navigation,
  route,
}) {
  const attendance = route?.params?.attendance;
  const child = route?.params?.child;

  const [reason, setReason] = useState("");
  const [document, setDocument] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  /**
   * Sélectionner une pièce justificative.
   */
  const handlePickDocument = async () => {
    if (submitting) return;

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ALLOWED_TYPES,
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled) return;

      const selectedFile = result.assets?.[0];

      if (!selectedFile) {
        Alert.alert(
          "Document invalide",
          "Impossible de récupérer le document sélectionné."
        );
        return;
      }

      // Vérification de la taille.
      if (
        selectedFile.size != null &&
        selectedFile.size > MAX_FILE_SIZE
      ) {
        Alert.alert(
          "Fichier trop volumineux",
          "Le document ne doit pas dépasser 10 Mo."
        );
        return;
      }

      // Vérification du type MIME.
      if (
        selectedFile.mimeType &&
        !ALLOWED_TYPES.includes(selectedFile.mimeType)
      ) {
        Alert.alert(
          "Format non autorisé",
          "Sélectionne un PDF, JPG, PNG ou WEBP."
        );
        return;
      }

      setDocument(selectedFile);
      setError("");
    } catch (err) {
      console.error(
        "Erreur sélection document :",
        err
      );

      Alert.alert(
        "Erreur",
        "Impossible d'ouvrir le gestionnaire de fichiers."
      );
    }
  };

  /**
   * Retirer le document sélectionné.
   */
  const handleRemoveDocument = () => {
    if (submitting) return;

    setDocument(null);
  };

  /**
   * Récupérer un message d'erreur lisible
   * depuis Django REST Framework ou Axios.
   */
  const getServerError = (err) => {
    const data = err?.response?.data;

    if (!data) {
      return err?.message || "Une erreur est survenue.";
    }

    if (typeof data === "string") {
      return data;
    }

    if (data.detail) return data.detail;
    if (data.error) return data.error;
    if (data.message) return data.message;

    const firstField = Object.keys(data)[0];

    if (firstField) {
      const value = data[firstField];

      if (Array.isArray(value)) {
        return `${firstField} : ${value[0]}`;
      }

      if (typeof value === "string") {
        return `${firstField} : ${value}`;
      }
    }

    return "Impossible d'envoyer la justification.";
  };

  /**
   * Soumettre la justification d'absence.
   *
   * parentService se charge de construire le FormData
   * et d'envoyer la requête multipart à Django.
   */
  const handleSubmit = async () => {
    if (submitting) return;

    if (!attendance?.id) {
      Alert.alert(
        "Erreur",
        "L'identifiant de l'absence est introuvable."
      );
      return;
    }

    const trimmedReason = reason.trim();

    if (trimmedReason.length < 5) {
      setError(
        "Le motif doit contenir au moins 5 caractères."
      );
      return;
    }

    if (trimmedReason.length > 2000) {
      setError(
        "Le motif ne peut pas dépasser 2000 caractères."
      );
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const payload = {
        reason: trimmedReason,
        document: document,
      };

      const response =
        await parentService.submitAttendanceJustification(
          attendance.id,
          payload
        );

      console.log(
        "Justification envoyée avec succès :",
        response
      );

      Alert.alert(
        "Demande envoyée",
        "Votre justification a été transmise à l'établissement scolaire. Elle est maintenant en attente de validation.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (err) {
      console.error(
        "Erreur soumission justification :",
        err?.response?.data || err
      );

      setError(getServerError(err));
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Vérifier les paramètres de navigation.
   */
  if (!attendance || !child) {
    return (
      <SafeAreaView
        className="flex-1 bg-gray-50"
        edges={["top", "bottom"]}
      >
        <View className="flex-1 items-center justify-center px-6">
          <AlertCircle size={48} color={RED} />

          <Text className="mt-4 text-lg font-bold text-gray-800">
            Informations introuvables
          </Text>

          <Text className="mt-2 text-center text-gray-500">
            Impossible de retrouver les informations de cette absence.
            Retourne à l'historique des présences et réessaie.
          </Text>

          <Pressable
            onPress={() => navigation.goBack()}
            className="mt-6 rounded-xl px-6 py-3"
            style={{ backgroundColor: PRIMARY }}
          >
            <Text className="font-semibold text-white">
              Retour
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      className="flex-1 bg-gray-50"
      edges={["top", "bottom"]}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* En-tête */}
        <View
          className="flex-row items-center px-5 py-4"
          style={{ backgroundColor: PRIMARY }}
        >
          <Pressable
            onPress={() => navigation.goBack()}
            className="mr-4 rounded-full bg-white/15 p-2"
            hitSlop={10}
          >
            <ArrowLeft size={22} color="#FFFFFF" />
          </Pressable>

          <View className="flex-1">
            <Text className="text-lg font-bold text-white">
              Justifier une absence
            </Text>

            <Text className="mt-0.5 text-xs text-blue-100">
              Demande de justification scolaire
            </Text>
          </View>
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
          {/* Informations de l'élève */}
          <View className="mb-5 rounded-2xl bg-white p-5 shadow-sm">
            <View className="mb-4 flex-row items-center">
              <View className="mr-3 rounded-xl bg-blue-50 p-3">
                <UserRound size={23} color={PRIMARY} />
              </View>

              <View className="flex-1">
                <Text className="text-xs text-gray-500">
                  Élève concerné
                </Text>

                <Text className="mt-1 text-base font-bold text-gray-800">
                  {getChildName(child)}
                </Text>
              </View>
            </View>

            <View className="h-px bg-gray-100" />

            <View className="mt-4 flex-row items-center">
              <View className="mr-3 rounded-xl bg-orange-50 p-3">
                <CalendarDays size={22} color="#EA580C" />
              </View>

              <View className="flex-1">
                <Text className="text-xs text-gray-500">
                  Date de l'absence
                </Text>

                <Text className="mt-1 font-semibold text-gray-800">
                  {formatDate(attendance.date)}
                </Text>
              </View>
            </View>

            <View className="mt-4 rounded-xl bg-orange-50 p-3">
              <Text className="text-sm leading-5 text-orange-800">
                Cette demande permet de justifier administrativement
                l'absence. Elle ne transforme pas l'absence en présence.
              </Text>
            </View>
          </View>

          {/* Motif */}
          <View className="mb-5 rounded-2xl bg-white p-5 shadow-sm">
            <View className="mb-3 flex-row items-center">
              <FileText size={21} color={PRIMARY} />

              <Text className="ml-2 text-base font-bold text-gray-800">
                Motif de l'absence
              </Text>

              <Text className="ml-1 text-red-500">*</Text>
            </View>

            <Text className="mb-3 text-sm leading-5 text-gray-500">
              Explique pourquoi ton enfant n'a pas pu se présenter
              à l'école à cette date.
            </Text>

            <TextInput
              value={reason}
              onChangeText={(value) => {
                setReason(value);

                if (error) {
                  setError("");
                }
              }}
              placeholder="Exemple : Mon enfant était malade et n'a pas pu se rendre à l'école..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              maxLength={2000}
              editable={!submitting}
              className="min-h-[140px] rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800"
            />

            <Text className="mt-2 text-right text-xs text-gray-400">
              {reason.length}/2000 caractères
            </Text>
          </View>

          {/* Document facultatif */}
          <View className="mb-5 rounded-2xl bg-white p-5 shadow-sm">
            <View className="mb-3 flex-row items-center">
              <FileText size={21} color={PRIMARY} />

              <Text className="ml-2 text-base font-bold text-gray-800">
                Pièce justificative
              </Text>

              <Text className="ml-2 text-xs text-gray-400">
                Facultatif
              </Text>
            </View>

            <Text className="mb-4 text-sm leading-5 text-gray-500">
              Tu peux joindre un certificat médical ou tout autre
              document permettant de justifier l'absence.
            </Text>

            {document ? (
              <View className="flex-row items-center rounded-xl border border-green-200 bg-green-50 p-3">
                <View className="mr-3 rounded-lg bg-white p-2">
                  <FileText size={23} color={GREEN} />
                </View>

                <View className="flex-1">
                  <Text
                    numberOfLines={1}
                    className="font-semibold text-gray-800"
                  >
                    {document.name || "Document sélectionné"}
                  </Text>

                  <Text className="mt-1 text-xs text-gray-500">
                    {document.size != null
                      ? `${(document.size / (1024 * 1024)).toFixed(2)} Mo`
                      : "Taille non disponible"}
                  </Text>
                </View>

                <Pressable
                  onPress={handleRemoveDocument}
                  disabled={submitting}
                  className="rounded-full bg-white p-2"
                >
                  <X size={19} color={RED} />
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={handlePickDocument}
                disabled={submitting}
                className="items-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 px-4 py-6"
              >
                <View className="mb-3 rounded-full bg-white p-3">
                  <Upload size={25} color={PRIMARY} />
                </View>

                <Text className="font-semibold text-gray-800">
                  Ajouter un document
                </Text>

                <Text className="mt-2 text-center text-xs text-gray-500">
                  PDF, JPG, PNG ou WEBP
                </Text>

                <Text className="mt-1 text-xs text-gray-400">
                  Taille maximale : 10 Mo
                </Text>
              </Pressable>
            )}
          </View>

          {/* Information de validation */}
          <View className="mb-5 flex-row rounded-xl border border-blue-100 bg-blue-50 p-4">
            <ShieldCheck size={23} color={PRIMARY} />

            <View className="ml-3 flex-1">
              <Text className="font-semibold text-gray-800">
                Après l'envoi
              </Text>

              <Text className="mt-1 text-sm leading-5 text-gray-600">
                La demande sera transmise à l'administration scolaire.
                Elle restera en attente jusqu'à sa validation ou son rejet.
              </Text>
            </View>
          </View>

          {/* Erreur */}
          {!!error && (
            <View className="mb-4 flex-row items-start rounded-xl border border-red-200 bg-red-50 p-3">
              <AlertCircle size={20} color={RED} />

              <Text className="ml-2 flex-1 text-sm leading-5 text-red-700">
                {error}
              </Text>
            </View>
          )}

          {/* Bouton d'envoi */}
          <Pressable
            onPress={handleSubmit}
            disabled={submitting}
            className="flex-row items-center justify-center rounded-xl py-4"
            style={{
              backgroundColor: submitting ? "#9CA3AF" : PRIMARY,
            }}
          >
            {submitting ? (
              <>
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />

                <Text className="ml-3 font-bold text-white">
                  Envoi en cours...
                </Text>
              </>
            ) : (
              <>
                <Send size={19} color="#FFFFFF" />

                <Text className="ml-3 font-bold text-white">
                  Envoyer la justification
                </Text>
              </>
            )}
          </Pressable>

          <Text className="mt-4 text-center text-xs leading-5 text-gray-400">
            Vérifie les informations avant de soumettre ta demande.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
