
import api from "./api";

const parentService = {
  /**
   * Récupérer le tableau de bord du parent.
   *
   * @param {Object} params
   * @param {string} params.search
   * @param {number|string} params.classe_id
   * @param {string} params.start_date
   * @param {string} params.end_date
   */
  async getDashboard(params = {}) {
    const response = await api.get("/parent/dashboard/", {
      params,
    });

    return response.data;
  },
};

export default parentService;
