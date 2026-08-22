import axios from "axios";

// In dev, Vite's proxy forwards /api to localhost:5000 (see vite.config.js).
// In production, set VITE_API_URL to the deployed backend's URL.
const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

export async function uploadDocument(file, onProgress) {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await client.post("/documents/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) onProgress(Math.round((evt.loaded * 100) / evt.total));
    },
  });
  return data;
}

export async function summarizeDocument(documentId, length) {
  const { data } = await client.post(`/documents/${documentId}/summarize`, { length });
  return data;
}

export async function fetchHistory() {
  const { data } = await client.get("/documents");
  return data;
}

// Centralized so every caller gets the same friendly message shape,
// whether the failure was a network error or a 4xx/5xx from the API.
export function extractErrorMessage(err) {
  return (
    err.response?.data?.message ||
    err.message ||
    "Something went wrong. Please try again."
  );
}
