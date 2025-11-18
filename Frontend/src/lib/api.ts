// Centralized axios instance with baseURL for API calls
import axios from "axios";

// In development, Vite proxy handles /api -> http://localhost:3001
// In production, you'd set this to your backend URL
const baseURL = import.meta.env.VITE_API_BASE_URL || "";

export const apiClient = axios.create({
  baseURL,
  timeout: 120000, // 2 minutes for large file uploads
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor for debugging (dev only)
if (import.meta.env.DEV) {
  apiClient.interceptors.request.use(
    (config) => {
      console.debug(`[API] ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    },
    (error) => {
      console.error("[API] Request error:", error);
      return Promise.reject(error);
    }
  );

  // Response interceptor for debugging (dev only)
  apiClient.interceptors.response.use(
    (response) => {
      console.debug(`[API] ${response.status} ${response.config.url}`);
      return response;
    },
    (error) => {
      console.error(`[API] ${error.response?.status || "ERROR"} ${error.config?.url}`, error.response?.data || error.message);
      return Promise.reject(error);
    }
  );
}

// Health check utility
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await apiClient.get("/api/health");
    return response.data?.status === "ok";
  } catch (error) {
    console.error("[API] Backend health check failed:", error);
    return false;
  }
}

