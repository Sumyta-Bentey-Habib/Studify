import apiClient from "./apiClient";

export const materialService = {
  getAll: async () => {
    const res = await apiClient.get("/materials");
    return res.data;
  },
  getById: async (id) => {
    const res = await apiClient.get(`/materials/${encodeURIComponent(id)}`);
    return res.data;
  },
  create: async (payload) => {
    const res = await apiClient.post("/materials", payload);
    return res.data;
  },
  remove: async (id) => {
    const res = await apiClient.delete(`/materials/${id}`);
    return res.data;
  },
  getSavedByStudent: async (userEmail) => {
    const res = await apiClient.get(
      `/student-materials?userEmail=${encodeURIComponent(userEmail)}`
    );
    return res.data;
  },
  saveForStudent: async (payload) => {
    const res = await apiClient.post("/student-materials", payload);
    return res.data;
  },
};
