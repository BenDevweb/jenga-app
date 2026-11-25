
import React, { useCallback, useEffect, useState } from "react";

import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import * as ImagePicker from "expo-image-picker";

import {
  ArrowLeft,
  UserRound,
  Phone,
  MapPin,
  Camera,
  Save,
  CalendarDays,
  GraduationCap,
  School,
} from "lucide-react-native";

import profileService from "../../services/profileService";
import parentService from "../../services/parentService";

// ============================================================
// FORM FIELD
// ============================================================

function FormField({
  label,
  value,
  onChangeText,
  icon: Icon,
  placeholder,
  keyboardType = "default",
  editable = true,
  maxLength,
}) {
  return (
    <View className="mb-5">
      <Text className="mb-2 text-sm font-semibold text-[#182B49]">
        {label}
      </Text>

      <View
        className={`flex-row items-center rounded-xl border border-[#E5EAF1] px-4 ${
          editable ? "bg-white" : "bg-gray-100"
        }`}
      >
        <Icon size={19} color="#718096" />

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#A0AEC0"
          keyboardType={keyboardType}
          editable={editable}
          maxLength={maxLength}
          autoCapitalize="sentences"
          className="ml-3 flex-1 py-4 text-sm text-[#182B49]"
        />
      </View>
    </View>
  );
}

// ============================================================
// GENDER SELECTOR
// ============================================================

