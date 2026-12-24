import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, CloudOff, Flame, Newspaper, FileText, Wifi } from "lucide-react";
import { useEffect, useState } from "react";
const available=[["Emergency quick guide","Essential first steps stay available without a connection.",Flame],["Saved document sessions","Previously saved work on this device can be reopened.",FileText],["Previously viewed updates","Daily Tea and Weekly Legal Report can show their last cached stories.",Newspaper]];
const onlineOnly=[["Fresh legal research","Live source discovery needs an internet connection."],["Ask Ella and document analysis","AI responses need a live connection to the backend and AI providers."],["New news stories","The latest feed and article explanations need internet access."]];
export default function OfflinePage(){
 const [online,setOnline]=useState(navigator.onLine);
 useEffect(()=>{const a=()=>setOnline(true),b=()=>setOnline(false);window.addEventListener("online",a);window.addEventListener("offline",b);return()=>{window.removeEventListener("online",a);window.removeEventListener("offline",b)}},[]);
 return <section className="feature-page offline-page"><Link className="page-back-link" to="/app"><ArrowLeft size={15}/> Back to EllaBrief</Link>
  <div className="feature-page-heading"><span className="app-overline"><CloudOff size={14}/> OFFLINE ACCESS</span><h1>EllaBrief, even<br/><em>when you’re offline.</em></h1><p>Some parts of EllaBrief are available on this device without a connection. Others need live services to give you current, reliable information.</p></div>
  <div className={`offline-state-card ${online?"is-online":"is-offline"}`}>{online?<Wifi size={21}/>:<CloudOff size={21}/>}<div><b>{online?"You’re connected":"You’re currently offline"}</b><span>{online?"Your live features are ready when needed.":"You can still open the offline-ready parts listed below."}</span></div></div>
  <div className="offline-feature-columns"><section><h2>Available on this device</h2>{available.map(([title,copy, _Icon])=><article key={title}><_Icon size={18}/><div><b>{title}</b><p>{copy}</p></div><CheckCircle2 size={16}/></article>)}</section><section><h2>Needs internet access</h2>{onlineOnly.map(([title,copy])=><article key={title}><div><b>{title}</b><p>{copy}</p></div></article>)}</section></div>
  <Link to="/emergency" className="offline-emergency-link"><Flame size={17}/> Open Emergency Mode <span>→</span></Link>
 </section>;
}
