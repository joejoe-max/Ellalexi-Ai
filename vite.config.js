import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function offlineServiceWorker() {
  return {
    name: "ellabrief-offline-service-worker",
    apply: "build",
    generateBundle(_options, bundle) {
      const precache = Object.keys(bundle)
        .filter(name => name === "index.html" || name === "manifest.webmanifest" || name.startsWith("assets/") || name.startsWith("icons/") || name === "favicon.svg")
        .map(name => "/" + name);
      precache.push("/", "/index.html", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/maskable-512.png", "/favicon.svg", "/FB_IMG_17956838197394767.jpg");
      const source = `const CACHE="ellabrief-shell-v3";
const PRECACHE=${JSON.stringify(precache)};
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(PRECACHE)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("ellabrief-shell-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=="GET"||url.origin!==self.location.origin)return;
 if(url.pathname.startsWith("/api/"))return;
 if(request.mode==="navigate"){event.respondWith(fetch(request).then(response=>response.ok?response:Promise.reject()).catch(async()=>await caches.match("/index.html")||await caches.match("/")));return;}
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{
  if(response.ok&&(url.pathname.startsWith("/assets/")||url.pathname.startsWith("/icons/"))){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}
  return response;
 })));
});`;
      this.emitFile({ type: "asset", fileName: "sw.js", source });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), offlineServiceWorker()],
  server: { host: "0.0.0.0", port: 5173, strictPort: true },
  preview: { host: "0.0.0.0", port: 4173, strictPort: true },
});
