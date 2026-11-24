
import React, { useCallback, useEffect, useState } from "react";

import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Image,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import {
  ArrowLeft,
  Users,
  GraduationCap,
  School,
  FileText,
  ChevronRight,
  Search,
  X,
  RefreshCw,
  UserRound,
  AlertCircle,
} from "lucide-react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import parentService from "../../services/parentService";

// Palette des avatars
const AVATAR_COLORS = [
  { color: "#DBEAFE", textColor: "#1D4ED8" },
  { color: "#FCE7F3", textColor: "#BE185D" },
  { color: "#DCFCE7", textColor: "#15803D" },
  { color: "#FEF3C7", textColor: "#B45309" },
  { color: "#EDE9FE", textColor: "#6D28D9" },
];

// Génération des initiales
const getInitials = (fullName = "") => {
  return fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
};

// Couleur d'avatar stable selon l'identifiant
const getAvatarStyle = (id) => {
  const index = Math.abs(Number(id) || 0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
};

// Adaptation des données API à l'interface mobile
const mapStudent = (student) => {
  const fullName =
    student.full_name ||
    `${student.name || ""} ${student.surname || ""} ${student.given_name || ""}`.trim();

  const avatar = getAvatarStyle(student.id);

  const classe = student.classe;
  const school = classe?.school;

  return {
    ...student,

    fullName,

    className: classe
      ? classe.display_name ||
        `${classe.title || ""} ${classe.level || ""}`.trim()
      : "Classe non attribuée",

    // Informations de l'établissement
    schoolName: school?.name || "Établissement non renseigné",
    schoolCode: school?.code || null,

    matricule: student.matricule || "Non attribué",

    status: student.status_label || student.status || "Non renseigné",

    initials: getInitials(fullName),

    color: avatar.color,
    textColor: avatar.textColor,

    // Compatibilité avec certaines propriétés de StudentDetails
    dateOfBirth: student.birthday || null,
    academicYear: classe?.academic_year || null,
    section: classe?.study_cycle_label || classe?.study_cycle || null,
    classroom: classe?.title || null,

    // Les informations non fournies par cette API restent null.
    attendanceRate: student.attendance?.attendance_rate ?? 0,
    absences: student.attendance?.absent ?? 0,
  };
};

// Couleurs des statuts
const getStatusStyle = (status) => {
  switch (status) {
    case "active":
      return {
        backgroundColor: "#DCFCE7",
        color: "#15803D",
      };

    case "pending":
      return {
        backgroundColor: "#FEF3C7",
        color: "#B45309",
      };

    case "suspended":
      return {
        backgroundColor: "#FEE2E2",
        color: "#B91C1C",
      };

    case "transferred":
      return {
        backgroundColor: "#DBEAFE",
        color: "#1D4ED8",
      };

    case "withdrawn":
      return {
        backgroundColor: "#F1F5F9",
        color: "#64748B",
      };

    default:
      return {
        backgroundColor: "#F1F5F9",
        color: "#475569",
      };
  }
};

// Carte individuelle d'un enfant
function ChildCard({ child, navigation }) {
  const handleDetails = () => {
    navigation.navigate("StudentDetails", {
      child,
    });
  };

  const statusStyle = getStatusStyle(
    child.status === "Élève actif"
      ? "active"
      : child.status === "En attente d'inscription"
        ? "pending"
        : child.status
  );

  return (
    <View className="mb-4 overflow-hidden rounded-2xl border border-[#E5EAF1] bg-white">

      <View className="flex-row items-center p-4">

        {/* Avatar ou photo */}
        {child.photo ? (
          <Image
            source={{ uri: child.photo }}
            className="h-16 w-16 rounded-2xl"
            resizeMode="cover"
          />
        ) : (
          <View
            className="h-16 w-16 items-center justify-center rounded-2xl"
            style={{ backgroundColor: child.color }}
          >
            <Text
              className="text-lg font-extrabold"
              style={{ color: child.textColor }}
            >
              {child.initials || "?"}
            </Text>
          </View>
        )}

        {/* Informations de l'élève */}
        <View className="ml-3 flex-1">

          <Text
            className="text-base font-extrabold text-[#182B49]"
            numberOfLines={1}
          >
            {child.fullName}
          </Text>

          {/* Établissement scolaire */}
          <View className="mt-1 flex-row items-center">
            <School size={13} color="#718096" />

            <Text
              className="ml-1 flex-1 text-xs text-gray-500"
              numberOfLines={1}
            >
              {child.schoolName}
            </Text>
          </View>

          {/* Classe */}
          <View className="mt-1 flex-row items-center">
            <GraduationCap size={14} color="#718096" />

            <Text className="ml-1 flex-1 text-xs text-gray-500">
              {child.className}
            </Text>
          </View>

          {/* Matricule */}
          <Text className="mt-1 text-xs text-gray-400">
            Matricule : {child.matricule}
          </Text>
        </View>

        {/* Statut */}
        <View
          className="rounded-full px-2 py-1"
          style={{ backgroundColor: statusStyle.backgroundColor }}
        >
          <Text
            className="text-[10px] font-bold"
            style={{ color: statusStyle.color }}
          >
            {child.status}
          </Text>
        </View>
      </View>

      <View className="mx-4 h-px bg-[#E5EAF1]" />

      <Pressable
        onPress={handleDetails}
        className="flex-row items-center justify-between px-4 py-3 active:bg-gray-50"
      >
        <Text className="text-xs font-bold text-[#173B70]">
          Consulter la fiche complète de l'élève
        </Text>

        <ChevronRight size={17} color="#173B70" />
      </Pressable>
    </View>
  );
}

// Filtre par classe
function ClassFilter({ classes, selectedClassId, onSelect }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingRight: 10 }}
    >
      <Pressable
        onPress={() => onSelect(null)}
        className={`mr-2 rounded-full px-4 py-2 ${
          selectedClassId === null
            ? "bg-[#173B70]"
            : "bg-white border border-gray-200"
        }`}
      >
        <Text
          className={`text-xs font-bold ${
            selectedClassId === null ? "text-white" : "text-gray-600"
          }`}
        >
          Toutes les classes
        </Text>
      </Pressable>

      {classes.map((classe) => {
        const id = String(classe.id);
        const selected = selectedClassId === id;

        return (
          <Pressable
            key={id}
            onPress={() => onSelect(id)}
            className={`mr-2 rounded-full px-4 py-2 ${
              selected
                ? "bg-[#173B70]"
                : "bg-white border border-gray-200"
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                selected ? "text-white" : "text-gray-600"
              }`}
            >
              {classe.display_name ||
                `${classe.title || ""} ${classe.level || ""}`.trim()}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// Écran principal : Mes enfants
export default function MyChildrenScreen({ navigation }) {
  const [children, setChildren] = useState([]);
  const [classes, setClasses] = useState([]);

  const [totalChildren, setTotalChildren] = useState(0);
  const [filteredCount, setFilteredCount] = useState(0);

  const [search, setSearch] = useState("");
  const [selectedClassId, setSelectedClassId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Établissements associés aux enfants
  const schoolNames = [
    ...new Set(
      children
        .map((child) => child.schoolName)
        .filter(
          (name) =>
            name && name !== "Établissement non renseigné"
        )
    ),
  ];

  const schoolLabel =
    schoolNames.length === 1
      ? schoolNames[0]
      : schoolNames.length > 1
        ? `${schoolNames.length} établissements associés`
        : "Établissement non renseigné";

  // Chargement du tableau de bord parent
  const loadDashboard = useCallback(async (showLoader = true) => {
    if (showLoader) {
      setLoading(true);
    }

    setError(null);

    try {
      const params = {};

      if (search.trim()) {
        params.search = search.trim();
      }

      if (selectedClassId) {
        params.classe_id = selectedClassId;
      }

      const data = await parentService.getDashboard(params);

      const formattedChildren = (data.children || []).map(mapStudent);

      setChildren(formattedChildren);
      setClasses(data.classes || []);

      setTotalChildren(data.children_count || 0);
      setFilteredCount(data.filtered_count ?? formattedChildren.length);

    } catch (err) {
      console.log("\n========== ERREUR MES ENFANTS ==========");
      console.log("Message :", err.message);
      console.log("URL :", err.config?.url);
      console.log("Méthode :", err.config?.method);
      console.log("Status HTTP :", err.response?.status);
      console.log("Réponse backend :", err.response?.data);
      console.log("Code erreur :", err.code);
      console.log("========================================\n");

      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "Impossible de récupérer les informations des enfants."
      );

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, selectedClassId]);

  // Chargement initial et recherche avec délai
  useEffect(() => {
    const timeout = setTimeout(() => {
      loadDashboard();
    }, search.trim() ? 350 : 0);

    return () => clearTimeout(timeout);
  }, [loadDashboard]);

  // Actualisation manuelle
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboard(false);
  };

  const handleRetry = () => {
    loadDashboard();
  };

  const clearSearch = () => {
    setSearch("");
  };

  return (
    <SafeAreaView
      className="flex-1 bg-[#F5F7FB]"
      edges={["top"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={["#173B70"]}
            tintColor="#173B70"
          />
        }
        contentContainerStyle={{ paddingBottom: 30 }}
      >

        {/* En-tête */}
        <View className="flex-row items-center px-5 pb-5 pt-3">

          <Pressable
            onPress={() => navigation.goBack()}
            className="mr-4 h-11 w-11 items-center justify-center rounded-xl bg-white"
          >
            <ArrowLeft size={22} color="#173B70" />
          </Pressable>

          <View className="flex-1">
            <Text className="text-xl font-extrabold text-[#173B70]">
              Mes enfants
            </Text>

            <Text className="mt-1 text-xs text-gray-500">
              Suivez les élèves associés à votre compte
            </Text>
          </View>

          <Pressable
            onPress={handleRefresh}
            className="h-10 w-10 items-center justify-center rounded-xl bg-white"
          >
            <RefreshCw size={18} color="#173B70" />
          </Pressable>
        </View>

        {/* Carte récapitulative */}
        <View className="mx-5 mb-6 overflow-hidden rounded-3xl bg-[#173B70] p-5">

          <View className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/5" />

          <View className="flex-row items-center">
            <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
              <Users size={29} color="#F4B942" />
            </View>

            <View className="ml-4">
              <Text className="text-sm text-blue-100">
                Nombre total d'enfants
              </Text>

              <Text className="mt-1 text-3xl font-extrabold text-white">
                {loading ? "..." : totalChildren}
              </Text>
            </View>
          </View>

          {/* Établissement(s) des enfants */}
          <View className="mt-5 flex-row items-center rounded-xl bg-white/10 p-3">
            <School size={18} color="#F4B942" />

            <Text
              className="ml-2 flex-1 text-xs font-semibold text-white"
              numberOfLines={2}
            >
              {loading ? "Chargement de l'établissement..." : schoolLabel}
            </Text>
          </View>
        </View>

        {/* Recherche */}
        <View className="mx-5 mb-4">
          <View className="flex-row items-center rounded-2xl border border-[#E5EAF1] bg-white px-4">

            <Search size={19} color="#718096" />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Rechercher un enfant..."
              placeholderTextColor="#9CA3AF"
              className="ml-3 flex-1 py-4 text-sm text-[#182B49]"
              autoCapitalize="none"
              returnKeyType="search"
            />

            {search.length > 0 && (
              <Pressable onPress={clearSearch}>
                <X size={19} color="#718096" />
              </Pressable>
            )}
          </View>
        </View>

        {/* Filtres par classe */}
        {classes.length > 0 && (
          <View className="mb-5 pl-5">
            <Text className="mb-3 text-sm font-extrabold text-[#182B49]">
              Filtrer par classe
            </Text>

            <ClassFilter
              classes={classes}
              selectedClassId={selectedClassId}
              onSelect={setSelectedClassId}
            />
          </View>
        )}

        {/* Liste des enfants */}
        <View className="mx-5">

          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-base font-extrabold text-[#182B49]">
              Liste de mes enfants
            </Text>

            <View className="rounded-full bg-blue-50 px-3 py-1">
              <Text className="text-xs font-bold text-[#173B70]">
                {loading ? "..." : `${filteredCount} élèves`}
              </Text>
            </View>
          </View>

          {/* Chargement */}
          {loading && (
            <View className="items-center rounded-2xl bg-white p-8">
              <ActivityIndicator size="large" color="#173B70" />

              <Text className="mt-3 text-sm text-gray-500">
                Chargement de vos enfants...
              </Text>
            </View>
          )}

          {/* Erreur */}
          {!loading && error && (
            <View className="items-center rounded-2xl border border-red-100 bg-white p-6">

              <AlertCircle size={35} color="#DC2626" />

              <Text className="mt-3 text-center text-sm font-bold text-[#182B49]">
                Une erreur est survenue
              </Text>

              <Text className="mt-2 text-center text-xs leading-5 text-gray-500">
                {error}
              </Text>

              <Pressable
                onPress={handleRetry}
                className="mt-4 rounded-xl bg-[#173B70] px-5 py-3"
              >
                <Text className="text-xs font-bold text-white">
                  Réessayer
                </Text>
              </Pressable>
            </View>
          )}

          {/* Aucun enfant */}
          {!loading && !error && totalChildren === 0 && (
            <View className="items-center rounded-2xl border border-[#E5EAF1] bg-white p-8">

              <UserRound size={40} color="#94A3B8" />

              <Text className="mt-3 text-base font-bold text-[#182B49]">
                Aucun enfant associé
              </Text>

              <Text className="mt-2 text-center text-xs leading-5 text-gray-500">
                Aucun élève n'est actuellement associé à votre compte parent.
                Veuillez contacter l'administration.
              </Text>
            </View>
          )}

          {/* Aucun résultat de recherche */}
          {!loading && !error && totalChildren > 0 && children.length === 0 && (
            <View className="items-center rounded-2xl border border-[#E5EAF1] bg-white p-8">

              <Search size={35} color="#94A3B8" />

              <Text className="mt-3 text-base font-bold text-[#182B49]">
                Aucun résultat
              </Text>

              <Text className="mt-2 text-center text-xs text-gray-500">
                Aucun enfant ne correspond à votre recherche ou à cette classe.
              </Text>

              <Pressable
                onPress={() => {
                  setSearch("");
                  setSelectedClassId(null);
                }}
                className="mt-4 rounded-xl bg-blue-50 px-5 py-3"
              >
                <Text className="text-xs font-bold text-[#173B70]">
                  Réinitialiser les filtres
                </Text>
              </Pressable>
            </View>
          )}

          {/* Affichage des cartes */}
          {!loading && !error && children.map((child) => (
            <ChildCard
              key={child.id}
              child={child}
              navigation={navigation}
            />
          ))}

          {/* Informations importantes */}
          {!loading && !error && totalChildren > 0 && (
            <View className="mt-2 rounded-2xl border border-blue-100 bg-blue-50 p-4">

              <View className="flex-row items-center">
                <FileText size={20} color="#173B70" />

                <Text className="ml-2 text-sm font-bold text-[#173B70]">
                  Informations importantes
                </Text>
              </View>

              <Text className="mt-2 text-xs leading-5 text-[#475569]">
                Cette liste présente les élèves associés à votre compte
                parent. Pour toute erreur concernant une inscription,
                veuillez contacter l'administration de l'établissement.
              </Text>
            </View>
          )}

          <Text className="mt-5 text-center text-xs text-gray-400">
            Informations synchronisées avec Jenga School.
          </Text>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
