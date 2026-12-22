const configuredBase = import.meta.env.VITE_API_BASE_URL || "";
export function apiUrl(path) {
  const base = configuredBase.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : "/" + path;
  return base ? base + normalizedPath : normalizedPath;
}
