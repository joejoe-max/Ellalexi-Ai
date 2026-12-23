import { describe, expect, it, vi } from "vitest";
import { loadNews } from "./news.js";

describe("news feed", () => {
  it("keeps publisher details and the original story link from RSS", async () => {
    const xml = `<rss><channel><item><title>Policy update for consumers</title><link>https://news.google.com/story/123</link><description><![CDATA[An update was announced.]]></description><source url="https://publisher.example">Example Publisher</source><pubDate>Mon, 21 Dec 2026 10:00:00 GMT</pubDate></item></channel></rss>`;
    const fetchImpl = vi.fn(async () => ({ ok:true, text:async()=>xml }));
    const stories = await loadNews("business", fetchImpl);
    expect(fetchImpl).toHaveBeenCalledOnce();
    expect(stories).toHaveLength(1);
    expect(stories[0]).toMatchObject({ headline:"Policy update for consumers", publisher:"Example Publisher", sourceUrl:"https://publisher.example", url:"https://news.google.com/story/123", snippet:"An update was announced." });
    expect(stories[0].publishedAt).toBe("2026-12-21T10:00:00.000Z");
  });
});
