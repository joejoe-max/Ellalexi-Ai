import { Link } from "react-router-dom";
import { ArrowLeft, Search, Scale, BookOpen } from "lucide-react";
import { useState } from "react";
import { apiUrl } from "../lib/api";
export default function LegalResearchPage() {
 const [question,setQuestion]=useState(""); const [answer,setAnswer]=useState(""); const [loading,setLoading]=useState(false); const [error,setError]=useState(""); const [sources,setSources]=useState([]); const [warnings,setWarnings]=useState([]);
 async function submit(event) {
  event.preventDefault(); const prompt=question.trim(); if(!prompt||loading)return;
  setLoading(true);setError("");setAnswer("");setSources([]);setWarnings([]);
  try {
   const response=await fetch(apiUrl("/api/legal/research"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:prompt})});
   const data=await response.json(); if(!response.ok)throw new Error(data.error||data.message||"Research is temporarily unavailable.");
   setAnswer(data.answer||"No research response was returned. Please try again.");setSources(Array.isArray(data.sources)?data.sources:[]);setWarnings(Array.isArray(data.warnings)?data.warnings:[]);
  } catch(e) {setError(e.message||"Research is temporarily unavailable.");} finally {setLoading(false);}
 }
 return <section className="feature-page legal-research-page">
  <Link className="page-back-link" to="/app"><ArrowLeft size={15}/> Back to EllaBrief</Link>
  <div className="feature-page-heading"><span className="app-overline"><Scale size={14}/> LEGAL RESEARCH</span><h1>Find the law<br/><em>behind the question.</em></h1><p>Explore Nigerian legal principles, statutes and authorities with a clear explanation of how they may relate to your question.</p></div>
  <form className="research-form" onSubmit={submit}><label htmlFor="research-question">What are you researching?</label><textarea id="research-question" rows="4" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="e.g. What does Nigerian law say about a landlord ending a tenancy?"/><div className="research-form-bottom"><span><BookOpen size={14}/> Ask for authorities and source links where available.</span><button disabled={!question.trim()||loading}>{loading?"Researching…":<>Research this question <Search size={16}/></>}</button></div></form>
  {error&&<p className="research-error" role="alert">{error}</p>}
  {answer&&<article className="research-result"><span className="app-overline">ELLA’S RESEARCH NOTES</span><div className="markdown-message">{answer}</div>{sources.length>0&&<div className="research-sources"><h3>Sources reviewed</h3>{sources.map(source=><a key={source.id} href={source.url} target="_blank" rel="noreferrer"><b>[{source.id}] {source.title}</b><span>{source.publisher} · {source.authority}</span></a>)}</div>}{warnings.map(w=><p className="research-caveat" key={w}>{w}</p>)}<p className="research-caveat">Check original legislation or judgments before relying on them. This is general legal information, not a legal opinion.</p></article>}
  <div className="research-note"><p>Research responses should identify their sources. If a source or authority cannot be verified, EllaBrief should say so rather than invent a citation.</p></div>
 </section>;
}
