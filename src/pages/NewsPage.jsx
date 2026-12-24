import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, ExternalLink, Newspaper } from "lucide-react";
import { apiUrl } from "../lib/api.js";

const categories = [{ id:"latest", label:"Latest" }, { id:"law", label:"Law & justice" }, { id:"business", label:"Business" }, { id:"government", label:"Government" }, { id:"technology", label:"Technology & society" }, { id:"world", label:"World" }];
const dateLabel = value => { if (!value) return "Date unavailable"; const date = new Date(value); return Number.isNaN(date.valueOf()) ? "Date unavailable" : new Intl.DateTimeFormat("en-NG", { dateStyle:"medium" }).format(date); };
const safeUrl = value => { try { const url = new URL(value); return ["https:","http:"].includes(url.protocol) ? url.href : null; } catch { return null; } };

function ExternalConfirmation({ story, onClose }) {
  const visit = useRef(null);
  const dialog = useRef(null);
  useEffect(() => {
    visit.current?.focus();
    const handleKey = event => {
      if (event.key === "Escape") { onClose(); return; }
      if (event.key !== "Tab" || !dialog.current) return;
      const items = [...dialog.current.querySelectorAll("button:not(:disabled),a[href]")];
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);
  const destination = safeUrl(story?.url);
  if (!destination) return null;
  return <div className="external-scrim" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}><section ref={dialog} className="external-dialog" role="dialog" aria-modal="true" aria-labelledby="external-title" aria-describedby="external-description"><div className="eyebrow">EXTERNAL LINK</div><h2 id="external-title">You’re about to leave EllaBrief</h2><p id="external-description">You’re opening an external website that isn’t affiliated with EllaBrief. Its content and policies are outside our control.</p><div className="external-destination"><small>Destination</small><span>{new URL(destination).hostname}</span></div><div className="external-actions"><button type="button" onClick={onClose}>Cancel</button><a ref={visit} href={destination} target="_blank" rel="noopener noreferrer">Visit <ExternalLink size={15}/></a></div></section></div>;
}

export default function NewsPage() {
  const [category, setCategory] = useState("latest");
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [selected, setSelected] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [explanationLoading, setExplanationLoading] = useState(false);
  const [external, setExternal] = useState(null);
  const [cachedAt, setCachedAt] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true); setError(""); setStories([]); setSelected(null); setExplanation(null);
    fetch(apiUrl(`/api/news/feed?category=${encodeURIComponent(category)}`)).then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "The news feed is unavailable."); return data; }).then(data => { if (active) { const items=Array.isArray(data.stories)?data.stories:[]; setStories(items); try { localStorage.setItem("ellabrief-daily-tea-cache-"+category,JSON.stringify({savedAt:new Date().toISOString(),stories:items})); } catch { /* Local cache is optional. */ } } }).catch(cause => { if (active) { try { const saved=JSON.parse(localStorage.getItem("ellabrief-daily-tea-cache-"+category)||"null"); if(Array.isArray(saved?.stories)&&saved.stories.length){setStories(saved.stories);setCachedAt(saved.savedAt||"");}else setError(cause.message||"The news feed is unavailable."); } catch { setError(cause.message||"The news feed is unavailable."); } } }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [category, refreshKey]);

  async function openStory(story) {
    setSelected(story); setExplanation(null); setExplanationLoading(true);
    try { const response = await fetch(apiUrl("/api/news/explain"), { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ story:{ headline:story.headline, snippet:story.snippet, publisher:story.publisher } }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Explanation unavailable."); setExplanation(data.explanation); }
    catch (cause) { setExplanation({ error:cause.message || "EllaBrief could not prepare an explanation right now." }); }
    finally { setExplanationLoading(false); }
  }

  return <section className="news-page section-wrap">
    {cachedAt && !navigator.onLine && <div className="offline-only-note" role="status">You’re offline. Showing the last Daily Tea stories saved on this device ({new Date(cachedAt).toLocaleString()}).</div>}
    {selected ? <>
      <button className="news-back" type="button" onClick={() => { setSelected(null); setExplanation(null); }}><ArrowLeft size={15}/> Back to EllaBrief News</button>
      <article className="news-article">
        {selected.imageUrl && safeUrl(selected.imageUrl) ? <img className="news-hero-image" src={safeUrl(selected.imageUrl)} alt="" loading="lazy"/> : <div className="news-image-fallback"><Newspaper size={30}/><span>ELLA BRIEF · NEWS</span></div>}
        <div className="news-article-meta"><span>{categories.find(item => item.id === category)?.label}</span><span>{selected.publisher}</span><time>{dateLabel(selected.publishedAt)}</time></div>
        <h1>{selected.headline}</h1>
        <p className="news-article-source">Publisher: {selected.publisher}. EllaBrief’s explanation below is generated from the feed excerpt and may not include details in the full report.</p>
        <div className="news-explanation-label"><span className="eyebrow">ELLA’S EXPLANATION</span><small>AI-generated · Based on the publisher’s headline and excerpt</small></div>
        {explanationLoading && <p className="news-loading" role="status">Preparing a source-grounded explanation…</p>}
        {explanation?.error && <p className="news-error" role="alert">{explanation.error}</p>}
        {explanation && !explanation.error && <div className="news-sections">{[["What happened",explanation.whatHappened],["Background and context",explanation.context],["Why it matters",explanation.whyItMatters],["Legal implications",explanation.legalImplications],["What this may mean for the public",explanation.publicImpact]].map(([title, content]) => <section key={title}><h2>{title}</h2><p>{content}</p></section>)}</div>}
        <section className="news-original"><div><span className="eyebrow">ORIGINAL PUBLICATION</span><p>{selected.publisher} · {dateLabel(selected.publishedAt)}</p></div><button type="button" disabled={!safeUrl(selected.url)} onClick={() => setExternal(selected)}>Read the original <ArrowUpRight size={15}/></button></section>
      </article>
    </> : <>
      <header className="news-heading"><div className="eyebrow"><span className="eyebrow-dot"/> DAILY TEA · ELLABRIEF</div><h1>Good morninggg!<br/><em>Lemme gist you.</em></h1><p>Here’s what happened, what it means and why it may matter. Nigerian stories first, with a little international context. Every story links back to its publisher; Ella’s explanations are labelled separately.</p></header>
      <nav className="news-categories" aria-label="News categories">{categories.map(item => <button key={item.id} type="button" aria-pressed={category===item.id} onClick={() => setCategory(item.id)}>{item.label}</button>)}</nav>
      {loading && <p className="news-loading" role="status">Finding recent stories…</p>}
      {error && <div className="news-empty" role="alert"><h2>News is temporarily unavailable</h2><p>{error}</p><button type="button" onClick={() => setRefreshKey(value => value + 1)}>Try again</button></div>}
      {!loading && !error && !stories.length && <div className="news-empty"><h2>No stories came through</h2><p>Try another category in a moment.</p></div>}
      <div className="news-grid">{stories.map(story => <article className="news-card" key={story.id}>
        {story.imageUrl && safeUrl(story.imageUrl) ? <img className="news-card-image" src={safeUrl(story.imageUrl)} alt="" loading="lazy"/> : <div className="news-card-fallback"><Newspaper size={22}/><span>NEWS · NIGERIA</span></div>}
        <div className="news-card-content"><div className="news-card-meta"><span>{categories.find(item => item.id === category)?.label}</span><time>{dateLabel(story.publishedAt)}</time></div><h2>{story.headline}</h2><p>{story.snippet || "Open EllaBrief’s explanation for a short, source-grounded overview of this report."}</p><div className="news-card-bottom"><span>{story.publisher}</span><button type="button" onClick={() => openStory(story)}>Read Ella’s explanation <ArrowUpRight size={14}/></button></div></div>
      </article>)}</div>
    </>}
    {external && <ExternalConfirmation story={external} onClose={() => setExternal(null)}/>}
  </section>;
}
