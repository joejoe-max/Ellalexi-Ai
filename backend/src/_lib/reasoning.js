import { estimateRequestTokens } from "./tokenBudget.js";

const DEFAULT_GROQ_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];
const DEFAULT_GEMINI_MODELS = ["gemini-3.1-flash-lite", "gemini-3.5-flash-lite", "gemini-3.8-flash"];
const DEFAULT_META_MODEL = "muse-spark-1.3";
const DEFAULT_OPENROUTER_MODEL = "openrouter/free";
const DEFAULT_FREE_GATEWAY_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_FREE_GATEWAY_URL = "https://generativelanguage.googleapis.com/v1beta/openai";
const DEFAULT_OUTPUT_TOKENS = 1000;

const csv = value => String(value || "").split(",").map(item => item.trim()).filter(Boolean);
export function getGroqReasoningModels() {
  return csv(process.env.GROQ_REASONING_MODELS).length ? csv(process.env.GROQ_REASONING_MODELS) : [...DEFAULT_GROQ_MODELS];
}
export function getOpenRouterModels() { return ["openrouter/free"]; }
export function getGeminiAnalysisModels() {
  const configured = csv(process.env.GEMINI_ANALYSIS_MODELS || process.env.GEMINI_MODELS);
  return [...new Set(configured.length ? configured : DEFAULT_GEMINI_MODELS)].slice(0, 3);
}
export function getMetaModel() { return process.env.META_MODEL_API_MODEL || DEFAULT_META_MODEL; }
export function getOpenRouterModel() { return process.env.OPENROUTER_REASONING_MODEL || DEFAULT_OPENROUTER_MODEL; }
export function getFreeGatewayModel() { return process.env.FREE_GATEWAY_MODEL || DEFAULT_FREE_GATEWAY_MODEL; }
export function getReasoningProviderOrder(stage) {
  const feature = String(stage || "default").replace(/[^a-z0-9]/gi, "_").toUpperCase();
  const confidentialStages = new Set(["document_analysis", "legal_verification", "legal_principles", "follow_up", "cross_document_comparison", "assistant_ask_ella", "assistant_court_procedures", "assistant_emergency_mode"]);
  const configured = [...new Set(csv(process.env[`AI_PROVIDER_ORDER_${feature}`]).filter(provider => ["gemini", "groq", "free", "openrouter", "meta"].includes(provider) && !(provider === "free" && confidentialStages.has(stage))))];
  const defaults = ["follow_up", "assistant_ask_ella"].includes(stage) ? ["groq", "gemini", "openrouter", "meta"] : ["gemini", "groq", "openrouter", "meta"];
  if (stage === "daily_tea") defaults.splice(2, 0, "free");
  return configured.length ? [...configured, ...defaults.filter(provider => !configured.includes(provider))] : defaults;
}

export function classifyReasoningError(status, payload = {}, cause) {
  const code = String(payload?.error?.code || payload?.error?.type || payload?.error?.status || "").toLowerCase();
  const message = String(payload?.error?.message || "").toLowerCase();
  const blob = code + " " + message;
  if (cause?.name === "TimeoutError" || cause?.name === "AbortError") return { kind: "timeout", retry: true, message: "The AI service took too long to respond." };
  if (cause instanceof TypeError) return { kind: "network_error", retry: true, message: "The AI service could not be reached." };
  if (cause?.name === "EmptyResponseError") return { kind: "empty_response", retry: true, message: "The AI service returned an empty response." };
  if (cause?.kind === "truncated_response") return { kind: "truncated_response", retry: true, message: "The AI service reached its output token limit before completing the response." };
  if (cause?.kind === "invalid_response") return { kind: "invalid_response", retry: true, message: "The AI service returned content that failed application validation." };
  if (status === 429 || /rate_limit|quota|resource_exhausted|too_many_requests/.test(blob)) return { kind: "rate_limit", retry: true, message: "The AI service is temporarily busy." };
  if (/json_validate_failed|failed to validate json|failed_generation/.test(blob)) return { kind: "json_validation", retry: true, message: "The AI service could not produce valid structured output." };
  if ((status === 400 || status === 422) && /response_format|json_schema|structured output/.test(blob)) return { kind: "unsupported_format", retry: true, message: "The AI model does not support the requested response format." };
  if (status === 413) return { kind: "request_too_large", retry: false, message: "The document context is too large for the AI provider request." };
  if (status === 404 || /model_not_found|model_unavailable/.test(blob)) return { kind: "model_unavailable", retry: true, message: "The selected AI model is unavailable." };
  if ([408, 500, 502, 503, 504].includes(status)) return { kind: "provider_unavailable", retry: true, message: "The AI service is temporarily unavailable." };
  if (status === 401 || status === 403) return { kind: "configuration", retry: false, message: "The AI provider could not authenticate the request." };
  if (status === 400 || status === 422) return { kind: "invalid_request", retry: false, message: "The AI request could not be processed." };
  return { kind: "provider_error", retry: false, message: "The AI request failed." };
}

