import { afterEach, describe, expect, it } from "vitest";
import { getReasoningProviderOrder } from "./reasoning.js";

const names = ["AI_PROVIDER_ORDER_DOCUMENT_ANALYSIS", "AI_PROVIDER_ORDER_FOLLOW_UP", "AI_PROVIDER_ORDER_DAILY_TEA"];
const previous = Object.fromEntries(names.map(name => [name, process.env[name]]));
afterEach(() => { for (const name of names) { if (previous[name] === undefined) delete process.env[name]; else process.env[name] = previous[name]; } });

describe("reasoning provider preferences", () => {
  it("keeps confidential document requests off the free gateway", () => {
    delete process.env.AI_PROVIDER_ORDER_DOCUMENT_ANALYSIS;
    expect(getReasoningProviderOrder("document_analysis")).toEqual(["gemini", "groq", "openrouter", "meta"]);
    process.env.AI_PROVIDER_ORDER_DOCUMENT_ANALYSIS = "free,groq,gemini";
    expect(getReasoningProviderOrder("document_analysis")).toEqual(["groq", "gemini", "openrouter", "meta"]);
  });

  it("prefers Groq for follow-up and supports a per-feature override", () => {
    delete process.env.AI_PROVIDER_ORDER_FOLLOW_UP;
    expect(getReasoningProviderOrder("follow_up")).toEqual(["groq", "gemini", "openrouter", "meta"]);
    process.env.AI_PROVIDER_ORDER_FOLLOW_UP = "free,gemini,free,invalid";
    expect(getReasoningProviderOrder("follow_up")).toEqual(["gemini", "groq", "openrouter", "meta"]);
  });

  it("allows the free Gemini route for public news explanations", () => {
    delete process.env.AI_PROVIDER_ORDER_DAILY_TEA;
    expect(getReasoningProviderOrder("daily_tea")).toEqual(["gemini", "groq", "free", "openrouter", "meta"]);
  });
});
