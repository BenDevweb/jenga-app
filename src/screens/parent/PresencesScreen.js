
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";

import {
  useFocusEffect,
  useIsFocused,
} from "@react-navigation/native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  ClipboardCheck,
  CalendarDays,
  CalendarX,
  ShieldCheck,
  AlertCircle,
  Clock,
  UserRound,
  FileText,
} from "lucide-react-native";

import parentService from "../../services/parentService";
import { useNotifications } from "../../contexts/NotificationContext";

const PRIMARY = "#173B70";
const GREEN = "#16A36A";
const ORANGE = "#D97706";
const RED = "#DC2626";
const PURPLE = "#7C3AED";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getStudentName = (child) =>
  child?.full_name ||
  [child?.name, child?.surname, child?.given_name]
    .filter(Boolean)
    .join(" ") ||
  "Élève";

const getClassName = (child) => {
  const classe = child?.classe || {};

  return (
    classe.display_name ||
    classe.label ||
    classe.title ||
    classe.level ||
    "Classe non renseignée"
  );
};

const getAttendanceSummary = (child) => {
  const summary = child?.attendance_summary;
  const attendance = child?.attendance;

  if (
    summary &&
    typeof summary === "object" &&
    Object.keys(summary).length > 0
  ) {
    return summary;
  }

  if (
    attendance &&
    typeof attendance === "object" &&
    Object.keys(attendance).length > 0
  ) {
    return attendance;
  }

  return {};
};

const toNumber = (...values) => {
  for (const value of values) {
    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      const number = Number(value);

      if (Number.isFinite(number)) {
        return number;
      }
    }
  }

  return 0;
};

const formatDate = (value) => {
  if (!value) return "Date non renseignée";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getStatusInfo = (item) => {
  if (item.status === "present") {
    return {
      label: "Présent",
      color: GREEN,
      background: "#DCFCE7",
      icon: ClipboardCheck,
    };
  }

  switch (item.justification_status) {
    case "approved":
      return {
        label: "Absence justifiée",
        color: GREEN,
        background: "#DCFCE7",
        icon: ShieldCheck,
      };

    case "pending":
      return {
        label: "En attente",
        color: ORANGE,
        background: "#FEF3C7",
        icon: Clock,
      };

    case "rejected":
      return {
        label: "Justification rejetée",
        color: RED,
        background: "#FEE2E2",
        icon: AlertCircle,
      };

    default:
      return {
        label: "Non justifiée",
        color: RED,
        background: "#FEE2E2",
        icon: AlertCircle,
      };
  }
};

const extractAttendances = (response) => {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.results)) {
    return response.results;
  }

  if (Array.isArray(response?.attendances)) {
    return response.attendances;
  }

  return [];
};

const getNotificationCategory = (event) =>
  String(
    event?.category ||
    event?.notification_type ||
    event?.type_category ||
    ""
  ).toUpperCase();

