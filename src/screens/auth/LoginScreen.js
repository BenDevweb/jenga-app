
import React, { useState } from "react";
import authService from "../../services/authService";

import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  ArrowLeft,
  GraduationCap,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react-native";

const PRIMARY = "#173B70";
const GOLD = "#F4B942";

export default function LoginScreen({ navigation }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // =====================================================
  // CONNEXION UTILISATEUR
  // =====================================================

  const handleLogin = async () => {
    if (loading) return;

    setError("");

    if (!phone.trim() || !password.trim()) {
      setError(
        "Veuillez renseigner votre numéro et votre mot de passe."
      );
      return;
    }

    try {
      setLoading(true);

      // 1. Authentification et sauvegarde des JWT.
      const result = await authService.login(
        phone.trim(),
        password
      );

      if (!result?.success) {
        throw new Error("La connexion a échoué.");
      }

      // 2. Récupérer le profil réel depuis Django.
      const user = await authService.getMe();

      if (!user || !user.id || !user.role) {
        throw new Error(
          "Les informations utilisateur sont absentes."
        );
      }

      console.log("Connexion réussie :", {
        userId: user.id,
        role: user.role,
        hasParentAccess: user.has_parent_access,
      });

      // 3. Vérifier l'accès au portail Parent.
      // Ne pas utiliser user.role === "parent".
      if (user.has_parent_access === true) {
        navigation.replace("Parent", {
          screen: "ParentTabs",
          params: {
            screen: "Accueil",
            params: {
              user,
            },
          },
        });

        return;
      }

      // 4. Aucun accès Parent.
      // L'espace professionnel sera traité par le navigateur
      // correspondant à son rôle.
      setError(
        `Connexion réussie, mais l'espace professionnel "${user.role}" n'est pas encore configuré.`
      );

    } catch (err) {
      console.error(
        "Erreur de connexion :",
        err.response?.status || err.message
      );

      const message =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.response?.data?.non_field_errors?.[0] ||
        err.message ||
        "Impossible de se connecter. Vérifiez vos identifiants.";

      setError(message);

    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // INTERFACE UTILISATEUR
  // =====================================================

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow px-6 pb-8"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* EN-TÊTE */}
          <View className="pt-4">
            <Pressable
              onPress={() => navigation.goBack()}
              className="h-11 w-11 items-center justify-center rounded-full bg-slate-100"
            >
              <ArrowLeft size={23} color={PRIMARY} />
            </Pressable>
          </View>

          {/* PRÉSENTATION */}
          <View className="mt-12 items-center">
            <View className="h-24 w-24 items-center justify-center rounded-3xl bg-blue-50">
              <GraduationCap size={57} color={PRIMARY} />
            </View>

            <Text className="mt-7 text-3xl font-extrabold text-[#173B70]">
              Bienvenue !
            </Text>

            <Text className="mt-3 text-center text-base leading-6 text-gray-500">
              Connectez-vous à votre espace pour suivre
              la scolarité de votre enfant.
            </Text>
          </View>

          {/* FORMULAIRE */}
          <View className="mt-10">
            <Text className="mb-2 text-sm font-bold text-[#173B70]">
              Numéro de téléphone
            </Text>

            <View className="h-14 flex-row items-center rounded-2xl border border-slate-200 bg-slate-50 px-4">
              <Phone size={20} color="#718096" />

              <TextInput
                className="ml-3 flex-1 text-base text-slate-800"
                placeholder="Ex : 0812345678"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={(value) => {
                  setPhone(value);
                  setError("");
                }}
                returnKeyType="next"
                editable={!loading}
                autoCapitalize="none"
              />
            </View>

            <Text className="mb-2 mt-6 text-sm font-bold text-[#173B70]">
              Mot de passe
            </Text>

            <View className="h-14 flex-row items-center rounded-2xl border border-slate-200 bg-slate-50 px-4">
              <LockKeyhole size={20} color="#718096" />

              <TextInput
                className="ml-3 flex-1 text-base text-slate-800"
                placeholder="Entrez votre mot de passe"
                placeholderTextColor="#94A3B8"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setError("");
                }}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                editable={!loading}
                autoCapitalize="none"
              />

              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? (
                  <EyeOff size={20} color="#718096" />
                ) : (
                  <Eye size={20} color="#718096" />
                )}
              </Pressable>
            </View>

            {/* MOT DE PASSE OUBLIÉ */}
            <Pressable
              onPress={() => navigation.navigate("ForgotPassword")}
              className="mt-4 self-end"
              disabled={loading}
            >
              <Text className="text-sm font-semibold text-[#173B70]">
                Mot de passe oublié ?
              </Text>
            </Pressable>

            {/* ERREUR */}
            {error ? (
              <View className="mt-5 rounded-xl bg-red-50 p-3">
                <Text className="text-sm text-red-600">
                  {error}
                </Text>
              </View>
            ) : null}

            {/* CONNEXION */}
            <Pressable
              onPress={handleLogin}
              disabled={loading}
              className="mt-8 h-14 flex-row items-center justify-center rounded-2xl bg-[#173B70] active:opacity-80"
              style={{
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Text className="mr-3 text-base font-bold text-white">
                    Se connecter
                  </Text>

                  <ArrowRight size={20} color="#FFFFFF" />
                </>
              )}
            </Pressable>
          </View>

          {/* PIED DE PAGE */}
          <View className="mt-auto items-center pt-12">
            <View
              className="mb-4 h-1 w-12 rounded-full"
              style={{ backgroundColor: GOLD }}
            />

            <Text className="text-center text-xs text-gray-400">
              JengaSchool · L'éducation, notre priorité
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}