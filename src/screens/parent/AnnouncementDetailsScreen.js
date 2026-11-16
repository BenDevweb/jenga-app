
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  ArrowLeft,
  CalendarDays,
  UserRound,
  Megaphone,
  Globe,
  School,
  Users,
  UserCheck,
} from "lucide-react-native";

import announcementService from "../../services/announcementService";
import notificationService from "../../services/notificationService";

// ============================================================
// TYPES DE CIBLAGE
// ============================================================

const TARGET_TYPES = {
  global: {
    label: "Toute l'école",
    icon: Globe,
    color: "#2563EB",
    background: "#DBEAFE",
  },

  cycle: {
    label: "Cycle d'études",
    icon: School,
    color: "#7C3AED",
    background: "#EDE9FE",
  },

  class: {
    label: "Classe(s)",
    icon: Users,
    color: "#047857",
    background: "#D1FAE5",
  },

  individual: {
    label: "Destinataires précis",
    icon: UserCheck,
    color: "#B45309",
    background: "#FEF3C7",
  },
};

// ============================================================
// CYCLES SCOLAIRES
// ============================================================

const CYCLES = {
  kindergarten: "Maternelle",
  primary: "Primaire",
  secondary: "Secondaire",
};

// ============================================================
// FORMATAGE DE DATE
// ============================================================

const formatDate = (dateString) => {
  if (!dateString) {
    return "Date non disponible";
  }

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Date non disponible";
  }

  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// ============================================================
// ÉCRAN DÉTAIL D'UNE ANNONCE
// ============================================================

