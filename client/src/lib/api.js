import axios from "axios";

// Point to FastAPI backend
const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL,
  withCredentials: true,
});