// --------------------------------------------------
// STATISTIC CARD
// --------------------------------------------------

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  background,
}) {
  return (
    <View className="flex-1 rounded-2xl border border-slate-100 bg-white p-4">
      <View
        className="mb-3 h-10 w-10 items-center justify-center rounded-xl"
        style={{ backgroundColor: background }}
      >
        <Icon size={21} color={color} />
      </View>

      <Text className="text-2xl font-extrabold text-[#173B70]">
        {value ?? 0}
      </Text>

      <Text className="mt-1 text-sm font-bold text-slate-700">
        {title}
      </Text>

      {subtitle ? (
        <Text className="mt-1 text-xs text-slate-400">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

// --------------------------------------------------
// ATTENDANCE HISTORY ITEM
// --------------------------------------------------

function AttendanceItem({
  item,
  onJustify,
  highlighted,
}) {
  const status = getStatusInfo(item);
  const StatusIcon = status.icon;

  const justificationStatus =
    item.justification_status || "none";

  const canJustify =
    item.status === "absent" &&
    ["none", "rejected"].includes(justificationStatus);

  return (
    <View
      className={`mb-3 rounded-2xl border bg-white p-4 ${
        highlighted
          ? "border-2 border-[#F4B942]"
          : "border-slate-100"
      }`}
    >
      {highlighted && (
        <View className="mb-3 self-start rounded-full bg-amber-100 px-3 py-1">
          <Text className="text-xs font-extrabold text-amber-800">
            Absence signalée
          </Text>
        </View>
      )}

      <View className="flex-row items-center">
        <View className="mr-3 h-11 w-11 items-center justify-center rounded-xl bg-slate-50">
          <CalendarDays size={21} color={PRIMARY} />
        </View>

        <View className="flex-1">
          <Text className="font-bold text-[#173B70]">
            {formatDate(item.date)}
          </Text>

          <Text className="mt-1 text-xs text-slate-400">
            {item.status === "present"
              ? "Présence enregistrée"
              : "Absence enregistrée"}
          </Text>
        </View>

        <View
          className="flex-row items-center rounded-full px-3 py-2"
          style={{ backgroundColor: status.background }}
        >
          <StatusIcon size={13} color={status.color} />

          <Text
            className="ml-1 text-xs font-bold"
            style={{ color: status.color }}
          >
            {status.label}
          </Text>
        </View>
      </View>

      {item.justification_reason ? (
        <View className="mt-3 rounded-xl bg-slate-50 p-3">
          <Text className="text-xs font-bold text-slate-600">
            Motif communiqué
          </Text>

          <Text className="mt-1 text-sm text-slate-500">
            {item.justification_reason}
          </Text>
        </View>
      ) : null}

      {item.review_comment ? (
        <View className="mt-2 rounded-xl bg-blue-50 p-3">
          <Text className="text-xs font-bold text-[#173B70]">
            Commentaire de l'établissement
          </Text>

          <Text className="mt-1 text-sm text-slate-600">
            {item.review_comment}
          </Text>
        </View>
      ) : null}

      {canJustify && (
        <Pressable
          onPress={() => onJustify(item)}
          className="mt-4 flex-row items-center justify-center rounded-xl bg-[#173B70] px-4 py-3 active:opacity-80"
        >
          <FileText size={17} color="#FFFFFF" />

          <Text className="ml-2 text-center text-sm font-bold text-white">
            {justificationStatus === "rejected"
              ? "Soumettre une nouvelle justification"
              : "Justifier cette absence"}
          </Text>
        </Pressable>
      )}

      {justificationStatus === "pending" &&
        item.status === "absent" && (
          <View className="mt-3 flex-row items-center rounded-xl bg-amber-50 p-3">
            <Clock size={16} color={ORANGE} />

            <Text className="ml-2 flex-1 text-xs font-medium text-amber-700">
              Votre demande de justification est en cours d'examen.
            </Text>
          </View>
        )}

      {justificationStatus === "approved" &&
        item.status === "absent" && (
          <View className="mt-3 flex-row items-center rounded-xl bg-green-50 p-3">
            <ShieldCheck size={16} color={GREEN} />

            <Text className="ml-2 flex-1 text-xs font-medium text-green-700">
              Cette absence a été justifiée par l'établissement.
            </Text>
          </View>
        )}
    </View>
  );
}

// --------------------------------------------------
// MAIN SCREEN
// --------------------------------------------------

export default function PresencesScreen({
  navigation,
  route,
}) {
  const { lastEvent } = useNotifications();
  const isFocused = useIsFocused();

  const [children, setChildren] = useState([]);

  const [selectedChild, setSelectedChild] = useState(
    route?.params?.child || null
  );

  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [highlightedAttendanceId, setHighlightedAttendanceId] =
    useState(null);

  // Évite de retraiter le même événement WebSocket.
  const processedEventsRef = useRef(new Set());

  // Évite qu'un ancien chargement écrase les données
  // d'un chargement plus récent.
  const historyRequestRef = useRef(0);

  // ------------------------------------------------
  // LOAD COMPLETE ATTENDANCE HISTORY
  // ------------------------------------------------

  const loadChildAttendanceHistory = useCallback(
    async (studentId) => {
      if (!studentId) {
        setAttendanceHistory([]);
        return [];
      }

      const requestId = ++historyRequestRef.current;

      try {
        setHistoryLoading(true);
        setHistoryError("");

        const response =
          await parentService.getAttendanceHistory(
            studentId,
            { page_size: 100 }
          );

        const history = extractAttendances(response);

        history.sort((a, b) => {
          return (
            new Date(b.date).getTime() -
            new Date(a.date).getTime()
          );
        });

        if (requestId === historyRequestRef.current) {
          setAttendanceHistory(history);
        }

        return history;
      } catch (err) {
        console.error(
          "Erreur chargement historique :",
          err.response?.data || err.message
        );

        if (requestId === historyRequestRef.current) {
          setHistoryError(
            err.response?.data?.detail ||
            err.message ||
            "Impossible de récupérer l'historique."
          );

          setAttendanceHistory([]);
        }

        return [];
      } finally {
        if (requestId === historyRequestRef.current) {
          setHistoryLoading(false);
        }
      }
    },
    []
  );

  // ------------------------------------------------
  // SEARCH ATTENDANCE FOR NOTIFICATION
  // ------------------------------------------------

  const findAttendanceForChild = useCallback(
    async (child, attendanceId) => {
      const recentAttendances = Array.isArray(
        child?.recent_attendances
      )
        ? child.recent_attendances
        : [];

      const recentMatch = recentAttendances.find(
        (item) => String(item.id) === String(attendanceId)
      );

      if (recentMatch) {
        return recentMatch;
      }

      const response =
        await parentService.getAttendanceHistory(
          child.id,
          { page_size: 100 }
        );

      const history = extractAttendances(response);

      return (
        history.find(
          (item) => String(item.id) === String(attendanceId)
        ) || null
      );
    },
    []
  );

  // ------------------------------------------------
  // LOAD DASHBOARD
  // ------------------------------------------------

  const loadData = useCallback(
    async (notificationAttendanceId = null) => {
      try {
        setError("");

        const response = await parentService.getDashboard();

        const receivedChildren = Array.isArray(response?.children)
          ? response.children
          : [];

        setChildren(receivedChildren);

        const requestedChild = route?.params?.child;

        const requestedMatch = requestedChild
          ? receivedChildren.find(
              (child) =>
                String(child.id) === String(requestedChild.id)
            )
          : null;

        const selectedMatch = selectedChild
          ? receivedChildren.find(
              (child) =>
                String(child.id) === String(selectedChild.id)
            )
          : null;

        let childToSelect =
          requestedMatch ||
          selectedMatch ||
          receivedChildren[0] ||
          null;

        // --------------------------------------------
        // NOTIFICATION D'ABSENCE
        // --------------------------------------------

        const attendanceId =
          notificationAttendanceId ||
          route?.params?.attendanceId ||
          null;

        if (attendanceId) {
          let match = null;

          for (const child of receivedChildren) {
            try {
              const attendance =
                await findAttendanceForChild(
                  child,
                  attendanceId
                );

              if (attendance) {
                match = {
                  attendance,
                  child,
                };

                break;
              }
            } catch (searchError) {
              console.error(
                `Erreur de recherche du pointage pour l'élève ${child.id}:`,
                searchError
              );
            }
          }

          // Nettoyer uniquement les paramètres
          // de navigation liés à cette notification.
          if (route?.params?.attendanceId) {
            navigation.setParams({
              attendanceId: undefined,
              notificationId: undefined,
              openJustification: undefined,
            });
          }

          if (!match) {
            console.warn(
              "Pointage introuvable pour la notification :",
              attendanceId
            );

            // Ne pas afficher une alerte pour un événement
            // WebSocket : l'historique REST peut être momentanément
            // en cours de synchronisation.
            if (!notificationAttendanceId) {
              Alert.alert(
                "Absence introuvable",
                "Le pointage demandé est introuvable dans l'historique de vos enfants."
              );
            }
          } else {
            childToSelect = match.child;

            setHighlightedAttendanceId(
              String(match.attendance.id)
            );
          }
        }

        setSelectedChild(childToSelect);

        if (childToSelect) {
          await loadChildAttendanceHistory(
            childToSelect.id
          );
        } else {
          setAttendanceHistory([]);
          setHighlightedAttendanceId(null);
        }
      } catch (err) {
        console.log("========== ERREUR PRESENCES ==========");
        console.log("Message :", err.message);
        console.log("Status :", err.response?.status);
        console.log("Réponse :", err.response?.data);

        setError(
          err.response?.data?.detail ||
          err.response?.data?.error ||
          err.message ||
          "Impossible de récupérer les statistiques."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      route?.params?.child?.id,
      route?.params?.attendanceId,
      selectedChild?.id,
      navigation,
      loadChildAttendanceHistory,
      findAttendanceForChild,
    ]
  );

  // ------------------------------------------------
  // REFRESH WHEN SCREEN GETS FOCUS
  // ------------------------------------------------

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  // ------------------------------------------------
  // LISTEN TO REAL-TIME ABSENCE NOTIFICATIONS
  // ------------------------------------------------

  useEffect(() => {
    if (!isFocused || !lastEvent) {
      return;
    }

    const category = getNotificationCategory(lastEvent);

    if (category !== "ABSENCE") {
      return;
    }

    const attendanceId =
      lastEvent.attendance_id ||
      lastEvent.target_id ||
      null;

    if (!attendanceId) {
      console.warn(
        "Notification ABSENCE reçue sans attendance_id ni target_id :",
        lastEvent
      );
      return;
    }

    const eventKey = String(
      lastEvent.notification_id ||
      `${attendanceId}-${lastEvent.timestamp || lastEvent.created_at || ""}`
    );

    if (processedEventsRef.current.has(eventKey)) {
      return;
    }

    processedEventsRef.current.add(eventKey);

    // Limiter la mémoire utilisée par le Set.
    if (processedEventsRef.current.size > 100) {
      const firstKey =
        processedEventsRef.current.values().next().value;

      processedEventsRef.current.delete(firstKey);
    }

    console.log(
      "Notification d'absence reçue :",
      attendanceId
    );

    loadData(attendanceId);
  }, [lastEvent, isFocused, loadData]);

  // ------------------------------------------------
  // SELECT CHILD
  // ------------------------------------------------

  const handleSelectChild = useCallback(
    async (child) => {
      if (String(selectedChild?.id) === String(child.id)) {
        return;
      }

      setSelectedChild(child);
      setHighlightedAttendanceId(null);
      setAttendanceHistory([]);

      await loadChildAttendanceHistory(child.id);
    },
    [selectedChild?.id, loadChildAttendanceHistory]
  );

  // ------------------------------------------------
  // MANUAL REFRESH
  // ------------------------------------------------

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
  };

  // ------------------------------------------------
  // OPEN JUSTIFICATION SCREEN
  // ------------------------------------------------

  const handleJustify = (attendance) => {
    if (!selectedChild || !attendance?.id) {
      return;
    }

    if (attendance.status !== "absent") {
      return;
    }

    navigation.navigate("AttendanceJustification", {
      attendance,
      child: selectedChild,
    });
  };

  // ------------------------------------------------
  // STATISTICS
  // ------------------------------------------------

  const summary = getAttendanceSummary(selectedChild);

  const present = toNumber(
    summary.total_present,
    summary.present
  );

  const absent = toNumber(
    summary.total_absences,
    summary.absent
  );

  const justified = toNumber(
    summary.justified_absences
  );

  const pending = toNumber(
    summary.pending_absences,
    summary.pending_justifications
  );

  const rejected = toNumber(
    summary.rejected_absences,
    summary.rejected_justifications
  );

  const unjustified = toNumber(
    summary.unjustified_absences
  );

  const totalDays = toNumber(
    summary.total_days,
    present + absent
  );

  const attendanceRate = toNumber(
    summary.attendance_rate,
    totalDays > 0
      ? (present / totalDays) * 100
      : 0
  );

  const history = attendanceHistory;

  // ------------------------------------------------
  // LOADING
  // ------------------------------------------------

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#F5F7FB]">
        <ActivityIndicator size="large" color={PRIMARY} />

        <Text className="mt-3 text-sm text-slate-500">
          Chargement des présences...
        </Text>
      </SafeAreaView>
    );
  }

  // ------------------------------------------------
  // ERROR
  // ------------------------------------------------

  if (error && children.length === 0) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#F5F7FB] px-6">
        <AlertCircle size={40} color={RED} />

        <Text className="mt-4 text-center text-lg font-extrabold text-[#173B70]">
          Impossible de charger les présences
        </Text>

        <Text className="mt-2 text-center text-sm text-slate-500">
          {error}
        </Text>

        <Pressable
          onPress={() => loadData()}
          className="mt-5 rounded-xl bg-[#173B70] px-6 py-3"
        >
          <Text className="font-bold text-white">
            Réessayer
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  // ------------------------------------------------
  // EMPTY
  // ------------------------------------------------

  if (children.length === 0) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#F5F7FB] px-6">
        <UserRound size={45} color="#94A3B8" />

        <Text className="mt-4 text-lg font-extrabold text-[#173B70]">
          Aucun enfant associé
        </Text>

        <Text className="mt-2 text-center text-sm text-slate-500">
          Les statistiques apparaîtront lorsqu'un élève sera associé à votre compte.
        </Text>
      </SafeAreaView>
    );
  }

  // ------------------------------------------------
  // SCREEN
  // ------------------------------------------------

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 35 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[PRIMARY]}
          />
        }
      >
        {/* HEADER */}
        <View className="px-6 pb-5 pt-4">
          <Text className="text-2xl font-extrabold text-[#173B70]">
            Suivi des présences
          </Text>

          <Text className="mt-1 text-sm text-slate-500">
            Consultez les présences et les absences de vos enfants.
          </Text>
        </View>

        {/* CHILD SELECTOR */}
        <View className="mb-6">
          <Text className="mb-3 px-6 text-base font-extrabold text-[#173B70]">
            Sélectionner un enfant
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 24 }}
          >
            {children.map((child) => {
              const active =
                String(selectedChild?.id) === String(child.id);

              return (
                <Pressable
                  key={child.id}
                  onPress={() => handleSelectChild(child)}
                  className={`mr-3 rounded-2xl border-2 px-4 py-3 ${
                    active
                      ? "border-[#F4B942] bg-blue-50"
                      : "border-white bg-white"
                  }`}
                >
                  <Text className="font-bold text-[#173B70]">
                    {getStudentName(child)}
                  </Text>

                  <Text className="mt-1 text-xs text-slate-500">
                    {getClassName(child)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {selectedChild ? (
          <>
            {/* SELECTED CHILD */}
            <View className="mx-6 mb-6 rounded-3xl bg-[#173B70] p-5">
              <Text className="text-sm text-blue-100">
                Statistiques de
              </Text>

              <Text className="mt-1 text-xl font-extrabold text-white">
                {getStudentName(selectedChild)}
              </Text>

              <Text className="mt-1 text-xs text-blue-200">
                {getClassName(selectedChild)}
              </Text>

              <View className="mt-5 flex-row items-center">
                <View className="flex-1">
                  <Text className="text-4xl font-extrabold text-[#F4B942]">
                    {attendanceRate.toFixed(1)}%
                  </Text>

                  <Text className="mt-1 text-xs text-blue-100">
                    Taux de présence
                  </Text>
                </View>

                <View className="items-end">
                  <Text className="text-2xl font-extrabold text-white">
                    {totalDays}
                  </Text>

                  <Text className="mt-1 text-xs text-blue-100">
                    Jours enregistrés
                  </Text>
                </View>
              </View>
            </View>

            {/* STATISTICS */}
            <View className="px-6">
              <Text className="mb-4 text-lg font-extrabold text-[#173B70]">
                Résumé des statistiques
              </Text>

              <View className="mb-3 flex-row gap-3">
                <StatCard
                  title="Présences"
                  value={present}
                  subtitle="Jours présents"
                  icon={ClipboardCheck}
                  color={GREEN}
                  background="#DCFCE7"
                />

                <StatCard
                  title="Absences"
                  value={absent}
                  subtitle="Toutes les absences"
                  icon={CalendarX}
                  color={ORANGE}
                  background="#FEF3C7"
                />
              </View>

              <View className="mb-3 flex-row gap-3">
                <StatCard
                  title="Justifiées"
                  value={justified}
                  subtitle="Validées"
                  icon={ShieldCheck}
                  color={GREEN}
                  background="#DCFCE7"
                />

                <StatCard
                  title="Non justifiées"
                  value={unjustified}
                  subtitle="Sans justification"
                  icon={AlertCircle}
                  color={RED}
                  background="#FEE2E2"
                />
              </View>

              <View className="mb-6 flex-row gap-3">
                <StatCard
                  title="En attente"
                  value={pending}
                  subtitle="À examiner"
                  icon={Clock}
                  color={ORANGE}
                  background="#FEF3C7"
                />

                <StatCard
                  title="Rejetées"
                  value={rejected}
                  subtitle="Justifications rejetées"
                  icon={FileText}
                  color={PURPLE}
                  background="#EDE9FE"
                />
              </View>
            </View>

            {/* HISTORY */}
            <View className="px-6">
              <View className="mb-4 flex-row items-center justify-between">
                <View>
                  <Text className="text-lg font-extrabold text-[#173B70]">
                    Historique
                  </Text>

                  <Text className="mt-1 text-xs text-slate-400">
                    Présences et absences enregistrées
                  </Text>
                </View>

                <CalendarDays size={22} color={PRIMARY} />
              </View>

              {historyLoading ? (
                <View className="items-center rounded-2xl bg-white p-6">
                  <ActivityIndicator
                    size="small"
                    color={PRIMARY}
                  />

                  <Text className="mt-3 text-sm text-slate-500">
                    Chargement de l'historique...
                  </Text>
                </View>
              ) : historyError ? (
                <View className="items-center rounded-2xl bg-white p-6">
                  <AlertCircle size={30} color={RED} />

                  <Text className="mt-3 text-center font-bold text-[#173B70]">
                    Impossible de charger l'historique
                  </Text>

                  <Text className="mt-2 text-center text-xs text-slate-500">
                    {historyError}
                  </Text>

                  <Pressable
                    onPress={() =>
                      loadChildAttendanceHistory(selectedChild.id)
                    }
                    className="mt-4 rounded-xl bg-[#173B70] px-5 py-3"
                  >
                    <Text className="font-bold text-white">
                      Réessayer
                    </Text>
                  </Pressable>
                </View>
              ) : history.length > 0 ? (
                history.map((item, index) => (
                  <AttendanceItem
                    key={item.id || `${item.date}-${index}`}
                    item={item}
                    onJustify={handleJustify}
                    highlighted={
                      highlightedAttendanceId !== null &&
                      String(item.id) ===
                        String(highlightedAttendanceId)
                    }
                  />
                ))
              ) : (
                <View className="items-center rounded-2xl bg-white p-6">
                  <CalendarDays size={35} color="#94A3B8" />

                  <Text className="mt-3 font-bold text-[#173B70]">
                    Aucun historique disponible
                  </Text>

                  <Text className="mt-1 text-center text-xs text-slate-500">
                    Aucune présence ou absence n'a encore été enregistrée pour cet enfant.
                  </Text>
                </View>
              )}

              <Text className="mt-2 text-center text-xs text-slate-400">
                L'historique affiche les pointages récupérés depuis le serveur.
              </Text>
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}