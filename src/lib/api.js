// The frontend always talks to the separately deployed API. In local development,
// the standalone Express service runs on port 8080; there is no Vercel API fallback.
const configuredBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export function apiUrl(path) {
  const base = configuredBase.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : "/" + path;
  return base + normalizedPath;
}
