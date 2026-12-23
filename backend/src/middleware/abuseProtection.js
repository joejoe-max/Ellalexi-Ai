const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS_PER_HOUR = 10;
const MIN_REQUEST_GAP_MS = 5 * 1000;
const MAX_ACTIVE_PER_IP = 2;
const MAX_GLOBAL_ACTIVE = 3;
const MAX_TRACKED_IPS = 10_000;

// This is intentionally process-local for the current single-instance deployment.
// If the host starts multiple instances, a shared atomic store will be required.
const clients = new Map();
let globalActive = 0;
let lastSweep = 0;

function clientKey(req) {
  const raw = String(req.ip || req.socket?.remoteAddress || "unknown").trim();
  return raw.startsWith("::ffff:") ? raw.slice(7) : raw;
}

function getRecord(ip, now) {
  let record = clients.get(ip);
  if (!record) {
    if (clients.size >= MAX_TRACKED_IPS) {
      let oldestIp = null;
      let oldestTime = Infinity;
      for (const [candidateIp, candidate] of clients) {
        if (!candidate.active && candidate.touchedAt < oldestTime) {
          oldestIp = candidateIp;
          oldestTime = candidate.touchedAt;
        }
      }
      if (oldestIp !== null) clients.delete(oldestIp);
    }
    record = { actionTimes: [], verifyTimes: [], lastActionAt: 0, active: 0, touchedAt: now };
    clients.set(ip, record);
  }
  record.touchedAt = now;
  return record;
}

function sweep(now) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [ip, record] of clients) {
    record.actionTimes = record.actionTimes.filter(time => now - time < WINDOW_MS);
    record.verifyTimes = record.verifyTimes.filter(time => now - time < WINDOW_MS);
    if (!record.active && !record.actionTimes.length && !record.verifyTimes.length && now - record.touchedAt > WINDOW_MS) {
      clients.delete(ip);
    }
  }
}

function reject(res, code, message, retryAfterSeconds = 0) {
  if (retryAfterSeconds > 0) res.setHeader("Retry-After", String(retryAfterSeconds));
  res.setHeader("Cache-Control", "no-store");
  return res.status(429).json({ code, message, retryAfterSeconds });
}

export function createAbuseProtection() {
  return function abuseProtection(req, res, next) {
    const now = Date.now();
    sweep(now);
    const ip = clientKey(req);
    const record = getRecord(ip, now);
    const isVerification = String(req.originalUrl || req.url || "").split("?")[0] === "/api/legal/verify";
    const bucket = isVerification ? record.verifyTimes : record.actionTimes;

    if (record.active >= MAX_ACTIVE_PER_IP) {
      return reject(res, "app_concurrency_limit", "Please wait for your current request to finish before starting another.", 5);
    }
    if (globalActive >= MAX_GLOBAL_ACTIVE) {
      return reject(res, "app_busy", "EllaBrief is handling several requests right now. Please try again shortly.", 10);
    }

    if (!isVerification && record.lastActionAt) {
      const elapsed = now - record.lastActionAt;
      if (elapsed < MIN_REQUEST_GAP_MS) {
        return reject(res, "app_cooldown", "Please wait a few seconds before starting another request.", Math.ceil((MIN_REQUEST_GAP_MS - elapsed) / 1000));
      }
    }

    while (bucket.length && now - bucket[0] >= WINDOW_MS) bucket.shift();
    if (bucket.length >= MAX_REQUESTS_PER_HOUR) {
      const retry = Math.max(1, Math.ceil((WINDOW_MS - (now - bucket[0])) / 1000));
      return reject(res, "app_rate_limit", "You've reached the current usage limit. Please try again later.", retry);
    }

    bucket.push(now);
    if (!isVerification) record.lastActionAt = now;
    record.active += 1;
    globalActive += 1;

    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      record.active = Math.max(0, record.active - 1);
      globalActive = Math.max(0, globalActive - 1);
      record.touchedAt = Date.now();
    };
    res.once("finish", release);
    res.once("close", release);
    next();
  };
}

export const abuseProtectionLimits = Object.freeze({
  requestsPerHour: MAX_REQUESTS_PER_HOUR,
  minimumGapMs: MIN_REQUEST_GAP_MS,
  concurrentPerIp: MAX_ACTIVE_PER_IP,
  globalConcurrent: MAX_GLOBAL_ACTIVE,
  windowMs: WINDOW_MS
});
