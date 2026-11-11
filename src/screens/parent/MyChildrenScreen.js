
import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
} from "react-native";

import {
  ArrowLeft,
  Users,
  GraduationCap,
  School,
  FileText,
  ChevronRight,
} from "lucide-react-native";

import { SafeAreaView } from "react-native-safe-area-context";

// Données fictives à remplacer par les données de l'API
const children = [
  {
    id: "1",
    fullName: "Junior Beni",
    className: "6e primaire",
    matricule: "JNG-2026-001",
    gender: "Garçon",
    status: "Inscrit",
    initials: "JB",
    color: "#DBEAFE",
    textColor: "#1D4ED8",

    dateOfBirth: "12/03/2015",
    placeOfBirth: "Kinshasa",
    enrollmentDate: "05/09/2026",
    academicYear: "2026 - 2027",
    section: "Primaire",
    classroom: "Salle P6",
    address: "Kinshasa, RDC",
    guardian: "Béni Bimpula",
    guardianPhone: "+243 812 345 678",
    guardianEmail: "beni.parent@email.com",
    average: 81.25,
    attendanceRate: 94,
    absences: 3,
    delays: 2,
    conduct: "Très bonne",
  },
  {
    id: "2",
    fullName: "Grâce Beni",
    className: "4e primaire",
    matricule: "JNG-2026-002",
    gender: "Fille",
    status: "Inscrite",
    initials: "GB",
    color: "#FCE7F3",
    textColor: "#BE185D",

    dateOfBirth: "21/07/2017",
    placeOfBirth: "Kinshasa",
    enrollmentDate: "06/09/2026",
    academicYear: "2026 - 2027",
    section: "Primaire",
    classroom: "Salle P4",
    address: "Kinshasa, RDC",
    guardian: "Béni Bimpula",
    guardianPhone: "+243 812 345 678",
    guardianEmail: "beni.parent@email.com",
    average: 86.50,
    attendanceRate: 97,
    absences: 1,
    delays: 1,
    conduct: "Excellente",
  },
  {
    id: "3",
    fullName: "David Beni",
    className: "2e primaire",
    matricule: "JNG-2026-003",
    gender: "Garçon",
    status: "Inscrit",
    initials: "DB",
    color: "#DCFCE7",
    textColor: "#15803D",

    dateOfBirth: "09/11/2019",
    placeOfBirth: "Kinshasa",
    enrollmentDate: "07/09/2026",
    academicYear: "2026 - 2027",
    section: "Primaire",
    classroom: "Salle P2",
    address: "Kinshasa, RDC",
    guardian: "Béni Bimpula",
    guardianPhone: "+243 812 345 678",
    guardianEmail: "beni.parent@email.com",
    average: 78.75,
    attendanceRate: 91,
    absences: 5,
    delays: 3,
    conduct: "Bonne",
  },
];

// Carte individuelle d'un enfant
function ChildCard({ child, navigation }) {
  const handleDetails = () => {
    navigation.navigate("StudentDetails", {
      child: child,
    });
  };

  return (
    <View className="mb-4 overflow-hidden rounded-2xl border border-[#E5EAF1] bg-white">

      {/* Informations principales */}
      <View className="flex-row items-center p-4">

        {/* Avatar */}
        <View
          className="h-16 w-16 items-center justify-center rounded-2xl"
          style={{ backgroundColor: child.color }}
        >
          <Text
            className="text-lg font-extrabold"
            style={{ color: child.textColor }}
          >
            {child.initials}
          </Text>
        </View>

        {/* Informations de l'élève */}
        <View className="ml-3 flex-1">
          <Text className="text-base font-extrabold text-[#182B49]">
            {child.fullName}
          </Text>

          <View className="mt-1 flex-row items-center">
            <GraduationCap size={14} color="#718096" />
            <Text className="ml-1 text-xs text-gray-500">
              {child.className}
            </Text>
          </View>

          <Text className="mt-1 text-xs text-gray-400">
            Matricule : {child.matricule}
          </Text>
        </View>

        {/* Statut */}
        <View className="rounded-full bg-green-50 px-2 py-1">
          <Text className="text-[10px] font-bold text-green-700">
            {child.status}
          </Text>
        </View>
      </View>

      <View className="mx-4 h-px bg-[#E5EAF1]" />

      {/* Accès à la fiche complète */}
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

// Écran principal : Mes enfants
export default function MyChildrenScreen({ navigation }) {
  return (
    <SafeAreaView
      className="flex-1 bg-[#F5F7FB]"
      edges={["top"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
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
                {children.length}
              </Text>
            </View>
          </View>

          <View className="mt-5 flex-row items-center rounded-xl bg-white/10 p-3">
            <School size={18} color="#F4B942" />

            <Text className="ml-2 flex-1 text-xs font-semibold text-white">
              Complexe Scolaire Jenga
            </Text>
          </View>
        </View>

        {/* Liste des enfants */}
        <View className="mx-5">

          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-base font-extrabold text-[#182B49]">
              Liste de mes enfants
            </Text>

            <View className="rounded-full bg-blue-50 px-3 py-1">
              <Text className="text-xs font-bold text-[#173B70]">
                {children.length} élèves
              </Text>
            </View>
          </View>

          {/* Affichage dynamique des cartes */}
          {children.map((child) => (
            <ChildCard
              key={child.id}
              child={child}
              navigation={navigation}
            />
          ))}

          {/* Informations importantes */}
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

          {/* Mention de démonstration */}
          <Text className="mt-5 text-center text-xs text-gray-400">
            Données fictives de démonstration.
          </Text>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}