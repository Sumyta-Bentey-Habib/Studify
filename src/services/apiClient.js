import axios from "axios";
import { auth } from "../firebase/firebase.init";
import { DEFAULT_API_BASE_URL } from "../utils/utils";

const baseURL = import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL;

export const apiClient = axios.create({
  baseURL,
});

apiClient.interceptors.request.use(
  async (config) => {
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        const token = await currentUser.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Failed to attach auth token:", error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;
