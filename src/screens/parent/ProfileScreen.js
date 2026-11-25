
import React, { useEffect, useState, useCallback } from "react";

import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Image,
} from "react-native";

import {
  UserRound,
  Phone,
  Mail,
  MapPin,
  School,
  ChevronRight,
  Settings,
  ShieldCheck,
  Bell,
  CircleHelp,
  LogOut,
  Pencil,
  LockKeyhole,
  FileText,
  CheckCircle2,
  XCircle,
} from "lucide-react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import authService from "../../services/authService";
import parentService from "../../services/parentService";

// ============================================================
// THEME
// ============================================================

const PRIMARY = "#173B70";
const GOLD = "#F4B942";

// ============================================================
// HELPERS
// ============================================================

/**
 * Récupère le nom complet d'un élève.
 */
const getStudentName = (child) => {
  return (
    child?.full_name ||
    child?.fullName ||
    [
      child?.name,
      child?.surname,
      child?.given_name,
      child?.first_name,
      child?.last_name,
    ]
      .filter(Boolean)
      .join(" ") ||
    "Élève"
  );
};

/**
 * Récupère la classe d'un enfant.
 */
const getClassName = (child) => {
  const classe = child?.classe || child?.class || {};

  return (
    classe?.display_name ||
    classe?.label ||
    classe?.title ||
    child?.class_name ||
    child?.className ||
    "Classe non renseignée"
  );
};

// ============================================================
// COMPOSANT : ELEMENT DE PROFIL
// ============================================================

function ProfileItem({
  icon: Icon,
  title,
  subtitle,
  onPress,
  color = PRIMARY,
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center px-4 py-4 active:bg-gray-50"
    >
      <View className="h-11 w-11 items-center justify-center rounded-xl bg-[#F1F5F9]">
        <Icon size={21} color={color} />
      </View>

      <View className="ml-3 flex-1">
        <Text className="text-sm font-semibold text-[#182B49]">
          {title}
        </Text>

        {subtitle ? (
          <Text className="mt-1 text-xs text-gray-500">
            {subtitle}
          </Text>
        ) : null}
      </View>

      <ChevronRight size={19} color="#94A3B8" />
    </Pressable>
  );
}

// ============================================================
// COMPOSANT : SECTION
// ============================================================

function Section({ title, children }) {
  return (
    <View className="mb-5">
      <Text className="mb-3 px-1 text-sm font-bold uppercase tracking-wider text-gray-500">
        {title}
      </Text>

      <View className="overflow-hidden rounded-2xl border border-[#E5EAF1] bg-white">
        {children}
      </View>
    </View>
  );
}

// ============================================================
// COMPOSANT : ETABLISSEMENT SCOLAIRE
// ============================================================

