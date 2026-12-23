import { generateWithFallback } from "./_lib/reasoning.js";

const FEEDS = {
  latest: "Nigeria (law OR politics OR economy OR business OR technology OR education OR society)",
  law: "Nigeria law justice court",
  business: "Nigeria business economy",
  government: "Nigeria government policy politics",
  technology: "Nigeria technology society",
  world: "international news Nigeria impact"
};
const escapeXml = value => String(value || "").replace(/&amp;/g, "&").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").trim();
const tag = (item, name) => escapeXml(item.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, "i"))?.[1]?.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));

export async function loadNews(category = "latest", fetchImpl = fetch) {
  const query = FEEDS[category] || FEEDS.latest;
  const url = "https://news.google.com/rss/search?q=" + encodeURIComponent(query) + "&hl=en-NG&gl=NG&ceid=NG:en";
  const response = await fetchImpl(url, { headers: { Accept: "application/rss+xml, application/xml" }, signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw Object.assign(new Error("News source unavailable."), { httpStatus: 503 });
  const xml = await response.text();
  const stories = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, 18).map(([_, item]) => {
    const publisher = tag(item, "source") || "News publisher";
    const sourceUrl = item.match(/<source\s+url=["']([^"']+)["']/i)?.[1] || null;
    const image = item.match(/<(?:media:content|media:thumbnail|enclosure)\b[^>]*(?:url=["'])([^"']+)["'][^>]*>/i)?.[1] || null;
    const link = tag(item, "link");
    const description = tag(item, "description");
    const publishedAt = tag(item, "pubDate");
    let date = null;
    try { date = publishedAt ? new Date(publishedAt).toISOString() : null; } catch { date = null; }
    if (!tag(item, "title") || !link) return null;
    return { id: link, headline: tag(item, "title"), publisher, sourceUrl, url: link, publishedAt: date, snippet: description?.slice(0, 700) || "", imageUrl: image };
  }).filter(Boolean);
  return stories;
}

export async function explainStory(story, fetchImpl = fetch) {
  if (!story || typeof story.headline !== "string" || story.headline.length > 400 || typeof story.snippet !== "string" || story.snippet.length > 1200) {
    throw Object.assign(new Error("A valid news headline and source snippet are required."), { httpStatus: 400 });
  }
  const systemInstruction = `You are EllaBrief's careful Nigerian news explainer. Explain only what the supplied publisher headline and snippet support. Never add facts, dates, motives or context from memory. Clearly say when details are not present in the supplied source excerpt. Distinguish a news report about a court matter from an official judgment or legal authority. Explain legal implications only when a meaningful connection is supported; otherwise say no clear legal implication is established by this excerpt. Return concise JSON with strings: whatHappened, context, whyItMatters, legalImplications, publicImpact. Keep each section to 1-3 sentences. This is an original explanation, not the publisher's article.`;
  const generationConfig = {
    temperature: 0.2,
    maxOutputTokens: 900,
    responseMimeType: "application/json",
    responseSchema: { type: "OBJECT", properties: Object.fromEntries(["whatHappened", "context", "whyItMatters", "legalImplications", "publicImpact"].map(key => [key, { type: "STRING" }])), required: ["whatHappened", "context", "whyItMatters", "legalImplications", "publicImpact"] }
  };
  const result = await generateWithFallback({ stage: "daily_tea", parts: [{ text: `Publisher: ${String(story.publisher || "").slice(0, 140)}\nHeadline: ${story.headline}\nSource excerpt: ${story.snippet}\n\nExplain this reported story.` }], systemInstruction, generationConfig, timeout: 25000, fetchImpl });
  try { return JSON.parse(result.text); }
  catch { throw Object.assign(new Error("The news explanation could not be validated."), { httpStatus: 502 }); }
}
