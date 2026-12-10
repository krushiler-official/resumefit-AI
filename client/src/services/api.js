import axios from "axios";
import { getToken, clearToken } from "./authService";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: BASE_URL });

// Attach JWT to every request.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401, clear the stale token and redirect to /login once.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearToken();
      // Only redirect if we are not already on the login page.
      if (!window.location.pathname.startsWith("/login")) {
        window.location.replace("/login");
      }
    }
    return Promise.reject(error);
  }
);

export async function analyzeResume(file, jobDescription) {
  const formData = new FormData();
  formData.append("resume", file);
  formData.append("jobDescription", jobDescription);
  const response = await api.post("/analyses/analyze", formData);
  return response.data;
}

export async function getAnalysisHistory() {
  const response = await api.get("/analyses/history");
  return response.data;
}

export async function getAnalysisById(id) {
  const response = await api.get(`/analyses/history/${id}`);
  return response.data;
}
