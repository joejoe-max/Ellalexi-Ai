const configuredBase = (import.meta.env.VITE_API_BASE_URL || "").trim();
const useNetlifyProxy = import.meta.env.VITE_API_PROXY === "true";

export function apiUrl(path) {
  const normalizedPath = path.startsWith("/") ? path : "/" + path;

  // The normal production setup uses two independent Pxxl Space servers.
  // VITE_API_BASE_URL points directly to the backend server's public origin.
  // A same-origin proxy is optional and must be configured deliberately.
  if (useNetlifyProxy) return normalizedPath;

  if (!configuredBase) return normalizedPath;

  const base = configuredBase.replace(/\/+$/, "");
  return base + normalizedPath;
}