export function classifyProviderPayload(payload) {
  const choice = payload?.choices?.[0];
  const message = choice?.message;
  const content = message?.content;
  const diagnostics = {
    choiceCount: Array.isArray(payload?.choices) ? payload.choices.length : 0,
    finishReason: choice?.finish_reason || null,
    messageContentType: Array.isArray(content) ? "array" : typeof content,
    messageContentLength: typeof content === "string" ? content.length : null,
    reasoningContentLength: typeof message?.reasoning === "string" ? message.reasoning.length : null,
    refusalPresent: Boolean(message?.refusal),
    toolCallCount: Array.isArray(message?.tool_calls) ? message.tool_calls.length : 0,
    promptTokens: Number(payload?.usage?.prompt_tokens || 0) || null,
    completionTokens: Number(payload?.usage?.completion_tokens || 0) || null
  };
  if (choice?.finish_reason === "length") return { kind: "truncated_response", detail: "finish_reason_length", diagnostics };
  if (typeof content !== "string" || !content.trim()) return { kind: "empty_response", detail: !choice ? "missing_choice" : "missing_content", diagnostics };
  return { kind: "ok", diagnostics };
}

function toMessages(parts = [], systemInstruction) {
  const content = parts.map(part => typeof part?.text === "string" ? part.text : "").filter(Boolean).join("\n\n");
  return [...(systemInstruction ? [{ role: "system", content: systemInstruction }] : []), { role: "user", content }];
}
function normalizeJsonSchema(schema) {
  if (!schema || typeof schema !== "object" || Array.isArray(schema)) return schema;
  const result = {};
  for (const [key, value] of Object.entries(schema)) {
    if (key === "type" && typeof value === "string") result[key] = value.toLowerCase();
    else if (key === "properties" && value && typeof value === "object") result[key] = Object.fromEntries(Object.entries(value).map(([name, child]) => [name, normalizeJsonSchema(child)]));
    else if (key === "items") result[key] = normalizeJsonSchema(value);
    else result[key] = value;
  }
  if (result.type === "object" && !("additionalProperties" in result)) result.additionalProperties = false;
  return result;
}
function responseFormat(config = {}, mode = "schema") {
  if (config.responseMimeType !== "application/json") return undefined;
  if (mode === "object" || !config.responseSchema) return { type: "json_object" };
  return { type: "json_schema", json_schema: { name: "ellabrief_response", strict: true, schema: normalizeJsonSchema(config.responseSchema) } };
}
function safeLog(stage, provider, model, kind, details = {}) {
  console.info("[ellabrief-reasoning]", { stage: String(stage || "reasoning").slice(0, 50), provider, model, kind, ...details });
}
function rateLimitHeaders(headers) {
  if (!headers?.get) return {};
  const names = ["retry-after", "x-ratelimit-limit-requests", "x-ratelimit-limit-tokens", "x-ratelimit-remaining-requests", "x-ratelimit-remaining-tokens", "x-ratelimit-reset-requests", "x-ratelimit-reset-tokens"];
  return Object.fromEntries(names.map(name => [name, headers.get(name)]).filter(([, value]) => value !== null));
}
function makeError(classified, candidate, status, payload = {}) {
  return Object.assign(new Error(classified.message), classified, {
    provider: candidate.provider, model: candidate.model,
    httpStatus: classified.kind === "invalid_request" ? 400 : 503,
    providerStatus: status || null,
    providerCode: String(payload?.error?.code || payload?.error?.type || payload?.error?.status || "").slice(0, 80) || null
  });
}
function candidates(stage) {
  const available = new Map();
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) available.set("gemini", getGeminiAnalysisModels().map(model => ({ provider: "gemini", model, key: geminiKey, kind: "gemini", url: "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent" })));
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) available.set("groq", getGroqReasoningModels().map(model => ({ provider: "groq", model, key: groqKey, kind: "chat", url: "https://api.groq.com/openai/v1/chat/completions" })));
  const freeKey = process.env.FREE_GATEWAY_API_KEY;
  const freeUrl = process.env.FREE_GATEWAY_BASE_URL || DEFAULT_FREE_GATEWAY_URL;
  if (freeKey && freeUrl) {
    try {
      const url = new URL(freeUrl);
      if (["https:", "http:"].includes(url.protocol)) {
        const base = url.href.replace(/\/$/, "");
        const endpoint = base.endsWith("/chat/completions") ? base : base + "/chat/completions";
        available.set("free", [{ provider: "free", model: getFreeGatewayModel(), key: freeKey, kind: "chat", url: endpoint }]);
      }
    }
    catch { /* Invalid optional gateway configuration stays unavailable. */ }
  }
  const openRouterKey = process.env.OPENROUTER_API_KEY;
  if (openRouterKey) available.set("openrouter", [{ provider: "openrouter", model: getOpenRouterModel(), key: openRouterKey, kind: "chat", url: "https://openrouter.ai/api/v1/chat/completions" }]);
  const metaKey = process.env.META_MODEL_API_KEY || process.env.META_API_KEY;
  if (metaKey) available.set("meta", [{ provider: "meta", model: getMetaModel(), key: metaKey, kind: "chat", url: "https://api.meta.ai/v1/chat/completions" }]);
  return getReasoningProviderOrder(stage).flatMap(provider => available.get(provider) || []);
}
function requestBody(candidate, messages, parts, systemInstruction, generationConfig, mode, stream = false) {
  const maxTokens = Math.max(256, Number(generationConfig.maxOutputTokens || DEFAULT_OUTPUT_TOKENS));
  if (candidate.kind === "gemini") {
    const config = { temperature: Number.isFinite(generationConfig.temperature) ? generationConfig.temperature : 0.2, maxOutputTokens: maxTokens };
    if (generationConfig.responseMimeType === "application/json") {
      config.responseMimeType = "application/json";
      if (generationConfig.responseSchema) config.responseSchema = generationConfig.responseSchema;
    }
    return {
      ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
      contents: [{ role: "user", parts: parts.filter(part => typeof part?.text === "string").map(part => ({ text: part.text })) }],
      generationConfig: config
    };
  }
  const body = { model: candidate.model, messages, temperature: Number.isFinite(generationConfig.temperature) ? generationConfig.temperature : 0.2, max_tokens: maxTokens, stream };
  // Meta's Chat Completions endpoint is OpenAI-compatible. Use JSON-object mode
  // rather than assuming every Muse model accepts OpenAI strict JSON Schema.
  const format = candidate.provider === "meta" ? responseFormat(generationConfig, "object") : responseFormat(generationConfig, mode);
  if (format) body.response_format = format;
  if (candidate.model.includes("gpt-oss")) body.reasoning_effort = "low";
  return body;
}
function extractResult(candidate, payload) {
  if (candidate.kind === "gemini") {
    const choice = payload?.candidates?.[0];
    const text = (choice?.content?.parts || []).map(part => typeof part.text === "string" ? part.text : "").join("");
    const finishReason = choice?.finishReason || "STOP";
    const diagnostics = { choiceCount: Array.isArray(payload?.candidates) ? payload.candidates.length : 0, finishReason, messageContentType: typeof text, messageContentLength: text.length, promptTokens: payload?.usageMetadata?.promptTokenCount || null, completionTokens: payload?.usageMetadata?.candidatesTokenCount || null };
    if (finishReason === "MAX_TOKENS") return { kind: "truncated_response", diagnostics };
    if (!text.trim()) return { kind: "empty_response", diagnostics };
    return { kind: "ok", text, finishReason, diagnostics, usage: payload?.usageMetadata?.totalTokenCount || null };
  }
  const result = classifyProviderPayload(payload);
  return { ...result, text: result.kind === "ok" ? payload.choices[0].message.content : "", finishReason: payload?.choices?.[0]?.finish_reason || "stop", usage: payload?.usage?.total_tokens || null };
}
function actualTokens(payload, fallback, candidate) {
  const usage = candidate.kind === "gemini" ? payload?.usageMetadata?.totalTokenCount : payload?.usage?.total_tokens;
  return Number(usage) > 0 ? Number(usage) : fallback;
}
function causeDetails(cause) {
  return { errorName: String(cause?.name || "Error").slice(0, 80), errorCode: String(cause?.code || cause?.cause?.code || "").slice(0, 80) || null, errorKind: cause?.kind || null };
}
async function postCandidate(candidate, { messages, parts, systemInstruction, generationConfig, mode, stream, timeout, fetchImpl }) {
  const endpoint = candidate.kind === "gemini" && stream ? candidate.url.replace(":generateContent", ":streamGenerateContent") + "?alt=sse" : candidate.url;
  const response = await fetchImpl(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(candidate.kind === "gemini" ? { "x-goog-api-key": candidate.key } : { Authorization: "Bearer " + candidate.key }) },
    body: JSON.stringify(requestBody(candidate, messages, parts, systemInstruction, generationConfig, mode, stream)),
    signal: AbortSignal.timeout(timeout)
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw makeError(classifyReasoningError(response.status, payload), candidate, response.status, payload);
  }
  return response;
}

