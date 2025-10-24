import axios from "axios";

// Use relative URLs in development for MSW to work, full URL in production
const baseURL = import.meta.env.DEV ? "" : import.meta.env.VITE_API_BASE_URL;

export const api = axios.create({
  baseURL,
  withCredentials: true,
});
