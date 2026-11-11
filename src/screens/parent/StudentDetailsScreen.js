
import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
} from "react-native";

import {
  ArrowLeft,
  UserRound,
  CalendarDays,
  MapPin,
  GraduationCap,
  School,
  Phone,
  Mail,
  ClipboardCheck,
  BookOpen,
  Award,
  Clock,
  Users,
  FileText,
} from "lucide-react-native";

import { SafeAreaView } from "react-native-safe-area-context";

const defaultSubjects = [
  { name: "Mathématiques", score: 82 },
  { name: "Français", score: 76 },
  { name: "Sciences", score: 88 },
  { name: "Anglais", score: 79 },
];

function SectionTitle({ title, icon: Icon }) {
  return (
    <View className="mb-3 mt-5 flex-row items-center">
      <Icon size={19} color="#173B70" />
      <Text className="ml-2 text-sm font-extrabold uppercase tracking-wider text-[#173B70]">
        {title}
      </Text>
    </View>
  );
}

function InfoRow({ label, value }) {
  return (
    <View className="flex-row items-start justify-between border-b border-[#F1F5F9] py-3">
      <Text className="mr-3 flex-1 text-xs text-gray-500">
        {label}
      </Text>

      <Text className="flex-1 text-right text-xs font-semibold text-[#182B49]">
        {value || "Non renseigné"}
      </Text>
    </View>
  );
}

function StatCard({ label, value, icon: Icon, color = "#173B70" }) {
  return (
    <View className="flex-1 rounded-2xl border border-[#E5EAF1] bg-white p-4">
      <Icon size={21} color={color} />

      <Text className="mt-3 text-xl font-extrabold text-[#182B49]">
        {value}
      </Text>

      <Text className="mt-1 text-xs text-gray-500">
        {label}
      </Text>
    </View>
  );
}

function SubjectRow({ subject }) {
  return (
    <View className="mb-4">
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="text-sm font-semibold text-[#182B49]">
          {subject.name}
        </Text>

        <Text className="text-sm font-extrabold text-[#173B70]">
          {subject.score} %
        </Text>
      </View>

      <View className="h-2 overflow-hidden rounded-full bg-[#E9EEF5]">
        <View
          className="h-full rounded-full bg-[#173B70]"
          style={{ width: `${Math.min(subject.score, 100)}%` }}
        />
      </View>
    </View>
  );
}

