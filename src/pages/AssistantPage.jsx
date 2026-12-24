import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, HeartPulse, MessageCircle, Scale, Send, ShieldAlert, LoaderCircle } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { apiUrl } from "../lib/api.js";
import { consumeSSE } from "../lib/sse.js";
import MarkdownMessage from "../components/MarkdownMessage.jsx";

const modes = {
  ask: { title:"Ask Ella", eyebrow:"YOUR LEGAL QUESTIONS, IN PLAIN ENGLISH", heading:<>A clear answer<br/>starts with <em>a question.</em></>, description:"Ask about Nigerian law, everyday rights, or what a legal process might involve. Ella explains general information and flags when details need local or professional confirmation.", icon:MessageCircle, examples:["What should I check before renting a flat?","How does a written notice usually work?","What can I do if an employer withholds my salary?"], placeholder:"What would you like to understand?", send:"Ask Ella", mode:"ask" },
  court: { title:"Court Procedures", eyebrow:"A PRACTICAL PROCEDURAL GUIDE", heading:<>Know the steps.<br/><em>Prepare with clarity.</em></>, description:"Get a plain-language overview of common Nigerian court processes, from preparing a matter through filing, service, hearings, and possible next steps.", icon:Scale, examples:["What usually happens after a civil claim is filed?","What should I prepare before speaking to a lawyer about a tenancy dispute?","How does service of court documents generally work?"], placeholder:"Describe the process or matter you want to understand…", send:"Explain the process", mode:"court" },
  emergency: { title:"Emergency Mode", eyebrow:"URGENT SITUATIONS NEED CLEAR NEXT STEPS", heading:<>Take the next<br/><em>safe step.</em></>, description:"For urgent legal or personal safety situations in Nigeria, Ella can help organise immediate options. EllaBrief cannot contact emergency responders or replace urgent professional help.", icon:HeartPulse, examples:["I’ve been told to leave my home today. What should I do first?","A family member has been arrested. What information should we gather?","I feel unsafe because someone is threatening me."], placeholder:"Tell Ella what is happening. Avoid names or exact addresses…", send:"Get immediate guidance", mode:"emergency" }
};

