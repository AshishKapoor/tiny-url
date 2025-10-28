const RAW_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3001";

export const apiBaseUrl = RAW_API_BASE_URL.replace(/\/$/, "");
