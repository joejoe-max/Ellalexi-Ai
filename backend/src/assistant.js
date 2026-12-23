import { streamWithFallback } from "./_lib/reasoning.js";
import { startSSE, sendEvent, endSSE, sendSafeError } from "./_lib/sse.js";

const MAX_QUESTION = 2400;
const MODES = {
  ask: {
    stage: "assistant_ask_ella",
    status: "Preparing a clear answer…",
    system: `You are Ella, EllaBrief's thoughtful Nigerian legal information assistant. Help people understand Nigerian law and practical legal questions in plain English. Do not claim to be a lawyer or give a formal legal opinion. Do not invent statutes, section numbers, cases, court rules, deadlines, phone numbers, or facts. If the question depends on a current rule, a specific state, or facts the user has not supplied, say what is uncertain and ask a focused follow-up or suggest how to verify it. Explain practical next steps and when a qualified Nigerian legal practitioner is needed. Never tell the user to sign or not sign a document. Keep the answer readable and end with one concise reminder that this is general information.`
  },
  court: {
    stage: "assistant_court_procedures",
    status: "Organising the procedural overview…",
    system: `You are Ella, explaining Nigerian court procedures in general terms. Give an orderly roadmap: identify the matter type and likely forum, pre-action preparation, filing and service, response, case management or hearing, decision, and possible review or appeal where relevant. Do not invent exact filing forms, fees, court rules, deadlines, or guaranteed outcomes. Court procedure can vary by jurisdiction, court, and case type; clearly mark what must be checked with the court registry or a Nigerian legal practitioner. If the user's state or matter type is missing, explain the general path and ask for that detail. For urgent criminal, safety, or deadline situations, prioritise immediate qualified help. Keep the answer practical and plain-English.`
  },
  emergency: {
    stage: "assistant_emergency_mode",
    status: "Checking the safest immediate next steps…",
    system: `You are EllaBrief Emergency Mode, a calm Nigerian legal information assistant. First assess whether someone is in immediate physical danger. If so, tell them to move to a safer place if possible and contact local emergency responders, a nearby hospital, police station, or a trusted person now. Do not invent emergency phone numbers or claim EllaBrief can dispatch help. For urgent legal deadlines, arrest, violence, eviction, or loss of essential services, give short immediate steps, suggest preserving evidence only when safe, and advise contacting a qualified Nigerian lawyer or appropriate local authority promptly. Do not ask for names, exact addresses, account details, or unnecessary sensitive information. Do not promise safety or outcomes. Use short, clear steps and ask only the one detail needed to guide the next response.`
  }
};

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed." }); }
  const mode = String(req.body?.mode || "ask");
  const question = String(req.body?.question || "").trim();
  const config = MODES[mode];
  if (!config) return res.status(400).json({ error: "Choose Ask Ella, Court Procedures, or Emergency Mode." });
  if (!question || question.length > MAX_QUESTION) return res.status(400).json({ error: `Enter a question of up to ${MAX_QUESTION} characters.` });

  startSSE(res);
  sendEvent(res, "status", { message: config.status });
  try {
    const { text } = await streamWithFallback({ stage: config.stage, systemInstruction: config.system, parts: [{ text: question }], generationConfig: { temperature: 0.2, maxOutputTokens: 1300 }, timeout: 65000, onToken: chunk => sendEvent(res, "delta", { text: chunk }), onFallback: () => sendEvent(res, "fallback", { message: "Trying another AI service…" }) });
    const answer = String(text || "").trim();
    if (!answer) throw Object.assign(new Error("The assistant returned an empty response."), { kind: "empty_response", userMessage: "Ella could not prepare an answer. Please try again." });
    sendEvent(res, "complete", { answer });
    endSSE(res);
  } catch (error) { sendSafeError(res, error); }
}