export default function StudentDetailsScreen({ navigation, route }) {
  const child = route?.params?.child || {};

  const subjects = child.subjects || defaultSubjects;

  const student = {
    fullName: child.fullName || "Élève",
    matricule: child.matricule || "Non renseigné",
    className: child.className || "Non renseignée",
    gender: child.gender || "Non renseigné",
    dateOfBirth: child.dateOfBirth || "Non renseignée",
    placeOfBirth: child.placeOfBirth || "Non renseigné",
    enrollmentDate: child.enrollmentDate || "Non renseignée",
    academicYear: child.academicYear || "2026 - 2027",
    section: child.section || "Primaire",
    classroom: child.classroom || child.className || "Non renseignée",
    status: child.status || "Inscrit",
    address: child.address || "Kinshasa, RDC",
    guardian: child.guardian || "Béni Bimpula",
    guardianPhone: child.guardianPhone || "+243 812 345 678",
    guardianEmail: child.guardianEmail || "beni.parent@email.com",
    attendanceRate: child.attendanceRate ?? 94,
    absences: child.absences ?? 3,
    delays: child.delays ?? 2,
    average: child.average ?? 81.25,
    conduct: child.conduct || "Très bonne",
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]" edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 35 }}
      >
        {/* Header */}
        <View className="flex-row items-center px-5 pb-5 pt-3">
          <Pressable
            onPress={() => navigation.goBack()}
            className="mr-4 h-11 w-11 items-center justify-center rounded-xl bg-white"
          >
            <ArrowLeft size={22} color="#173B70" />
          </Pressable>

          <View className="flex-1">
            <Text className="text-xl font-extrabold text-[#173B70]">
              Fiche de l'élève
            </Text>

            <Text className="mt-1 text-xs text-gray-500">
              Dossier scolaire et administratif
            </Text>
          </View>
        </View>

        {/* Student identity */}
        <View className="mx-5 mb-5 overflow-hidden rounded-3xl bg-[#173B70] p-5">
          <View className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/5" />

          <View className="flex-row items-center">
            <View className="h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#F4B942] bg-white">
              <UserRound size={40} color="#173B70" />
            </View>

            <View className="ml-4 flex-1">
              <Text className="text-xl font-extrabold text-white">
                {student.fullName}
              </Text>

              <Text className="mt-1 text-sm text-blue-100">
                {student.className}
              </Text>

              <View className="mt-2 self-start rounded-full bg-[#F4B942] px-3 py-1">
                <Text className="text-xs font-bold text-[#173B70]">
                  {student.status}
                </Text>
              </View>
            </View>
          </View>

          <View className="mt-5 flex-row items-center justify-between border-t border-white/15 pt-4">
            <View>
              <Text className="text-xs text-blue-100">
                Matricule
              </Text>

              <Text className="mt-1 text-sm font-bold text-white">
                {student.matricule}
              </Text>
            </View>

            <View className="items-end">
              <Text className="text-xs text-blue-100">
                Année scolaire
              </Text>

              <Text className="mt-1 text-sm font-bold text-white">
                {student.academicYear}
              </Text>
            </View>
          </View>
        </View>

        {/* School performance */}
        <View className="mx-5">
          <SectionTitle title="Résumé scolaire" icon={Award} />

          <View className="flex-row gap-3">
            <StatCard
              label="Moyenne générale"
              value={`${student.average}%`}
              icon={Award}
            />

            <StatCard
              label="Présence"
              value={`${student.attendanceRate}%`}
              icon={ClipboardCheck}
              color="#16A36A"
            />
          </View>

          <View className="mt-3 flex-row gap-3">
            <StatCard
              label="Absences"
              value={String(student.absences)}
              icon={CalendarDays}
              color="#DC2626"
            />

            <StatCard
              label="Retards"
              value={String(student.delays)}
              icon={Clock}
              color="#D97706"
            />
          </View>

          {/* Identity */}
          <SectionTitle title="Identité de l'élève" icon={UserRound} />

          <View className="rounded-2xl border border-[#E5EAF1] bg-white px-4">
            <InfoRow label="Nom complet" value={student.fullName} />
            <InfoRow label="Sexe" value={student.gender} />
            <InfoRow label="Date de naissance" value={student.dateOfBirth} />
            <InfoRow label="Lieu de naissance" value={student.placeOfBirth} />
            <InfoRow label="Adresse de résidence" value={student.address} />
          </View>

          {/* Enrollment */}
          <SectionTitle title="Informations d'inscription" icon={School} />

          <View className="rounded-2xl border border-[#E5EAF1] bg-white px-4">
            <InfoRow label="Matricule" value={student.matricule} />
            <InfoRow label="Établissement" value="Complexe Scolaire Jenga" />
            <InfoRow label="Section" value={student.section} />
            <InfoRow label="Classe" value={student.className} />
            <InfoRow label="Salle de classe" value={student.classroom} />
            <InfoRow label="Année scolaire" value={student.academicYear} />
            <InfoRow label="Date d'inscription" value={student.enrollmentDate} />
            <InfoRow label="Statut" value={student.status} />
          </View>

          {/* Academic results */}
          <SectionTitle title="Résultats scolaires" icon={BookOpen} />

          <View className="rounded-2xl border border-[#E5EAF1] bg-white p-4">
            <View className="mb-5 flex-row items-center justify-between">
              <Text className="text-sm font-bold text-[#182B49]">
                Notes par matière
              </Text>

              <Text className="text-xs text-gray-500">
                Résultats fictifs
              </Text>
            </View>

            {subjects.map((subject, index) => (
              <SubjectRow
                key={`${subject.name}-${index}`}
                subject={subject}
              />
            ))}

            <View className="mt-1 rounded-xl bg-[#F1F5F9] p-3">
              <Text className="text-xs text-gray-500">
                Moyenne générale
              </Text>

              <Text className="mt-1 text-xl font-extrabold text-[#173B70]">
                {student.average} %
              </Text>
            </View>

            <View className="mt-3">
              <InfoRow label="Conduite" value={student.conduct} />
            </View>
          </View>

          {/* Attendance */}
          <SectionTitle title="Suivi des présences" icon={ClipboardCheck} />

          <View className="rounded-2xl border border-[#E5EAF1] bg-white p-4">
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-sm font-bold text-[#182B49]">
                Taux de présence
              </Text>

              <Text className="text-sm font-extrabold text-green-600">
                {student.attendanceRate} %
              </Text>
            </View>

            <View className="h-3 overflow-hidden rounded-full bg-[#E9EEF5]">
              <View
                className="h-full rounded-full bg-green-500"
                style={{
                  width: `${Math.min(student.attendanceRate, 100)}%`,
                }}
              />
            </View>

            <View className="mt-4 flex-row justify-between">
              <View>
                <Text className="text-lg font-extrabold text-red-600">
                  {student.absences}
                </Text>
                <Text className="text-xs text-gray-500">
                  Absences
                </Text>
              </View>

              <View>
                <Text className="text-lg font-extrabold text-amber-600">
                  {student.delays}
                </Text>
                <Text className="text-xs text-gray-500">
                  Retards
                </Text>
              </View>
            </View>
          </View>

          {/* Guardian */}
          <SectionTitle title="Responsable légal" icon={Users} />

          <View className="rounded-2xl border border-[#E5EAF1] bg-white px-4">
            <InfoRow label="Nom du responsable" value={student.guardian} />
            <InfoRow label="Téléphone" value={student.guardianPhone} />
            <InfoRow label="Adresse e-mail" value={student.guardianEmail} />
          </View>

          {/* Footer */}
          <View className="mt-5 flex-row items-start rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <FileText size={20} color="#173B70" />

            <Text className="ml-3 flex-1 text-xs leading-5 text-[#475569]">
              Cette fiche est une présentation de démonstration.
              Les informations scolaires et administratives devront
              être chargées depuis le système de gestion de l'école.
            </Text>
          </View>

          <Text className="mt-5 text-center text-xs text-gray-400">
            JengaSchool · Dossier de l'élève
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}