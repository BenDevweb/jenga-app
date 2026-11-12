import api from "./api";

const profileService = {
  async getMe() {
    const response = await api.get("/auth/me/");
    return response.data;
  },

  async updateMyProfile(data) {
    const response = await api.patch(
      "/auth/me/profile/",
      data
    );

    return response.data;
  },
};

export default profileService;