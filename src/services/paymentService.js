import apiClient from "./apiClient";

export const paymentService = {
  createCheckoutSession: async (payload) => {
    const res = await apiClient.post("/create-checkout-session", payload);
    return res.data;
  },
  verifyPaymentSession: async (sessionId) => {
    const res = await apiClient.get(
      `/verify-payment-session?sessionId=${encodeURIComponent(sessionId)}`
    );
    return res.data;
  },
};
