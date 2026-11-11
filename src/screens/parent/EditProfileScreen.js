
import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  ArrowLeft,
  UserRound,
  Phone,
  Mail,
  MapPin,
  Camera,
  Save,
  CheckCircle2,
} from "lucide-react-native";

const initialProfile = {
  firstName: "Béni",
  lastName: "Bimpula",
  phone: "+243 812 345 678",
  email: "beni.parent@email.com",
  address: "Kinshasa, RDC",
};

function FormField({
  label,
  value,
  onChangeText,
  icon: Icon,
  placeholder,
  keyboardType = "default",
}) {
  return (
    <View className="mb-5">
      <Text className="mb-2 text-sm font-semibold text-[#182B49]">
        {label}
      </Text>

      <View className="flex-row items-center rounded-xl border border-[#E5EAF1] bg-white px-4">
        <Icon size={19} color="#718096" />

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#A0AEC0"
          keyboardType={keyboardType}
          autoCapitalize={keyboardType === "email-address" ? "none" : "sentences"}
          className="ml-3 flex-1 py-4 text-sm text-[#182B49]"
        />
      </View>
    </View>
  );
}

export default function EditProfileScreen({ navigation }) {
  const [form, setForm] = useState(initialProfile);
  const [saving, setSaving] = useState(false);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSave = () => {
    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.phone.trim()
    ) {
      Alert.alert(
        "Informations manquantes",
        "Le prénom, le nom et le téléphone sont obligatoires."
      );
      return;
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      Alert.alert(
        "Adresse e-mail invalide",
        "Veuillez saisir une adresse e-mail valide."
      );
      return;
    }

    setSaving(true);

    // Enregistrement local provisoire.
    // Le branchement à l'API sera réalisé ultérieurement.
    setTimeout(() => {
      setSaving(false);

      Alert.alert(
        "Modifications enregistrées",
        "Vos informations ont été validées dans cette démonstration.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    }, 500);
  };

  return (
    <SafeAreaView
      className="flex-1 bg-[#F5F7FB]"
      edges={["top"]}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View className="flex-row items-center border-b border-[#E5EAF1] bg-white px-5 py-4">
          <Pressable
            onPress={() => navigation.goBack()}
            className="mr-4 h-10 w-10 items-center justify-center rounded-xl bg-[#F1F5F9]"
          >
            <ArrowLeft size={21} color="#173B70" />
          </Pressable>

          <View>
            <Text className="text-lg font-bold text-[#173B70]">
              Modifier mon profil
            </Text>
            <Text className="text-xs text-gray-500">
              Mettez à jour vos informations
            </Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 35 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Avatar */}
          <View className="items-center py-7">
            <View className="relative">
              <View className="h-28 w-28 items-center justify-center rounded-full border-4 border-[#F4B942] bg-[#E8EEF7]">
                <UserRound size={55} color="#173B70" />
              </View>

              <Pressable
                onPress={() =>
                  Alert.alert(
                    "Photo de profil",
                    "La sélection d'une photo sera ajoutée prochainement."
                  )
                }
                className="absolute bottom-0 right-0 h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#173B70]"
              >
                <Camera size={18} color="#FFFFFF" />
              </Pressable>
            </View>

            <Text className="mt-3 text-base font-bold text-[#173B70]">
              Photo de profil
            </Text>

            <Text className="mt-1 text-xs text-gray-500">
              Personnalisez votre compte parent
            </Text>
          </View>

          {/* Form */}
          <View className="mx-5 rounded-2xl border border-[#E5EAF1] bg-white p-5">
            <View className="mb-5 flex-row items-center">
              <View className="h-9 w-9 items-center justify-center rounded-lg bg-[#EFF4FC]">
                <UserRound size={19} color="#173B70" />
              </View>

              <Text className="ml-3 text-base font-bold text-[#173B70]">
                Informations personnelles
              </Text>
            </View>

            <FormField
              label="Prénom *"
              value={form.firstName}
              onChangeText={(value) => updateField("firstName", value)}
              icon={UserRound}
              placeholder="Votre prénom"
            />

            <FormField
              label="Nom *"
              value={form.lastName}
              onChangeText={(value) => updateField("lastName", value)}
              icon={UserRound}
              placeholder="Votre nom"
            />

            <FormField
              label="Numéro de téléphone *"
              value={form.phone}
              onChangeText={(value) => updateField("phone", value)}
              icon={Phone}
              placeholder="+243 ..."
              keyboardType="phone-pad"
            />

            <FormField
              label="Adresse e-mail"
              value={form.email}
              onChangeText={(value) => updateField("email", value)}
              icon={Mail}
              placeholder="exemple@email.com"
              keyboardType="email-address"
            />

            <FormField
              label="Adresse physique"
              value={form.address}
              onChangeText={(value) => updateField("address", value)}
              icon={MapPin}
              placeholder="Votre adresse"
            />

            <View className="mb-5 rounded-xl bg-[#FFF8E8] p-3">
              <Text className="text-xs leading-5 text-[#856404]">
                * Les champs marqués d'un astérisque sont obligatoires.
                Vos informations seront synchronisées avec le système
                scolaire lorsque le backend sera connecté.
              </Text>
            </View>

            <Pressable
              onPress={handleSave}
              disabled={saving}
              className={`flex-row items-center justify-center rounded-xl py-4 ${
                saving ? "bg-gray-400" : "bg-[#173B70]"
              }`}
            >
              {saving ? (
                <CheckCircle2 size={19} color="#FFFFFF" />
              ) : (
                <Save size={19} color="#FFFFFF" />
              )}

              <Text className="ml-2 font-bold text-white">
                {saving ? "Enregistrement..." : "Enregistrer les modifications"}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}