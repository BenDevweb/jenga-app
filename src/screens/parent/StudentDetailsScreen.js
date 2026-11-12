
import React, { useCallback, useEffect, useState } from "react";

import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import {
  ArrowLeft,
  UserRound,
  CalendarDays,
  GraduationCap,
  School,
  ClipboardCheck,
  BookOpen,
  Award,
  Clock,
  Users,
  FileText,
  MapPin,
  RefreshCw,
} from "lucide-react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import parentService from "../../services/parentService";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const formatDate = (value) => {
  if (!value) return "Non renseignée";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getFullName = (student) => {
  if (!student) return "Élève";

  if (student.fullName) return student.fullName;
  if (student.full_name) return student.full_name;

  return [
    student.name,
    student.surname,
    student.given_name,
  ]
    .filter(Boolean)
    .join(" ") || "Élève";
};

const getClassInfo = (student) => {
  const classe =
    student.classe ||
    student.class ||
    student.classroom ||
    {};

  return {
    title:
      classe.display_name ||
      classe.label ||
      classe.title ||
      classe.name ||
      student.className ||
      student.class_name ||
      "Non renseignée",

    level:
      classe.level ||
      student.level ||
      "Non renseigné",

    cycle:
      classe.study_cycle ||
      student.study_cycle ||
      student.section ||
      "Non renseigné",

    academicYear:
      classe.academic_year ||
      student.academicYear ||
      student.academic_year ||
      "Non renseignée",
  };
};

const getStatus = (student) => {
  return (
    student.status_label ||
    student.status ||
    "Non renseigné"
  );
};

const getAttendance = (student) => {
  return (
    student.attendance_summary ||
    student.attendance ||
    student.attendance_stats ||
    {}
  );
};

const getAttendanceHistory = (student) => {
  return (
    student.latest_attendances ||
    student.recent_attendances ||
    student.attendances ||
    []
  );
};