export async function generateWithFallback({ stage, parts = [], systemInstruction, generationConfig = {}, timeout = 45000, deadlineAt, onFallback, fetchImpl = fetch, validateResponse } = {}) {
  if (Number.isFinite(deadlineAt) && deadlineAt <= Date.now()) throw Object.assign(new Error("The shared processing deadline has expired."), { kind: "processing_deadline", httpStatus: 503 });
  const messages = toMessages(parts, systemInstruction);
  const providerCandidates = candidates(stage);
  if (!providerCandidates.length) throw Object.assign(new Error("No reasoning provider is configured."), { kind: "configuration", httpStatus: 503, userMessage: "EllaBrief's AI service is not configured yet. Please try again later." });
  let lastError, fallbackTriggered = false;
  const outputTokens = Math.max(256, Number(generationConfig.maxOutputTokens || DEFAULT_OUTPUT_TOKENS));
  for (let index = 0; index < providerCandidates.length; index++) {
    const candidate = providerCandidates[index];
    if (Number.isFinite(deadlineAt) && deadlineAt - Date.now() <= 0) throw Object.assign(new Error("The shared processing deadline has expired."), { kind: "processing_deadline", httpStatus: 503 });
    const estimate = estimateRequestTokens(messages, outputTokens);
    safeLog(stage, candidate.provider, candidate.model, "attempt", { attempt: index + 1, estimatedTokens: estimate, outputTokenLimit: outputTokens });
    let mode = "schema";
    const attempts = generationConfig.responseMimeType === "application/json" && candidate.provider !== "meta" ? 2 : 1;
    for (let attempt = 0; attempt < attempts; attempt++) {
      const remaining = Number.isFinite(deadlineAt) ? deadlineAt - Date.now() : timeout;
      if (remaining <= 0) throw Object.assign(new Error("The shared processing deadline has expired."), { kind: "processing_deadline", httpStatus: 503 });
      try {
        const response = await postCandidate(candidate, { messages, parts, systemInstruction, generationConfig, mode, timeout: Math.max(1, Math.min(timeout, remaining)), fetchImpl });
        const payload = await response.json().catch(() => ({}));
        const extracted = extractResult(candidate, payload);
        if (extracted.kind !== "ok") {
          lastError = Object.assign(new Error(extracted.kind), { kind: extracted.kind, retry: true, provider: candidate.provider, model: candidate.model, httpStatus: 503, responseDiagnostics: extracted.diagnostics });
          safeLog(stage, candidate.provider, candidate.model, extracted.kind, { ...extracted.diagnostics, rateLimits: rateLimitHeaders(response.headers) });
          break;
        }
        let validated;
        if (validateResponse) {
          try { validated = await validateResponse({ provider: candidate.provider, model: candidate.model, text: extracted.text, payload, finishReason: extracted.finishReason }); }
          catch (cause) {
            lastError = Object.assign(new Error("The provider response failed application validation."), { kind: "invalid_response", retry: true, provider: candidate.provider, model: candidate.model, httpStatus: 502 });
            safeLog(stage, candidate.provider, candidate.model, "invalid_response", { ...causeDetails(cause), ...extracted.diagnostics, validationErrorName: String(cause?.name || "Error").slice(0, 80), validationFailureType: cause?.validationCode || (cause?.name === "SyntaxError" ? "invalid_json" : "application_validation"), validationPath: typeof cause?.validationPath === "string" ? cause.validationPath.slice(0, 120) : null });
            if (attempt === 0 && mode === "schema" && candidate.provider !== "gemini") { mode = "object"; continue; }
            break;
          }
        }
        const usage = actualTokens(payload, estimate, candidate);
        safeLog(stage, candidate.provider, candidate.model, "success", { status: response.status, estimatedTokens: estimate, totalTokens: usage, responseLength: extracted.text.length, finishReason: extracted.finishReason, rateLimits: rateLimitHeaders(response.headers) });
        return { provider: candidate.provider, model: candidate.model, text: extracted.text, payload, finishReason: extracted.finishReason, ...(validateResponse ? { validated } : {}), fallbackTriggered };
      } catch (cause) {
        if (cause?.provider) lastError = cause;
        else {
          const classified = classifyReasoningError(0, {}, cause);
          lastError = makeError({ ...classified, retry: cause?.retry ?? classified.retry }, candidate, 0, {});
        }
        safeLog(stage, candidate.provider, candidate.model, lastError.kind || "provider_error", { ...causeDetails(cause), providerStatus: lastError.providerStatus || null, providerCode: lastError.providerCode || null });
        if (["json_validation", "unsupported_format"].includes(lastError.kind) && attempt === 0 && candidate.provider !== "meta") { mode = "object"; continue; }
        // A provider-specific auth/configuration failure must not block the remaining providers.
        break;
      }
    }
    fallbackTriggered = true;
    const next = providerCandidates[index + 1];
    if (next) onFallback?.(next.model);
  }
  throw lastError || Object.assign(new Error("The AI service is unavailable."), { kind: "provider_unavailable", httpStatus: 503 });
}

