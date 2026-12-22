
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
} from "react-native";

import {
  Megaphone,
  Search,
  CalendarDays,
  UserRound,
  ChevronRight,
  School,
  Users,
  Globe,
  UserCheck,
  Inbox,
  X,
} from "lucide-react-native";

import announcementService from "../../services/announcementService";
import { useNotifications } from "../../contexts/NotificationContext";

const FILTERS = [
  { key: "all", label: "Toutes" },
  { key: "global", label: "École" },
  { key: "cycle", label: "Mon cycle" },
  { key: "class", label: "Ma classe" },
  { key: "individual", label: "Personnelles" },
];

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

const formatDate = (dateString) => {
  if (!dateString) return "";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const AnnouncementCard = ({ announcement, onPress }) => {
  const target =
    TARGET_TYPES[announcement.target_type] || TARGET_TYPES.global;

  const TargetIcon = target.icon;

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View style={styles.cardTop}>
        <View
          style={[
            styles.typeIcon,
            { backgroundColor: target.background },
          ]}
        >
          <Megaphone color={target.color} size={21} />
        </View>

        <View style={styles.cardTopContent}>
          <View
            style={[
              styles.typeBadge,
              { backgroundColor: target.background },
            ]}
          >
            <TargetIcon size={12} color={target.color} />

            <Text
              style={[
                styles.typeBadgeText,
                { color: target.color },
              ]}
            >
              {target.label}
            </Text>
          </View>

          <Text style={styles.date}>
            <CalendarDays size={12} color="#8792A2" />{" "}
            {formatDate(announcement.created_at)}
          </Text>
        </View>

        <ChevronRight size={20} color="#A0A8B5" />
      </View>

      <Text style={styles.announcementTitle} numberOfLines={2}>
        {announcement.title}
      </Text>

      <Text style={styles.contentPreview} numberOfLines={3}>
        {announcement.content}
      </Text>

      <View style={styles.cardFooter}>
        <View style={styles.author}>
          <UserRound size={14} color="#64748B" />

          <Text style={styles.authorText} numberOfLines={1}>
            {announcement.created_by_name || "Administration"}
          </Text>
        </View>

        <Text style={styles.readMore}>Lire l'annonce</Text>
      </View>
    </TouchableOpacity>
  );
};

