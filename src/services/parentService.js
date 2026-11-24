
import api from "./api";

const parentService = {
  /**
   * Tableau de bord du parent et de ses enfants.
   */
  async getDashboard(params = {}) {
    const response = await api.get("/parent/dashboard/", {
      params,
    });

    return response.data;
  },

  /**
   * Historique complet des présences et absences
   * d'un élève avec gestion de la pagination DRF.
   *
   * Retourne toujours un tableau de pointages.
   */
  async getAttendanceHistory(studentId, params = {}) {
    if (!studentId) {
      throw new Error(
        "L'identifiant de l'élève est obligatoire."
      );
    }

    const pageSize = Math.max(
      1,
      Number(params.page_size) || 100
    );

    let nextUrl = "/studentAttendance/";
    let firstRequest = true;

    const attendances = [];
    const visitedUrls = new Set();

    while (nextUrl) {
      const response = firstRequest
        ? await api.get(nextUrl, {
            params: {
              ...params,
              student_id: studentId,
              page_size: pageSize,
            },
          })
        : await api.get(nextUrl);

      firstRequest = false;

      const data = response.data;

      // API sans pagination : réponse directement sous forme de tableau.
      if (Array.isArray(data)) {
        attendances.push(...data);
        break;
      }

      // API paginée Django REST Framework.
      if (Array.isArray(data?.results)) {
        attendances.push(...data.results);
      } else if (Array.isArray(data?.attendances)) {
        attendances.push(...data.attendances);
      }

      // Récupérer l'URL de la page suivante.
      nextUrl = data?.next || null;

      // Protection contre une boucle de pagination.
      if (nextUrl) {
        if (visitedUrls.has(nextUrl)) {
          console.warn(
            "Pagination interrompue : URL déjà visitée."
          );

          break;
        }

        visitedUrls.add(nextUrl);
      }
    }

    // Tri chronologique décroissant.
    attendances.sort((a, b) => {
      return (
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
      );
    });

    return attendances;
  },

  /**
   * Soumettre une justification d'absence.
   *
   * Endpoint :
   * POST /studentAttendance/{attendanceId}/justify/
   *
   * Données :
   * - reason : motif obligatoire
   * - document : pièce justificative facultative
   *
   * Le document est transmis en multipart/form-data.
   */
  async submitAttendanceJustification(attendanceId, data) {
    if (!attendanceId) {
      throw new Error(
        "L'identifiant de la présence est obligatoire."
      );
    }

    if (!data || typeof data !== "object") {
      throw new Error(
        "Les informations de justification sont obligatoires."
      );
    }

    const reason =
      typeof data.reason === "string"
        ? data.reason.trim()
        : "";

    if (!reason || reason.length < 5) {
      throw new Error(
        "Le motif doit contenir au moins 5 caractères."
      );
    }

    if (reason.length > 2000) {
      throw new Error(
        "Le motif ne peut pas dépasser 2000 caractères."
      );
    }

    const formData = new FormData();

    formData.append("reason", reason);

    // Document facultatif.
    if (data.document) {
      const file = data.document;

      if (!file.uri) {
        throw new Error(
          "Le fichier sélectionné est invalide."
        );
      }

      formData.append("document", {
        uri: file.uri,
        name: file.name || "justification",
        type: file.mimeType || "application/octet-stream",
      });
    }

    const response = await api.post(
      `/studentAttendance/${attendanceId}/justify/`,
      formData,
      {
        headers: {
          Accept: "application/json",
        },
      }
    );

    return response.data;
  },
};

export default parentService;