// --------------------------------------------------
// REUSABLE COMPONENTS
// --------------------------------------------------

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
        {value === null || value === undefined || value === ""
          ? "Non renseigné"
          : String(value)}
      </Text>
    </View>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  color = "#173B70",
}) {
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

function AttendanceRow({ item }) {
  const isPresent = item.status === "present";

  const statusLabel =
    item.status_label ||
    (isPresent ? "Présent" : "Absent");

  return (
    <View className="flex-row items-center justify-between border-b border-[#F1F5F9] py-3">
      <View className="flex-1">
        <Text className="text-sm font-semibold text-[#182B49]">
          {formatDate(item.date)}
        </Text>

        {item.justification_status &&
          item.justification_status !== "none" && (
            <Text className="mt-1 text-xs text-gray-500">
              Justification : {item.justification_status}
            </Text>
          )}
      </View>

      <View
        className={`rounded-full px-3 py-1 ${
          isPresent ? "bg-green-100" : "bg-red-100"
        }`}
      >
        <Text
          className={`text-xs font-bold ${
            isPresent ? "text-green-700" : "text-red-700"
          }`}
        >
          {statusLabel}
        </Text>
      </View>
    </View>
  );
}

// --------------------------------------------------
// MAIN SCREEN
// --------------------------------------------------

export default function StudentDetailsScreen({
  navigation,
  route,
}) {
  const initialChild = route?.params?.child || {};

  const [student, setStudent] = useState(initialChild);
  const [parent, setParent] = useState(null);

  const [loading, setLoading] = useState(!initialChild?.id);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const studentId = initialChild.id || initialChild.student_id;

  // ------------------------------------------------
  // FETCH STUDENT DETAILS
  // ------------------------------------------------

  const loadStudentDetails = useCallback(async () => {
    try {
      setError("");

      const response = await parentService.getDashboard();

      const children = response.children || [];

      // Recherche de l'enfant appartenant au parent connecté.
      const selectedStudent = children.find((item) => {
        const currentId = item.id || item.student_id;

        if (studentId && currentId) {
          return String(currentId) === String(studentId);
        }

        return (
          item.matricule &&
          item.matricule === initialChild.matricule
        );
      });

      if (!selectedStudent) {
        if (!student || !Object.keys(student).length) {
          throw new Error(
            "Cet élève est introuvable dans la liste de vos enfants."
          );
        }

        return;
      }

      setStudent(selectedStudent);
      setParent(response.parent || null);

    } catch (err) {
      console.log(
        "========== ERREUR FICHE ÉLÈVE =========="
      );
      console.log("Message :", err.message);
      console.log("Status HTTP :", err.response?.status);
      console.log("Réponse backend :", err.response?.data);
      console.log("========================================");

      setError(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        err.message ||
        "Impossible de charger la fiche de cet élève."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [studentId, initialChild.matricule]);

  useEffect(() => {
    loadStudentDetails();
  }, [loadStudentDetails]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadStudentDetails();
  };

  // ------------------------------------------------
  // NORMALIZED DATA
  // ------------------------------------------------

  const classInfo = getClassInfo(student);
  const attendance = getAttendance(student);
  const attendanceHistory = getAttendanceHistory(student);

  const fullName = getFullName(student);

  const matricule = student.matricule || "Non renseigné";

  const attendanceRate =
    Number(attendance.attendance_rate ?? 0);

  const present =
    attendance.present ?? 0;

  const absent =
    attendance.absent ?? 0;

  const justifiedAbsences =
    attendance.justified_absences ?? 0;

  const pendingJustifications =
    attendance.pending_justifications ?? 0;

  const rejectedJustifications =
    attendance.rejected_justifications ?? 0;

  const unjustifiedAbsences =
    attendance.unjustified_absences ?? 0;

  const photo =
    student.photo_url ||
    student.photo ||
    student.profile_photo ||
    null;

  const status = getStatus(student);

  const address =
    student.address ||
    "Non renseignée";

  const parentName =
    parent?.full_name ||
    [parent?.name, parent?.surname]
      .filter(Boolean)
      .join(" ") ||
    parent?.parent_name ||
    "Non renseigné";

  const parentPhone =
    parent?.phone ||
    parent?.phone_number ||
    parent?.parent_phone ||
    "Non renseigné";

  // ------------------------------------------------
  // LOADING
  // ------------------------------------------------

  if (loading && !student?.id) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#F5F7FB]">
        <ActivityIndicator size="large" color="#173B70" />

        <Text className="mt-4 text-sm text-gray-500">
          Chargement de la fiche de l'élève...
        </Text>
      </SafeAreaView>
    );
  }

  // ------------------------------------------------
  // ERROR
  // ------------------------------------------------

  if (error && !student?.id && !student?.matricule) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#F5F7FB] px-6">
        <FileText size={45} color="#DC2626" />

        <Text className="mt-4 text-center text-base font-bold text-[#182B49]">
          Impossible de charger la fiche
        </Text>

        <Text className="mt-2 text-center text-sm text-gray-500">
          {error}
        </Text>

        <Pressable
          onPress={loadStudentDetails}
          className="mt-5 flex-row items-center rounded-xl bg-[#173B70] px-5 py-3"
        >
          <RefreshCw size={17} color="white" />

          <Text className="ml-2 font-bold text-white">
            Réessayer
          </Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.goBack()}
          className="mt-4"
        >
          <Text className="font-semibold text-[#173B70]">
            Retour
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  // ------------------------------------------------
  // SCREEN
  // ------------------------------------------------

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
            colors={["#173B70"]}
          />
        }
        contentContainerStyle={{ paddingBottom: 35 }}
      >
        {/* HEADER */}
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

        {error ? (
          <View className="mx-5 mb-3 rounded-xl bg-amber-50 p-3">
            <Text className="text-xs text-amber-800">
              Actualisation impossible : {error}
            </Text>
          </View>
        ) : null}

        <View className="mx-5">

          {/* STUDENT IDENTITY */}
          <View className="mb-5 overflow-hidden rounded-3xl bg-[#173B70] p-5">
            <View className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/5" />

            <View className="flex-row items-center">
              <View className="h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#F4B942] bg-white">
                {photo ? (
                  <Image
                    source={{ uri: photo }}
                    className="h-full w-full"
                    resizeMode="cover"
                  />
                ) : (
                  <UserRound size={40} color="#173B70" />
                )}
              </View>

              <View className="ml-4 flex-1">
                <Text className="text-xl font-extrabold text-white">
                  {fullName}
                </Text>

                <Text className="mt-1 text-sm text-blue-100">
                  {classInfo.title}
                </Text>

                <View className="mt-2 self-start rounded-full bg-[#F4B942] px-3 py-1">
                  <Text className="text-xs font-bold text-[#173B70]">
                    {status}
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
                  {matricule}
                </Text>
              </View>

              <View className="items-end">
                <Text className="text-xs text-blue-100">
                  Année scolaire
                </Text>

                <Text className="mt-1 text-sm font-bold text-white">
                  {classInfo.academicYear}
                </Text>
              </View>
            </View>
          </View>

          {/* ATTENDANCE SUMMARY */}
          <SectionTitle
            title="Résumé des présences"
            icon={Award}
          />

          <View className="flex-row gap-3">
            <StatCard
              label="Taux de présence"
              value={`${attendanceRate}%`}
              icon={ClipboardCheck}
              color="#16A36A"
            />

            <StatCard
              label="Jours présents"
              value={String(present)}
              icon={CalendarDays}
            />
          </View>

          <View className="mt-3 flex-row gap-3">
            <StatCard
              label="Absences"
              value={String(absent)}
              icon={CalendarDays}
              color="#DC2626"
            />

            <StatCard
              label="Absences justifiées"
              value={String(justifiedAbsences)}
              icon={FileText}
              color="#16A36A"
            />
          </View>

          {/* IDENTITY */}
          <SectionTitle
            title="Identité de l'élève"
            icon={UserRound}
          />

          <View className="rounded-2xl border border-[#E5EAF1] bg-white px-4">
            <InfoRow
              label="Nom complet"
              value={fullName}
            />

            <InfoRow
              label="Matricule"
              value={matricule}
            />

            <InfoRow
              label="Sexe"
              value={student.gender}
            />

            <InfoRow
              label="Date de naissance"
              value={formatDate(
                student.birthday || student.dateOfBirth
              )}
            />

            <InfoRow
              label="Adresse de résidence"
              value={address}
            />
          </View>

          {/* ENROLLMENT */}
          <SectionTitle
            title="Informations scolaires"
            icon={School}
          />

          <View className="rounded-2xl border border-[#E5EAF1] bg-white px-4">
            <InfoRow
              label="Classe"
              value={classInfo.title}
            />

            <InfoRow
              label="Niveau"
              value={classInfo.level}
            />

            <InfoRow
              label="Cycle"
              value={classInfo.cycle}
            />

            <InfoRow
              label="Année scolaire"
              value={classInfo.academicYear}
            />

            <InfoRow
              label="Statut d'inscription"
              value={status}
            />
          </View>

          {/* ATTENDANCE DETAILS */}
          <SectionTitle
            title="Suivi des présences"
            icon={ClipboardCheck}
          />

          <View className="rounded-2xl border border-[#E5EAF1] bg-white p-4">
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-sm font-bold text-[#182B49]">
                Taux de présence
              </Text>

              <Text className="text-sm font-extrabold text-green-600">
                {attendanceRate} %
              </Text>
            </View>

            <View className="h-3 overflow-hidden rounded-full bg-[#E9EEF5]">
              <View
                className="h-full rounded-full bg-green-500"
                style={{
                  width: `${Math.min(
                    Math.max(attendanceRate, 0),
                    100
                  )}%`,
                }}
              />
            </View>

            <View className="mt-5">
              <InfoRow
                label="Jours enregistrés"
                value={attendance.total_days ?? 0}
              />

              <InfoRow
                label="Présences"
                value={present}
              />

              <InfoRow
                label="Absences"
                value={absent}
              />

              <InfoRow
                label="Absences justifiées"
                value={justifiedAbsences}
              />

              <InfoRow
                label="Justifications en attente"
                value={pendingJustifications}
              />

              <InfoRow
                label="Justifications rejetées"
                value={rejectedJustifications}
              />

              <InfoRow
                label="Absences non justifiées"
                value={unjustifiedAbsences}
              />
            </View>
          </View>

          {/* ATTENDANCE HISTORY */}
          <SectionTitle
            title="Historique récent"
            icon={Clock}
          />

          <View className="rounded-2xl border border-[#E5EAF1] bg-white px-4">
            {attendanceHistory.length > 0 ? (
              attendanceHistory.map((item, index) => (
                <AttendanceRow
                  key={item.id || `${item.date}-${index}`}
                  item={item}
                />
              ))
            ) : (
              <View className="items-center py-6">
                <CalendarDays size={30} color="#94A3B8" />

                <Text className="mt-3 text-center text-sm text-gray-500">
                  Aucun historique de présence disponible.
                </Text>
              </View>
            )}
          </View>

          {/* PARENT / GUARDIAN */}
          <SectionTitle
            title="Responsable légal"
            icon={Users}
          />

          <View className="rounded-2xl border border-[#E5EAF1] bg-white px-4">
            <InfoRow
              label="Nom du responsable"
              value={parentName}
            />

            <InfoRow
              label="Téléphone"
              value={parentPhone}
            />
          </View>

          {/* FOOTER */}
          <View className="mt-5 flex-row items-start rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <FileText size={20} color="#173B70" />

            <Text className="ml-3 flex-1 text-xs leading-5 text-[#475569]">
              Les informations présentées proviennent du dossier
              de l'élève et des données de présence disponibles
              pour le parent connecté.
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