function GenderSelector({ value, onChange }) {
  return (
    <View className="mb-5">
      <Text className="mb-2 text-sm font-semibold text-[#182B49]">
        Sexe *
      </Text>

      <View className="flex-row gap-3">
        {[
          { label: "Masculin", value: "M" },
          { label: "Féminin", value: "F" },
        ].map((option) => {
          const selected = value === option.value;

          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              className={`flex-1 items-center rounded-xl border py-4 ${
                selected
                  ? "border-[#173B70] bg-[#EFF4FC]"
                  : "border-[#E5EAF1] bg-white"
              }`}
            >
              <Text
                className={`font-semibold ${
                  selected ? "text-[#173B70]" : "text-gray-500"
                }`}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ============================================================
// EDIT PROFILE SCREEN
// ============================================================

export default function EditProfileScreen({ navigation }) {
  // ----------------------------------------------------------
  // FORM STATE
  // ----------------------------------------------------------

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    gender: "M",
    phone: "",
    address: "",
    birthday: "",
  });

  // ----------------------------------------------------------
  // PHOTO STATE
  // ----------------------------------------------------------

  const [photoUri, setPhotoUri] = useState(null);
  const [currentPhoto, setCurrentPhoto] = useState(null);

  // ----------------------------------------------------------
  // SCHOOL STATE
  // ----------------------------------------------------------

  const [schools, setSchools] = useState([]);
  const [schoolsLoading, setSchoolsLoading] = useState(true);

  // ----------------------------------------------------------
  // LOADING STATE
  // ----------------------------------------------------------

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ----------------------------------------------------------
  // UPDATE FORM FIELD
  // ----------------------------------------------------------

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ----------------------------------------------------------
  // FETCH SCHOOLS FROM PARENT DASHBOARD
  // ----------------------------------------------------------

  const fetchSchools = useCallback(async () => {
    try {
      setSchoolsLoading(true);

      const dashboardResponse = await parentService.getDashboard();

      const children = Array.isArray(dashboardResponse?.children)
        ? dashboardResponse.children
        : [];

      const schoolsMap = new Map();

      children.forEach((child) => {
        // Même structure que celle utilisée dans les cartes
        // des élèves du ParentDashboardScreen.
        const school = child?.classe?.school;

        if (!school?.name) {
          return;
        }

        const schoolKey = String(
          school.id ?? school.name.trim().toLowerCase()
        );

        if (!schoolsMap.has(schoolKey)) {
          schoolsMap.set(schoolKey, {
            id: school.id ?? schoolKey,
            name: school.name,
            code: school.code || null,
          });
        }
      });

      setSchools(Array.from(schoolsMap.values()));
    } catch (error) {
      console.log(
        "Erreur récupération établissements :",
        error.response?.data || error.message
      );

      setSchools([]);
    } finally {
      setSchoolsLoading(false);
    }
  }, []);

  // ----------------------------------------------------------
  // FETCH CURRENT USER PROFILE
  // ----------------------------------------------------------

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);

      const response = await profileService.getMe();

      const profile = response?.profile || {};
      const parent = response?.parent || {};

      // Photo actuellement enregistrée
      setCurrentPhoto(profile.photo || null);

      // Aucune nouvelle photo sélectionnée
      setPhotoUri(null);

      // Informations personnelles
      setForm({
        firstName:
          profile.first_name ||
          parent.name ||
          "",

        lastName:
          profile.last_name ||
          parent.surname ||
          "",

        gender:
          profile.gender ||
          (parent.gender === "FEMALE" ? "F" : "M"),

        phone:
          parent.phone ||
          response?.phone_number ||
          "",

        address:
          profile.address ||
          parent.address ||
          "",

        birthday:
          parent.birthday || "",
      });

    } catch (error) {
      console.log(
        "Erreur récupération profil :",
        error.response?.data || error.message
      );

      Alert.alert(
        "Erreur",
        "Impossible de récupérer vos informations personnelles."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ----------------------------------------------------------
  // INITIAL LOAD
  // ----------------------------------------------------------

  useEffect(() => {
    fetchProfile();
    fetchSchools();
  }, [fetchProfile, fetchSchools]);

  // ----------------------------------------------------------
  // SELECT PROFILE PHOTO
  // ----------------------------------------------------------

  const handleSelectPhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission nécessaire",
          "Autorisez l'accès à votre galerie pour sélectionner une photo."
        );

        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const selectedAsset = result.assets[0];

      setPhotoUri(selectedAsset.uri);
    } catch (error) {
      console.log(
        "Erreur sélection photo :",
        error.message
      );

      Alert.alert(
        "Erreur",
        "Impossible d'ouvrir votre galerie."
      );
    }
  };

  // ----------------------------------------------------------
  // REMOVE SELECTED PHOTO
  // ----------------------------------------------------------

  const handleRemoveSelectedPhoto = () => {
    setPhotoUri(null);
  };

  // ----------------------------------------------------------
  // BUILD IMAGE FILE FOR FORMDATA
  // ----------------------------------------------------------

  const appendPhotoToFormData = (formData, uri) => {
    if (!uri) return;

    const filename = uri.split("/").pop() || "profile.jpg";
    const extension = filename.split(".").pop()?.toLowerCase();

    const mimeTypes = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
    };

    const type = mimeTypes[extension] || "image/jpeg";

    formData.append("photo", {
      uri,
      name: filename,
      type,
    });
  };

  // ----------------------------------------------------------
  // SAVE PROFILE
  // ----------------------------------------------------------

  const handleSave = async () => {
    if (saving) {
      return;
    }

    // Required fields validation
    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.gender ||
      !form.address.trim()
    ) {
      Alert.alert(
        "Informations manquantes",
        "Le prénom, le nom, le sexe et l'adresse sont obligatoires."
      );

      return;
    }

    // Birthday validation
    if (
      form.birthday.trim() &&
      !/^\d{4}-\d{2}-\d{2}$/.test(form.birthday.trim())
    ) {
      Alert.alert(
        "Date invalide",
        "Veuillez utiliser le format AAAA-MM-JJ. Exemple : 1998-05-12."
      );

      return;
    }

    try {
      setSaving(true);

      // FormData pour transmettre les champs et le fichier
      const formData = new FormData();

      formData.append("first_name", form.firstName);
      formData.append("last_name", form.lastName);
      formData.append("gender", form.gender);
      formData.append("address", form.address);

      if (form.birthday) {
        formData.append("birthday", form.birthday);
      }

      if (photoUri) {
        appendPhotoToFormData(formData, photoUri);
      }

      const response = await profileService.updateMyProfile(formData);

      // Mettre à jour l'aperçu après succès
      if (response?.profile?.photo) {
        setCurrentPhoto(response.profile.photo);
      } else if (photoUri) {
        setCurrentPhoto(photoUri);
      }

      setPhotoUri(null);

      Alert.alert(
        "Profil mis à jour",
        response?.message ||
          "Vos informations ont été enregistrées avec succès.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.log(
        "Erreur modification profil :",
        error.response?.data || error.message
      );

      const data = error.response?.data;

      let message =
        data?.detail ||
        data?.message ||
        data?.error;

      if (!message && data && typeof data === "object") {
        message = Object.values(data)
          .flat()
          .join("\n");
      }

      Alert.alert(
        "Erreur",
        message || "Impossible d'enregistrer vos modifications."
      );
    } finally {
      setSaving(false);
    }
  };

  // ----------------------------------------------------------
  // LOADING SCREEN
  // ----------------------------------------------------------

  if (loading) {
    return (
      <SafeAreaView
        className="flex-1 items-center justify-center bg-[#F5F7FB]"
        edges={["top"]}
      >
        <ActivityIndicator
          size="large"
          color="#173B70"
        />

        <Text className="mt-3 text-sm text-gray-500">
          Chargement de votre profil...
        </Text>
      </SafeAreaView>
    );
  }

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <SafeAreaView
      className="flex-1 bg-[#F5F7FB]"
      edges={["top"]}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* HEADER */}

        <View className="flex-row items-center border-b border-[#E5EAF1] bg-white px-5 py-4">
          <Pressable
            onPress={() => navigation.goBack()}
            className="mr-4 h-10 w-10 items-center justify-center rounded-xl bg-[#F1F5F9]"
          >
            <ArrowLeft
              size={21}
              color="#173B70"
            />
          </Pressable>

          <View>
            <Text className="text-lg font-bold text-[#173B70]">
              Modifier mon profil
            </Text>

            <Text className="text-xs text-gray-500">
              Mettez à jour vos informations personnelles
            </Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: 35,
          }}
          keyboardShouldPersistTaps="handled"
        >
          {/* AVATAR */}

          <View className="items-center py-7">
            <View className="relative">
              <View className="h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-[#F4B942] bg-[#E8EEF7]">
                {photoUri || currentPhoto ? (
                  <Image
                    source={{
                      uri: photoUri || currentPhoto,
                    }}
                    className="h-full w-full"
                    resizeMode="cover"
                  />
                ) : (
                  <UserRound
                    size={55}
                    color="#173B70"
                  />
                )}
              </View>

              <Pressable
                onPress={handleSelectPhoto}
                disabled={saving}
                className="absolute bottom-0 right-0 h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#173B70]"
              >
                <Camera
                  size={18}
                  color="#FFFFFF"
                />
              </Pressable>
            </View>

            <Text className="mt-3 text-base font-bold text-[#173B70]">
              Photo de profil
            </Text>

            <Text className="mt-1 text-xs text-gray-500">
              {photoUri
                ? "Nouvelle photo sélectionnée"
                : "Personnalisez votre compte parent"}
            </Text>

            {photoUri && (
              <Pressable
                onPress={handleRemoveSelectedPhoto}
                className="mt-2"
              >
                <Text className="text-xs font-semibold text-red-500">
                  Annuler la sélection
                </Text>
              </Pressable>
            )}
          </View>

          {/* SCHOOL INFORMATION */}

          <View className="mx-5 mb-5 rounded-2xl border border-[#E5EAF1] bg-white p-5">
            <View className="mb-4 flex-row items-center">
              <View className="h-9 w-9 items-center justify-center rounded-lg bg-[#EFF4FC]">
                <GraduationCap
                  size={20}
                  color="#173B70"
                />
              </View>

              <View className="ml-3 flex-1">
                <Text className="text-base font-bold text-[#173B70]">
                  Établissement(s) scolaire(s)
                </Text>

                <Text className="text-xs text-gray-500">
                  Établissements associés à vos enfants
                </Text>
              </View>
            </View>

            {schoolsLoading ? (
              <View className="flex-row items-center py-3">
                <ActivityIndicator
                  size="small"
                  color="#173B70"
                />

                <Text className="ml-3 text-sm text-gray-500">
                  Chargement des établissements...
                </Text>
              </View>
            ) : schools.length > 0 ? (
              schools.map((school) => (
                <View
                  key={String(school.id)}
                  className="mb-3 flex-row items-center rounded-xl border border-[#E5EAF1] bg-[#F8FAFD] p-4"
                >
                  <View className="h-10 w-10 items-center justify-center rounded-lg bg-[#EFF4FC]">
                    <School
                      size={20}
                      color="#173B70"
                    />
                  </View>

                  <View className="ml-3 flex-1">
                    <Text className="text-sm font-bold text-[#182B49]">
                      {school.name}
                    </Text>

                    {school.code ? (
                      <Text className="mt-1 text-xs text-gray-500">
                        Code : {school.code}
                      </Text>
                    ) : null}
                  </View>
                </View>
              ))
            ) : (
              <View className="rounded-xl bg-[#F8FAFD] p-4">
                <Text className="text-sm text-gray-500">
                  Aucun établissement scolaire associé à vos enfants n'a été trouvé.
                </Text>
              </View>
            )}

            <Text className="mt-1 text-xs leading-5 text-gray-400">
              Ces informations proviennent automatiquement de vos enfants inscrits.
              Elles ne sont pas modifiables depuis cet écran.
            </Text>
          </View>

          {/* FORM */}

          <View className="mx-5 rounded-2xl border border-[#E5EAF1] bg-white p-5">
            <View className="mb-5 flex-row items-center">
              <View className="h-9 w-9 items-center justify-center rounded-lg bg-[#EFF4FC]">
                <UserRound
                  size={19}
                  color="#173B70"
                />
              </View>

              <Text className="ml-3 text-base font-bold text-[#173B70]">
                Informations personnelles
              </Text>
            </View>

            <FormField
              label="Prénom *"
              value={form.firstName}
              onChangeText={(value) =>
                updateField("firstName", value)
              }
              icon={UserRound}
              placeholder="Votre prénom"
            />

            <FormField
              label="Nom *"
              value={form.lastName}
              onChangeText={(value) =>
                updateField("lastName", value)
              }
              icon={UserRound}
              placeholder="Votre nom"
            />

            <GenderSelector
              value={form.gender}
              onChange={(value) =>
                updateField("gender", value)
              }
            />

            <FormField
              label="Numéro de téléphone"
              value={form.phone}
              icon={Phone}
              placeholder="Votre numéro de téléphone"
              editable={false}
            />

            <FormField
              label="Date de naissance"
              value={form.birthday}
              onChangeText={(value) =>
                updateField("birthday", value)
              }
              icon={CalendarDays}
              placeholder="AAAA-MM-JJ"
            />

            <FormField
              label="Adresse physique *"
              value={form.address}
              onChangeText={(value) =>
                updateField("address", value)
              }
              icon={MapPin}
              placeholder="Votre adresse"
            />

            {/* INFORMATION */}

            <View className="mb-5 rounded-xl bg-[#FFF8E8] p-3">
              <Text className="text-xs leading-5 text-[#856404]">
                Les informations personnelles modifiées seront
                synchronisées entre votre profil général et votre
                fiche parent. Votre numéro de téléphone reste
                non modifiable depuis cet écran.
              </Text>
            </View>

            {/* SAVE BUTTON */}

            <Pressable
              onPress={handleSave}
              disabled={saving}
              className={`flex-row items-center justify-center rounded-xl py-4 ${
                saving ? "bg-gray-400" : "bg-[#173B70]"
              }`}
            >
              {saving ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <Save
                  size={19}
                  color="#FFFFFF"
                />
              )}

              <Text className="ml-2 font-bold text-white">
                {saving
                  ? "Enregistrement..."
                  : "Enregistrer les modifications"}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}