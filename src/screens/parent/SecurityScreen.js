
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
} from "react-native";
import {
  ArrowLeft,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function PasswordField({ label, value, onChangeText, visible, onToggle }) {
  return (
    <View className="mb-4">
      <Text className="mb-2 text-sm font-bold text-[#182B49]">
        {label}
      </Text>

      <View className="flex-row items-center rounded-xl border border-[#E5EAF1] bg-white px-4">
        <LockKeyhole size={18} color="#718096" />

        <TextInput
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!visible}
          placeholder="Saisissez votre mot de passe"
          placeholderTextColor="#A0AEC0"
          autoCapitalize="none"
          className="ml-3 flex-1 py-4 text-sm text-[#182B49]"
        />

        <Pressable onPress={onToggle} hitSlop={10}>
          {visible ? (
            <EyeOff size={19} color="#718096" />
          ) : (
            <Eye size={19} color="#718096" />
          )}
        </Pressable>
      </View>
    </View>
  );
}

export default function SecurityScreen({ navigation }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [saving, setSaving] = useState(false);

  const isLongEnough = newPassword.length >= 8;
  const hasNumber = /\d/.test(newPassword);
  const hasLetter = /[a-zA-Z]/.test(newPassword);
  const passwordsMatch =
    newPassword.length > 0 && newPassword === confirmPassword;

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Champs incomplets", "Veuillez remplir tous les champs.");
      return;
    }

    if (!isLongEnough || !hasNumber || !hasLetter) {
      Alert.alert(
        "Mot de passe insuffisant",
        "Utilisez au moins 8 caractères, avec des lettres et des chiffres."
      );
      return;
    }

    if (!passwordsMatch) {
      Alert.alert(
        "Confirmation incorrecte",
        "Les deux nouveaux mots de passe ne correspondent pas."
      );
      return;
    }

    setSaving(true);

    // Simulation locale : aucune modification réelle du compte.
    setTimeout(() => {
      setSaving(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      Alert.alert(
        "Démonstration",
        "La validation du formulaire fonctionne. Le changement réel du mot de passe sera connecté au backend."
      );
    }, 500);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]" edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 35 }}
      >
        <View className="flex-row items-center px-5 pb-5 pt-3">
          <Pressable
            onPress={() => navigation.goBack()}
            className="mr-4 h-11 w-11 items-center justify-center rounded-xl bg-white"
          >
            <ArrowLeft size={22} color="#173B70" />
          </Pressable>

          <View>
            <Text className="text-xl font-extrabold text-[#173B70]">
              Sécurité
            </Text>
            <Text className="mt-1 text-xs text-gray-500">
              Protégez votre compte parent
            </Text>
          </View>
        </View>

        <View className="mx-5 mb-6 rounded-3xl bg-[#173B70] p-5">
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <ShieldCheck size={30} color="#F4B942" />
          </View>

          <Text className="mt-4 text-lg font-extrabold text-white">
            Votre compte est important
          </Text>

          <Text className="mt-2 text-sm leading-5 text-blue-100">
            Utilisez un mot de passe robuste et ne le partagez avec personne.
          </Text>
        </View>

        <View className="mx-5 rounded-2xl border border-[#E5EAF1] bg-white p-5">
          <Text className="mb-1 text-base font-extrabold text-[#182B49]">
            Modifier le mot de passe
          </Text>

          <Text className="mb-5 text-xs leading-5 text-gray-500">
            Saisissez votre mot de passe actuel, puis choisissez un nouveau mot de passe.
          </Text>

          <PasswordField
            label="Mot de passe actuel"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            visible={showCurrent}
            onToggle={() => setShowCurrent(!showCurrent)}
          />

          <PasswordField
            label="Nouveau mot de passe"
            value={newPassword}
            onChangeText={setNewPassword}
            visible={showNew}
            onToggle={() => setShowNew(!showNew)}
          />

          <PasswordField
            label="Confirmer le nouveau mot de passe"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            visible={showConfirm}
            onToggle={() => setShowConfirm(!showConfirm)}
          />

          <View className="mb-5 rounded-xl bg-[#F5F7FB] p-4">
            <Text className="mb-3 text-xs font-extrabold text-[#182B49]">
              Votre mot de passe doit contenir :
            </Text>

            {[
              { label: "Au moins 8 caractères", valid: isLongEnough },
              { label: "Au moins une lettre", valid: hasLetter },
              { label: "Au moins un chiffre", valid: hasNumber },
              {
                label: "Les deux mots de passe correspondent",
                valid: passwordsMatch,
              },
            ].map((item, index) => (
              <View key={index} className="mb-2 flex-row items-center">
                <CheckCircle2
                  size={15}
                  color={item.valid ? "#16A36A" : "#A0AEC0"}
                />
                <Text
                  className={`ml-2 text-xs ${
                    item.valid ? "text-green-700" : "text-gray-500"
                  }`}
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </View>

          <Pressable
            onPress={handleChangePassword}
            disabled={saving}
            className={`items-center rounded-xl py-4 ${
              saving ? "bg-gray-400" : "bg-[#173B70]"
            }`}
          >
            <Text className="text-sm font-extrabold text-white">
              {saving ? "Validation..." : "Mettre à jour le mot de passe"}
            </Text>
          </Pressable>
        </View>

        <View className="mx-5 mt-5 rounded-2xl border border-blue-100 bg-blue-50 p-4">
          <Text className="text-sm font-bold text-[#173B70]">
            Conseil de sécurité
          </Text>
          <Text className="mt-2 text-xs leading-5 text-[#475569]">
            Évitez de réutiliser le même mot de passe sur plusieurs applications.
            Ne communiquez jamais vos identifiants à un tiers.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}