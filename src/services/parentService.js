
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
   * Historique des présences et absences d'un élève.
   */
  async getAttendanceHistory(studentId, params = {}) {
    if (!studentId) {
      throw new Error("L'identifiant de l'élève est obligatoire.");
    }

    const response = await api.get("/studentAttendance/", {
      params: {
        ...params,
        student_id: studentId,
      },
    });

    return response.data;
  },

  /**
   * Soumettre une justification d'absence.
   * Le document est facultatif.
   */
  async submitAttendanceJustification(attendanceId, data) {
    if (!attendanceId) {
      throw new Error("L'identifiant de la présence est obligatoire.");
    }

    const reason = data?.reason?.trim();

    if (!reason || reason.length < 5) {
      throw new Error(
        "Le motif doit contenir au moins 5 caractères."
      );
    }

    const formData = new FormData();

    formData.append("reason", reason);

    if (data.document) {
      if (!data.document.uri) {
        throw new Error("Le fichier sélectionné est invalide.");
      }

      formData.append("document", {
        uri: data.document.uri,
        name: data.document.name || "justification.pdf",
        type: data.document.mimeType || "application/pdf",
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