export async function streamWithFallback({ stage, parts = [], systemInstruction, generationConfig = {}, timeout = 60000, deadlineAt, onToken, onFallback, fetchImpl = fetch } = {}) {
  const messages = toMessages(parts, systemInstruction);
  const providerCandidates = candidates(stage);
  if (!providerCandidates.length) throw Object.assign(new Error("No reasoning provider is configured."), { kind: "configuration", httpStatus: 503 });
  let lastError;
  for (let index = 0; index < providerCandidates.length; index++) {
    const candidate = providerCandidates[index];
    const remaining = Number.isFinite(deadlineAt) ? deadlineAt - Date.now() : timeout;
    if (remaining <= 0) throw Object.assign(new Error("The shared processing deadline has expired."), { kind: "processing_deadline", httpStatus: 503 });
    let emitted = "";
    safeLog(stage, candidate.provider, candidate.model, "stream_attempt", { attempt: index + 1 });
    try {
      const response = await postCandidate(candidate, { messages, parts, systemInstruction, generationConfig, mode: "object", stream: true, timeout: Math.max(1, Math.min(timeout, remaining)), fetchImpl });
      if (!response.body) throw Object.assign(new Error("The provider returned no stream."), { kind: "empty_response", retry: true });
      const reader = response.body.getReader(), decoder = new TextDecoder();
      let buffer = "";
      const consume = frame => {
        for (const line of frame.split(/\r?\n/)) {
          if (!line.startsWith("data:")) continue;
          const raw = line.slice(5).trim();
          if (!raw || raw === "[DONE]") continue;
          let payload; try { payload = JSON.parse(raw); } catch { continue; }
          const delta = candidate.kind === "gemini"
            ? (payload.candidates?.[0]?.content?.parts || []).map(part => part.text || "").join("")
            : payload.choices?.[0]?.delta?.content;
          if (typeof delta === "string" && delta) { emitted += delta; onToken?.(delta); }
        }
      };
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
          let boundary;
          while ((boundary = buffer.indexOf("\n\n")) >= 0) { consume(buffer.slice(0, boundary)); buffer = buffer.slice(boundary + 2); }
        }
        buffer += decoder.decode().replace(/\r\n/g, "\n").replace(/\r/g, "\n");
        if (buffer.trim()) consume(buffer);
      } finally { reader.releaseLock(); }
      if (emitted.trim()) {
        safeLog(stage, candidate.provider, candidate.model, "stream_success", { status: response.status, responseLength: emitted.length, rateLimits: rateLimitHeaders(response.headers) });
        return { provider: candidate.provider, model: candidate.model, text: emitted };
      }
      lastError = Object.assign(new Error("The provider returned an empty stream."), { kind: "empty_response", retry: true });
    } catch (cause) {
      if (emitted) throw Object.assign(new Error("The response stream was interrupted."), { kind: "stream_interrupted", httpStatus: 502, userMessage: "The response was interrupted. Please ask again; no partial answer was saved." });
      const classified = classifyReasoningError(0, {}, cause);
      lastError = cause?.provider ? cause : Object.assign(new Error("The AI service could not complete the stream."), { ...classified, retry: true });
      safeLog(stage, candidate.provider, candidate.model, lastError.kind || "stream_error", { ...causeDetails(cause), providerStatus: lastError.providerStatus || null, providerCode: lastError.providerCode || null });
    }
    if (emitted) throw Object.assign(new Error("The response stream was interrupted."), { kind: "stream_interrupted", httpStatus: 502 });
    if (index < providerCandidates.length - 1) onFallback?.(providerCandidates[index + 1].model);
  }
  throw lastError || Object.assign(new Error("The AI service is unavailable."), { kind: "provider_unavailable", httpStatus: 503 });
}
