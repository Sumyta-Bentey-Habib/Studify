import apiClient from "./apiClient";

export const userService = {
  getByEmail: async (email) => {
    const res = await apiClient.get(`/users/${encodeURIComponent(email)}`);
    return res.data;
  },
  create: async (payload) => {
    const res = await apiClient.post("/users", payload);
    return res.data;
  },
  getAll: async () => {
    const res = await apiClient.get("/users");
    return res.data;
  },
  updateRole: async (userId, role) => {
    const res = await apiClient.patch(`/users/${userId}/role`, { role });
    return res.data;
  },
  remove: async (userId) => {
    const res = await apiClient.delete(`/users/${userId}`);
    return res.data;
  },
  requestTutorUpgrade: async (payload) => {
    const res = await apiClient.post("/upgrade-request", payload);
    return res.data;
  },
  getUpgradeRequests: async () => {
    const res = await apiClient.get("/admin/upgrade-requests");
    return res.data;
  },
  approveUpgradeRequest: async (id) => {
    const res = await apiClient.post(`/admin/upgrade-requests/${id}/approve`);
    return res;
  },
  rejectUpgradeRequest: async (id) => {
    const res = await apiClient.post(`/admin/upgrade-requests/${id}/reject`);
    return res;
  },
};