export default function AnnoncesScreen({ navigation }) {
  const [announcements, setAnnouncements] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Écoute des événements WebSocket globaux
  const { lastEvent } = useNotifications();

  // Chargement des annonces depuis l'API REST
  const loadAnnouncements = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await announcementService.getAnnouncements();

      setAnnouncements(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("Erreur chargement annonces :", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
        url: err.config?.url,
      });

      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Impossible de récupérer les annonces."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Chargement initial et actualisation au retour sur l'écran
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      loadAnnouncements();
    });

    return unsubscribe;
  }, [navigation, loadAnnouncements]);

  // Actualisation automatique à la réception d'une nouvelle annonce
  useEffect(() => {
    if (!lastEvent) return;

    const category = String(
      lastEvent.category ||
      lastEvent.notification_type ||
      ""
    ).toUpperCase();

    if (category !== "ANNONCE") return;

    console.log(
      "Nouvelle annonce reçue par WebSocket :",
      lastEvent
    );

    loadAnnouncements();
  }, [lastEvent, loadAnnouncements]);

  // Filtrage et recherche locale
  const filteredAnnouncements = useMemo(() => {
    let data = [...announcements];

    if (selectedFilter !== "all") {
      data = data.filter(
        (item) => item.target_type === selectedFilter
      );
    }

    const query = search.trim().toLowerCase();

    if (query) {
      data = data.filter((item) => {
        const title = item.title || "";
        const content = item.content || "";
        const author = item.created_by_name || "";

        return (
          title.toLowerCase().includes(query) ||
          content.toLowerCase().includes(query) ||
          author.toLowerCase().includes(query)
        );
      });
    }

    return data;
  }, [announcements, selectedFilter, search]);

  // Ouverture du détail d'une annonce
  const openDetails = (announcement) => {
    navigation.navigate("AnnouncementDetails", {
      announcementId: announcement.id,
      announcement,
    });
  };

  const renderItem = ({ item }) => (
    <AnnouncementCard
      announcement={item}
      onPress={() => openDetails(item)}
    />
  );

  if (loading && announcements.length === 0) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#176B55" />

        <Text style={styles.loadingText}>
          Chargement des annonces...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Annonces</Text>

          <Text style={styles.headerSubtitle}>
            Les informations et communications de l'école
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Megaphone size={23} color="#176B55" />
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Search size={19} color="#8792A2" />

        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher une annonce..."
          placeholderTextColor="#9AA3AF"
          value={search}
          onChangeText={setSearch}
        />

        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <X size={18} color="#8792A2" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        horizontal
        data={FILTERS}
        keyExtractor={(item) => item.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
        renderItem={({ item }) => {
          const active = selectedFilter === item.key;

          return (
            <TouchableOpacity
              onPress={() => setSelectedFilter(item.key)}
              style={[
                styles.filterButton,
                active && styles.activeFilter,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  active && styles.activeFilterText,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      <View style={styles.resultsHeader}>
        <Text style={styles.resultsTitle}>
          Communications récentes
        </Text>

        <Text style={styles.resultsCount}>
          {filteredAnnouncements.length} annonce(s)
        </Text>
      </View>

      {error ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.errorText}>{error}</Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => loadAnnouncements()}
          >
            <Text style={styles.retryText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredAnnouncements}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadAnnouncements(true)}
              colors={["#176B55"]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Inbox size={42} color="#A0A8B5" />

              <Text style={styles.emptyTitle}>
                Aucune annonce disponible
              </Text>

              <Text style={styles.emptyText}>
                Les annonces correspondant à ce filtre apparaîtront ici.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F7FA",
  },
  loadingText: {
    marginTop: 12,
    color: "#64748B",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: "#172B4D",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#7B8794",
    marginTop: 5,
  },
  headerIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#DDF4EA",
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    marginHorizontal: 20,
    marginBottom: 15,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "#E8EDF2",
  },
  searchInput: {
    flex: 1,
    color: "#172B4D",
    fontSize: 14,
  },
  filters: {
    paddingHorizontal: 20,
    paddingBottom: 18,
    gap: 9,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E4EAF0",
  },
  activeFilter: {
    backgroundColor: "#176B55",
    borderColor: "#176B55",
  },
  filterText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
  },
  activeFilterText: {
    color: "#FFFFFF",
  },
  resultsHeader: {
    paddingHorizontal: 20,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  resultsTitle: {
    color: "#26364A",
    fontWeight: "700",
    fontSize: 15,
  },
  resultsCount: {
    color: "#8792A2",
    fontSize: 12,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    flexGrow: 1,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 16,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: "#E9EEF2",
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  typeIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  cardTopContent: {
    flex: 1,
    marginLeft: 11,
    gap: 5,
  },
  typeBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  date: {
    color: "#8792A2",
    fontSize: 11,
  },
  announcementTitle: {
    color: "#172B4D",
    fontSize: 16,
    fontWeight: "800",
    marginTop: 16,
    lineHeight: 22,
  },
  contentPreview: {
    color: "#68778A",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: "#F0F2F5",
    marginTop: 14,
    paddingTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  author: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  authorText: {
    color: "#64748B",
    fontSize: 11,
    flexShrink: 1,
  },
  readMore: {
    color: "#176B55",
    fontSize: 11,
    fontWeight: "700",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 35,
    paddingVertical: 45,
  },
  emptyTitle: {
    color: "#26364A",
    fontWeight: "700",
    fontSize: 16,
    marginTop: 15,
  },
  emptyText: {
    color: "#8792A2",
    textAlign: "center",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },
  errorText: {
    color: "#B42318",
    textAlign: "center",
    marginBottom: 15,
  },
  retryButton: {
    backgroundColor: "#176B55",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
