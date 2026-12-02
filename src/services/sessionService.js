import apiClient from "./apiClient";

export const sessionService = {
  getAll: async () => {
    const res = await apiClient.get("/sessions");
    return res.data;
  },
  getById: async (id) => {
    const res = await apiClient.get(`/sessions/${id}`);
    return res.data;
  },
  create: async (payload) => {
    const res = await apiClient.post("/sessions", payload);
    return res.data;
  },
  remove: async (id) => {
    const res = await apiClient.delete(`/sessions/${id}`);
    return res.data;
  },
  getBooked: async () => {
    const res = await apiClient.get("/booked-sessions");
    return res.data;
  },
  book: async (payload) => {
    const res = await apiClient.post("/booked-sessions", payload);
    return res.data;
  },
  cancelBooking: async (id) => {
    const res = await apiClient.delete(`/booked-sessions/${id}`);
    return res.data;
  },
};
