const configuredBase = (import.meta.env.VITE_API_BASE_URL || "").trim();

export function apiUrl(path) {
  if (!configuredBase) {
    throw new Error("The API URL is not configured. Set VITE_API_BASE_URL in the frontend deployment environment and rebuild.");
  }
  const base = configuredBase.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : "/" + path;
  return base + normalizedPath;
}
