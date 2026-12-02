import apiClient from "./apiClient";

export const noteService = {
  getByUserEmail: async (userEmail) => {
    const res = await apiClient.get(
      `/notes?userEmail=${encodeURIComponent(userEmail)}`
    );
    return res.data;
  },
  create: async (payload) => {
    const res = await apiClient.post("/notes", payload);
    return res.data;
  },
  remove: async (id) => {
    const res = await apiClient.delete(`/notes/${id}`);
    return res.data;
  },
};
