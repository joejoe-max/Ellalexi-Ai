const configuredBase = (import.meta.env.VITE_API_BASE_URL || "").trim();
const useNetlifyProxy = import.meta.env.VITE_API_PROXY === "true";

export function apiUrl(path) {
  const normalizedPath = path.startsWith("/") ? path : "/" + path;

  // Netlify serves the frontend and proxies /api/* to Render. Keeping these
  // requests same-origin avoids requiring the visitor's browser network to
  // reach onrender.com directly.
  if (useNetlifyProxy) return normalizedPath;

  // Direct backend URLs remain available for local development and other
  // deployments that have not enabled the Netlify proxy.
  if (!configuredBase) return normalizedPath;

  const base = configuredBase.replace(/\/+$/, "");
  return base + normalizedPath;
}