export default function AnnouncementDetailsScreen({
  navigation,
  route,
}) {
  // ----------------------------------------------------------
  // PARAMÈTRES DE NAVIGATION
  // ----------------------------------------------------------

  const initialAnnouncement = route.params?.announcement || null;

  const announcementId =
    route.params?.announcementId || initialAnnouncement?.id;

  // Identifiant de la notification persistante associée
  // à cette annonce, transmis par le Push ou la liste.
  const notificationId = route.params?.notificationId
    ? String(route.params.notificationId)
    : null;

  // ----------------------------------------------------------
  // ÉTATS
  // ----------------------------------------------------------

  const [announcement, setAnnouncement] = useState(
    initialAnnouncement
  );

  const [loading, setLoading] = useState(
    !initialAnnouncement
  );

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  // ----------------------------------------------------------
  // PROTECTION CONTRE LES APPELS RÉPÉTÉS
  // ----------------------------------------------------------

  const readNotificationIdRef = useRef(null);

  // ==========================================================
  // MARQUER LA NOTIFICATION COMME LUE
  // ==========================================================

  const markNotificationAsRead = useCallback(async () => {
    if (!notificationId) {
      return;
    }

    // Ne pas répéter un appel déjà réussi pour cette notification.
    if (readNotificationIdRef.current === notificationId) {
      return;
    }

    try {
      await notificationService.markAsRead(notificationId);

      // Mémoriser uniquement après confirmation de Django.
      readNotificationIdRef.current = notificationId;

      console.log(
        "Notification automatiquement marquée comme lue :",
        notificationId
      );

    } catch (readError) {
      console.error(
        "Erreur lors du marquage automatique de la notification :",
        readError.response?.data || readError.message
      );

      // Ne pas renseigner readNotificationIdRef ici.
      // Un prochain chargement pourra donc réessayer.
    }
  }, [notificationId]);

  // ==========================================================
  // CHARGER LE DÉTAIL DE L'ANNONCE
  // ==========================================================

  const loadAnnouncement = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const data = await announcementService.getAnnouncement(
          announcementId
        );

        setAnnouncement(data);

        // ----------------------------------------------------
        // MARQUAGE AUTOMATIQUE DE LA NOTIFICATION
        // ----------------------------------------------------

        // Cette opération intervient uniquement après le
        // chargement réussi de l'annonce.
        await markNotificationAsRead();

      } catch (err) {
        console.log("Erreur détail annonce :", {
          message: err.message,
          status: err.response?.status,
          data: err.response?.data,
        });

        setError(
          err.response?.data?.detail ||
          err.response?.data?.message ||
          "Impossible de récupérer le détail de cette annonce."
        );

      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [announcementId, markNotificationAsRead]
  );

  // ==========================================================
  // INITIALISATION
  // ==========================================================

  useEffect(() => {
    if (announcementId) {
      loadAnnouncement();
    } else {
      setLoading(false);
      setError("Identifiant de l'annonce introuvable.");
    }
  }, [announcementId, loadAnnouncement]);

  // ==========================================================
  // ÉTAT DE CHARGEMENT
  // ==========================================================

  if (loading && !announcement) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator
          size="large"
          color="#176B55"
        />

        <Text style={styles.loadingText}>
          Chargement de l'annonce...
        </Text>
      </SafeAreaView>
    );
  }

  // ==========================================================
  // ERREUR DE CHARGEMENT
  // ==========================================================

  if (!announcement && error) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.errorText}>
          {error}
        </Text>

        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => loadAnnouncement()}
        >
          <Text style={styles.retryText}>
            Réessayer
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>
            Retour aux annonces
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (!announcement) {
    return null;
  }

  // ==========================================================
  // DONNÉES DE L'ANNONCE
  // ==========================================================

  const target =
    TARGET_TYPES[announcement.target_type] || TARGET_TYPES.global;

  const TargetIcon = target.icon;

  // ==========================================================
  // AFFICHAGE
  // ==========================================================

  return (
    <SafeAreaView style={styles.container}>
      {/* -------------------------------------------------- */}
      {/* HEADER */}
      {/* -------------------------------------------------- */}

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backCircle}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft
            size={21}
            color="#172B4D"
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          Détail de l'annonce
        </Text>

        <View style={{ width: 42 }} />
      </View>

      {/* -------------------------------------------------- */}
      {/* CONTENU */}
      {/* -------------------------------------------------- */}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadAnnouncement(true)}
            colors={["#176B55"]}
          />
        }
      >
        {/* Icône principale */}

        <View style={styles.heroIcon}>
          <Megaphone
            size={31}
            color="#176B55"
          />
        </View>

        {/* Type de ciblage */}

        <View
          style={[
            styles.typeBadge,
            { backgroundColor: target.background },
          ]}
        >
          <TargetIcon
            size={14}
            color={target.color}
          />

          <Text
            style={[
              styles.typeText,
              { color: target.color },
            ]}
          >
            {target.label}
          </Text>
        </View>

        {/* Titre */}

        <Text style={styles.title}>
          {announcement.title}
        </Text>

        {/* Métadonnées */}

        <View style={styles.metadata}>
          <View style={styles.metadataItem}>
            <CalendarDays
              size={16}
              color="#8792A2"
            />

            <Text style={styles.metadataText}>
              {formatDate(announcement.created_at)}
            </Text>
          </View>

          <View style={styles.metadataItem}>
            <UserRound
              size={16}
              color="#8792A2"
            />

            <Text style={styles.metadataText}>
              {announcement.created_by_name || "Administration"}
            </Text>
          </View>
        </View>

        {/* Cycle concerné */}

        {announcement.target_type === "cycle" &&
          announcement.target_cycle && (
            <View style={styles.audienceBox}>
              <Text style={styles.audienceLabel}>
                Cycle concerné
              </Text>

              <Text style={styles.audienceValue}>
                {CYCLES[announcement.target_cycle] ||
                  announcement.target_cycle}
              </Text>
            </View>
          )}

        {/* Classes concernées */}

        {announcement.target_type === "class" &&
          Array.isArray(announcement.target_classes) && (
            <View style={styles.audienceBox}>
              <Text style={styles.audienceLabel}>
                Classes concernées
              </Text>

              <Text style={styles.audienceValue}>
                {announcement.target_classes.length} classe(s)
              </Text>
            </View>
          )}

        {/* Contenu de l'annonce */}

        <View style={styles.contentCard}>
          <Text style={styles.contentTitle}>
            Contenu de l'annonce
          </Text>

          <Text style={styles.content}>
            {announcement.content}
          </Text>
        </View>

        {/* Message d'erreur d'actualisation */}

        {error ? (
          <Text style={styles.warningText}>
            Actualisation impossible : {error}
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },

  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    backgroundColor: "#F5F7FA",
  },

  loadingText: {
    marginTop: 12,
    color: "#64748B",
  },

  header: {
    height: 60,
    paddingHorizontal: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E9EEF2",
  },

  backCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    color: "#172B4D",
    fontSize: 16,
    fontWeight: "800",
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  heroIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    backgroundColor: "#DDF4EA",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: 15,
    marginBottom: 18,
  },

  typeBadge: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 25,
  },

  typeText: {
    fontSize: 12,
    fontWeight: "700",
  },

  title: {
    color: "#172B4D",
    fontSize: 23,
    fontWeight: "800",
    lineHeight: 31,
    textAlign: "center",
    marginTop: 19,
    marginBottom: 20,
  },

  metadata: {
    gap: 12,
    alignItems: "center",
    marginBottom: 23,
  },

  metadataItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  metadataText: {
    color: "#8792A2",
    fontSize: 12,
  },

  audienceBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    padding: 15,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },

  audienceLabel: {
    color: "#8792A2",
    fontSize: 11,
    marginBottom: 5,
  },

  audienceValue: {
    color: "#26364A",
    fontSize: 14,
    fontWeight: "700",
  },

  contentCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 19,
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },

  contentTitle: {
    color: "#26364A",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 15,
  },

  content: {
    color: "#536477",
    fontSize: 15,
    lineHeight: 26,
  },

  errorText: {
    color: "#B42318",
    textAlign: "center",
    marginBottom: 15,
  },

  warningText: {
    color: "#B45309",
    fontSize: 12,
    marginTop: 15,
  },

  retryButton: {
    backgroundColor: "#176B55",
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 10,
  },

  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  backButton: {
    marginTop: 15,
    padding: 10,
  },

  backText: {
    color: "#176B55",
    fontWeight: "700",
  },
});