export default function AssistantPage({ mode="ask" }) {
  const location = useLocation();
  const config = modes[mode] || modes.ask;
  const Icon = config.icon;
  const [question, setQuestion] = useState(location.state?.question || "");
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => { const on=()=>setOnline(true), off=()=>setOnline(false); window.addEventListener("online",on); window.addEventListener("offline",off); return ()=>{window.removeEventListener("online",on);window.removeEventListener("offline",off)}; }, []);
  const [answer, setAnswer] = useState("");
  const [streaming, setStreaming] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const abort = useRef(null);

  async function submit(event, selectedQuestion=question) {
    event?.preventDefault();
    const prompt = selectedQuestion.trim();
    if (!prompt || loading) return;
    abort.current?.abort();
    const controller = new AbortController(); abort.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 70000);
    setQuestion(prompt); setAnswer(""); setStreaming(""); setError(""); setStatus("Connecting to Ella…"); setLoading(true);
    try {
      const response = await fetch(apiUrl("/api/assistant/ask"), { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ mode:config.mode, question:prompt }), signal:controller.signal });
      let complete = false;
      await consumeSSE(response, { signal:controller.signal, onEvent:(name,data) => {
        if (name === "status") setStatus(data.message || "Working on your answer…");
        if (name === "delta") setStreaming(value => value + (data.text || ""));
        if (name === "fallback") { setStreaming(""); setStatus(data.message || "Trying another AI service…"); }
        if (name === "complete") { complete = true; setAnswer(data.answer || ""); setStreaming(""); }
      }});
      if (!complete) throw new Error("Ella did not return a complete answer. Please try again.");
    } catch (cause) {
      setStreaming(""); setAnswer("");
      setError(cause?.name === "AbortError" ? "This request took too long and was stopped. Try a shorter question." : cause.message || "Ella could not complete that request.");
    } finally { window.clearTimeout(timeout); if (abort.current === controller) abort.current = null; setLoading(false); setStatus(""); }
  }

  return <section className={`assistant-page section-wrap assistant-${mode}`}>
    <Link className="assistant-back" to="/app"><ArrowLeft size={15}/> EllaBrief home</Link>
    <header className="assistant-heading"><div className="eyebrow"><Icon size={14}/> {config.eyebrow}</div><h1>{config.heading}</h1><p>{config.description}</p></header>
    {mode === "emergency" && <section className="offline-emergency" aria-labelledby="offline-emergency-title"><div className="eyebrow">QUICK GUIDE · AVAILABLE OFFLINE</div><h2 id="offline-emergency-title">A few safe first steps.</h2><div className="offline-emergency-grid"><article><b>01 · Immediate danger</b><p>Move away from the immediate threat if you can. Go to a safer public place, nearby hospital or trusted person. Do not put yourself at risk to collect evidence.</p></article><article><b>02 · Arrest or police contact</b><p>Stay calm and avoid physical resistance or threats. If safe, ask why you are being detained and where you are being taken. Contact a trusted person and a qualified Nigerian lawyer promptly.</p></article><article><b>03 · Eviction or urgent notice</b><p>Keep the notice and related messages. Do not ignore a stated deadline. Avoid signing an agreement you do not understand; seek prompt local legal help.</p></article><article><b>04 · Keep a safe record</b><p>When safe, write down what happened, dates, names you already know and documents received. Store copies somewhere only you can access.</p></article></div><p className="offline-emergency-foot">This is general information, not emergency dispatch or a substitute for urgent professional help. EllaBrief cannot call emergency services.</p></section>}
    {mode === "emergency" && <aside className="emergency-notice" role="note"><ShieldAlert size={19}/><p><b>Immediate danger?</b> Move somewhere safer if you can and contact local emergency responders, a nearby hospital or police station, or a trusted person now. EllaBrief cannot call for help.</p></aside>}
    {mode === "emergency" && !online && <div className="offline-only-note" role="status">You are offline. The emergency quick guide above is available; live AI responses need an internet connection.</div>}
    {!(mode === "emergency" && !online) && <section className="assistant-workspace" aria-labelledby="assistant-form-title">
      <div className="assistant-workspace-top"><div><div className="eyebrow">{config.title.toUpperCase()}</div><h2 id="assistant-form-title">What do you need help with?</h2></div><span className="assistant-private">No document context is attached</span></div>
      <form className="assistant-form" onSubmit={submit}><label className="sr-only" htmlFor="assistant-question">Your question</label><textarea id="assistant-question" rows="4" maxLength={2400} value={question} onChange={event => setQuestion(event.target.value)} placeholder={config.placeholder} disabled={loading}/><div className="assistant-form-bottom"><small>{question.length}/2,400</small><button type="submit" disabled={!question.trim() || loading}>{loading ? <LoaderCircle className="spin" size={16}/> : <Send size={16}/>} {loading ? "Working…" : config.send}</button></div></form>
      {!answer && !streaming && !loading && !error && <div className="assistant-examples"><span>Try asking</span><div>{config.examples.map(example => <button type="button" key={example} onClick={() => submit(null, example)}>{example}<ArrowRight size={13}/></button>)}</div></div>}
      {loading && <p className="assistant-status" role="status">{status}</p>}
      {error && <div className="assistant-error" role="alert">{error}</div>}
      {(answer || streaming) && <article className="assistant-answer" aria-live="polite"><div className="assistant-answer-title"><span className="assistant-avatar">E</span><div><b>Ella</b><small>{config.title} · General information</small></div></div><MarkdownMessage content={answer || streaming}/></article>}
      {(answer || error) && <button type="button" className="assistant-new-question" onClick={() => { setQuestion(""); setAnswer(""); setStreaming(""); setError(""); }}>Ask another question</button>}
    </section>}
    <p className="assistant-disclaimer">EllaBrief provides general information, not formal legal advice. Confirm important steps with a qualified Nigerian legal practitioner or the relevant local authority.</p>
  </section>;
}