function SchoolItem({ school, onPress }) {
  return (
    <View>
      <ProfileItem
        icon={School}
        title={school.name}
        subtitle={
          school.code
            ? `Code : ${school.code}`
            : school.address || "Établissement associé"
        }
        onPress={onPress}
      />

      {school.children?.length > 0 && (
        <View className="mb-3 ml-[68px] mr-4 rounded-xl bg-[#F5F7FB] p-3">
          <Text className="mb-2 text-xs font-bold text-[#173B70]">
            Enfants inscrits
          </Text>

          {school.children.map((child, index) => (
            <View
              key={child.id ?? `${child.name}-${index}`}
              className="mb-2 last:mb-0"
            >
              <Text className="text-xs font-semibold text-slate-700">
                {child.name}
              </Text>

              <Text className="mt-1 text-[11px] text-slate-500">
                {child.className}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

// ============================================================
// ECRAN : PROFIL PARENT
// ============================================================

export default function ProfileScreen({ navigation }) {
  const [parent, setParent] = useState(null);

  // Etablissements récupérés depuis le dashboard parent
  const [schools, setSchools] = useState([]);

  const [schoolsLoading, setSchoolsLoading] = useState(true);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // ----------------------------------------------------------
  // RECUPERATION DU PROFIL ET DES ETABLISSEMENTS
  // ----------------------------------------------------------

  const loadMyProfile = useCallback(async () => {
    try {
      setError(null);

      // ======================================================
      // 1. INFORMATIONS PERSONNELLES
      // GET /auth/me/
      // ======================================================

      const data = await authService.getMe();

      if (data?.role !== "parent") {
        throw new Error(
          "Ce compte n'est pas autorisé à accéder au profil parent."
        );
      }

      setParent(data);

      console.log("PROFILE DATA :", data?.profile);
      console.log("PHOTO URL :", data?.profile?.photo);

      // ======================================================
      // 2. INFORMATIONS SCOLAIRES
      // GET /parent/dashboard/
      // ======================================================

      try {
        setSchoolsLoading(true);

        const dashboardData =
          await parentService.getDashboard();

        console.log(
          "PARENT DASHBOARD DATA :",
          dashboardData
        );

        const children = Array.isArray(
          dashboardData?.children
        )
          ? dashboardData.children
          : [];

        const schoolsMap = new Map();

        children.forEach((child) => {
          // Même chemin de données que dans les cartes
          // du ParentDashboardScreen.
          const school = child?.classe?.school;

          if (!school?.name) {
            return;
          }

          const schoolKey = String(
            school.id ??
              school.name.trim().toLowerCase()
          );

          if (!schoolsMap.has(schoolKey)) {
            schoolsMap.set(schoolKey, {
              id: school.id ?? schoolKey,
              name: school.name,
              code: school.code || null,
              address: school.address || null,
              children: [],
            });
          }

          schoolsMap.get(schoolKey).children.push({
            id: child.id,
            name: getStudentName(child),
            className: getClassName(child),
          });
        });

        const schoolsList = Array.from(
          schoolsMap.values()
        );

        setSchools(schoolsList);

        console.log(
          "ÉTABLISSEMENTS RÉCUPÉRÉS :",
          schoolsList
        );

      } catch (dashboardError) {
        console.error(
          "Erreur récupération dashboard parent :",
          dashboardError.response?.data ||
            dashboardError.message
        );

        setSchools([]);
      } finally {
        setSchoolsLoading(false);
      }

    } catch (err) {
      console.error(
        "Erreur récupération profil :",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.detail ||
          err.response?.data?.error ||
          err.message ||
          "Impossible de récupérer votre profil."
      );

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // ----------------------------------------------------------
  // CHARGEMENT INITIAL
  // ----------------------------------------------------------

  useEffect(() => {
    loadMyProfile();
  }, [loadMyProfile]);

  // ----------------------------------------------------------
  // RECHARGER LE PROFIL AU RETOUR DE EDIT PROFILE
  // ----------------------------------------------------------

  useEffect(() => {
    const unsubscribe = navigation.addListener(
      "focus",
      () => {
        loadMyProfile();
      }
    );

    return unsubscribe;
  }, [navigation, loadMyProfile]);

  // ----------------------------------------------------------
  // ACTUALISATION MANUELLE
  // ----------------------------------------------------------

  const handleRefresh = () => {
    setRefreshing(true);
    loadMyProfile();
  };

  // ----------------------------------------------------------
  // INFORMATIONS PERSONNELLES
  // ----------------------------------------------------------

  const profile = parent?.profile || {};
  const parentInfo = parent?.parent || {};

  const profilePhoto = profile.photo || null;

  const fullName = [
    parentInfo.name || profile.first_name,
    parentInfo.surname || profile.last_name,
  ]
    .filter(Boolean)
    .join(" ") || "Nom non renseigné";

  const phone =
    parentInfo.phone ||
    parent?.phone_number ||
    "Non renseigné";

  const email =
    parent?.email ||
    profile?.email ||
    "Non renseigné";

  const address =
    parentInfo.address ||
    profile.address ||
    "Non renseignée";

  // ----------------------------------------------------------
  // STATUT DYNAMIQUE DU COMPTE
  // ----------------------------------------------------------

  const accountStatus = parent?.is_active
    ? {
        label: "Compte actif",
        description: "Votre compte est opérationnel.",
        background: "#DCFCE7",
        textColor: "#166534",
        icon: CheckCircle2,
      }
    : {
        label: "Compte désactivé",
        description: "Contactez l'administration scolaire.",
        background: "#FEE2E2",
        textColor: "#991B1B",
        icon: XCircle,
      };

  const StatusIcon = accountStatus.icon;

  // ----------------------------------------------------------
  // NAVIGATION
  // ----------------------------------------------------------

  const handleEditProfile = () => {
    navigation.navigate("EditProfile");
  };

  const handleSchoolPress = (school) => {
    navigation.navigate("SchoolDetails", {
      school,
    });
  };

  const handleChildrenPress = () => {
    navigation.navigate("Enfants");
  };

  // ----------------------------------------------------------
  // DECONNEXION
  // ----------------------------------------------------------

  const handleLogout = () => {
    Alert.alert(
      "Déconnexion",
      "Voulez-vous vraiment vous déconnecter ?",
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Se déconnecter",
          style: "destructive",

          onPress: async () => {
            try {
              await authService.logout();
            } catch (error) {
              console.error(
                "Erreur déconnexion :",
                error.message
              );
            } finally {
              const rootNavigation =
                navigation.getParent()?.getParent();

              rootNavigation?.reset({
                index: 0,
                routes: [{ name: "Welcome" }],
              });
            }
          },
        },
      ]
    );
  };

  // ----------------------------------------------------------
  // FONCTIONNALITES NON DISPONIBLES
  // ----------------------------------------------------------

  const handleComingSoon = (feature) => {
    Alert.alert(
      feature,
      "Cette fonctionnalité sera bientôt disponible."
    );
  };

  // ==========================================================
  // ETAT : CHARGEMENT
  // ==========================================================

  if (loading) {
    return (
      <SafeAreaView
        className="flex-1 items-center justify-center bg-[#F5F7FB]"
        edges={["top"]}
      >
        <ActivityIndicator
          size="large"
          color={PRIMARY}
        />

        <Text className="mt-3 text-sm text-gray-500">
          Chargement de votre profil...
        </Text>
      </SafeAreaView>
    );
  }

  // ==========================================================
  // ETAT : ERREUR
  // ==========================================================

  if (error && !parent) {
    return (
      <SafeAreaView
        className="flex-1 items-center justify-center bg-[#F5F7FB] px-6"
        edges={["top"]}
      >
        <View className="h-16 w-16 items-center justify-center rounded-full bg-red-50">
          <UserRound size={30} color="#DC2626" />
        </View>

        <Text className="mt-4 text-center text-lg font-bold text-[#173B70]">
          Profil indisponible
        </Text>

        <Text className="mt-2 text-center text-sm text-gray-500">
          {error}
        </Text>

        <Pressable
          onPress={loadMyProfile}
          className="mt-5 rounded-xl bg-[#173B70] px-6 py-3"
        >
          <Text className="font-semibold text-white">
            Réessayer
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  // ==========================================================
  // INTERFACE PRINCIPALE
  // ==========================================================

  return (
    <SafeAreaView
      className="flex-1 bg-[#F5F7FB]"
      edges={["top"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[PRIMARY]}
          />
        }
        contentContainerStyle={{
          paddingBottom: 30,
        }}
      >
        {/* HEADER */}

        <View className="px-5 pb-5 pt-3">
          <Text className="text-2xl font-extrabold text-[#173B70]">
            Mon profil
          </Text>

          <Text className="mt-1 text-sm text-gray-500">
            Gérez vos informations et votre compte.
          </Text>
        </View>

        {/* CARTE PROFIL */}

        <View className="mx-5 mb-6 overflow-hidden rounded-3xl bg-[#173B70] p-5">
          <View className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/5" />

          <View className="flex-row items-center">

            {/* PHOTO DE PROFIL */}

            <View className="h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-[#F4B942] bg-white">

              {profilePhoto ? (
                <Image
                  source={{ uri: profilePhoto }}
                  className="h-full w-full"
                  resizeMode="cover"
                  onError={(event) => {
                    console.error(
                      "Erreur chargement photo profil :",
                      event.nativeEvent
                    );
                  }}
                />
              ) : (
                <UserRound
                  size={38}
                  color={PRIMARY}
                />
              )}

            </View>

            {/* INFORMATIONS DU COMPTE */}

            <View className="ml-4 flex-1">
              <Text className="text-lg font-bold text-white">
                {fullName}
              </Text>

              <Text className="mt-1 text-sm text-blue-100">
                Parent d'élève
              </Text>

              {/* STATUT DYNAMIQUE */}

              <View
                className="mt-3 self-start flex-row items-center rounded-full px-3 py-2"
                style={{
                  backgroundColor: accountStatus.background,
                }}
              >
                <StatusIcon
                  size={15}
                  color={accountStatus.textColor}
                />

                <Text
                  className="ml-2 text-xs font-bold"
                  style={{
                    color: accountStatus.textColor,
                  }}
                >
                  {accountStatus.label}
                </Text>
              </View>

              <Text className="mt-2 text-xs text-blue-100">
                {accountStatus.description}
              </Text>
            </View>
          </View>

          {/* BOUTON MODIFICATION */}

          <Pressable
            onPress={handleEditProfile}
            className="mt-5 flex-row items-center justify-center rounded-xl bg-white/10 py-3"
          >
            <Pencil
              size={16}
              color="#FFFFFF"
            />

            <Text className="ml-2 text-sm font-semibold text-white">
              Modifier mon profil
            </Text>
          </Pressable>
        </View>

        {/* INFORMATIONS PERSONNELLES */}

        <View className="mx-5">

          <Section title="Informations personnelles">

            <ProfileItem
              icon={UserRound}
              title="Nom complet"
              subtitle={fullName}
              onPress={handleEditProfile}
            />

            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={Phone}
              title="Téléphone"
              subtitle={phone}
              onPress={handleEditProfile}
            />

            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={Mail}
              title="Adresse e-mail"
              subtitle={email}
              onPress={handleEditProfile}
            />

            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={MapPin}
              title="Adresse"
              subtitle={address}
              onPress={handleEditProfile}
            />

          </Section>

          {/* ETABLISSEMENTS SCOLAIRES */}

          <Section title="Établissement scolaire">

            {schoolsLoading ? (
              <View className="items-center py-6">
                <ActivityIndicator
                  size="small"
                  color={PRIMARY}
                />

                <Text className="mt-2 text-xs text-gray-500">
                  Chargement des établissements...
                </Text>
              </View>
            ) : schools.length > 0 ? (
              schools.map((school, index) => (
                <View
                  key={school.id ?? `${school.name}-${index}`}
                >
                  {index > 0 && (
                    <View className="mx-4 h-px bg-[#E5EAF1]" />
                  )}

                  <SchoolItem
                    school={school}
                    onPress={() =>
                      handleSchoolPress(school)
                    }
                  />
                </View>
              ))
            ) : (
              <View className="items-center px-5 py-6">
                <School
                  size={30}
                  color="#94A3B8"
                />

                <Text className="mt-3 text-center text-sm font-semibold text-[#173B70]">
                  Aucun établissement renseigné
                </Text>

                <Text className="mt-2 text-center text-xs leading-5 text-gray-500">
                  Les informations de l'établissement apparaîtront ici
                  lorsque les données scolaires de vos enfants seront
                  disponibles.
                </Text>
              </View>
            )}

            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={FileText}
              title="Mes enfants inscrits"
              subtitle="Consulter les élèves associés à mon compte"
              onPress={handleChildrenPress}
            />

          </Section>

          {/* PARAMETRES DU COMPTE */}

          <Section title="Compte et paramètres">

            <ProfileItem
              icon={LockKeyhole}
              title="Sécurité et mot de passe"
              subtitle="Modifier votre mot de passe et protéger votre compte"
              onPress={() =>
                navigation.navigate("Security")
              }
            />

            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={Bell}
              title="Notifications"
              subtitle="Gérer vos préférences"
              onPress={() =>
                handleComingSoon("Notifications")
              }
            />

            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={Settings}
              title="Paramètres"
              subtitle="Notifications et préférences de l'application"
              onPress={() =>
                navigation.navigate("Settings")
              }
            />

            <View className="mx-4 h-px bg-[#E5EAF1]" />

            <ProfileItem
              icon={ShieldCheck}
              title="Confidentialité"
              subtitle="Gérer vos données personnelles"
              onPress={() =>
                navigation.navigate("Privacy")
              }
            />

          </Section>

          {/* ASSISTANCE */}

          <Section title="Assistance">

            <ProfileItem
              icon={CircleHelp}
              title="Centre d'aide"
              subtitle="Questions fréquentes et assistance"
              onPress={() =>
                handleComingSoon("Centre d'aide")
              }
            />

          </Section>

          {/* DECONNEXION */}

          <Pressable
            onPress={handleLogout}
            className="mb-5 flex-row items-center justify-center rounded-2xl border border-red-200 bg-white py-4"
          >
            <LogOut
              size={19}
              color="#DC2626"
            />

            <Text className="ml-2 font-bold text-red-600">
              Se déconnecter
            </Text>
          </Pressable>

          <Text className="text-center text-xs text-gray-400">
            JengaSchool · Ensemble, construisons l'avenir.
          </Text>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}