import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiUrl } from "../lib/api";
import { ArrowRight, ArrowUpRight, BookOpen, CloudOff, FileSearch, Flame, Gavel, Newspaper, Search, ShieldCheck, Sparkles } from "lucide-react";
const tools = [
 {to:"/upload",icon:FileSearch,label:"DOCUMENT EXPLAINER",title:"Understand before you agree.",copy:"Break down agreements, spot obligations and review clauses that deserve a closer look.",tag:"DOCUMENT INTELLIGENCE"},
 {to:"/legal-research",icon:Search,label:"LEGAL RESEARCH",title:"Find the law behind the question.",copy:"Explore Nigerian legal authorities and source-backed explanations in plain language.",tag:"RESEARCH & AUTHORITIES"},
 {to:"/court-procedures",icon:Gavel,label:"COURT PROCEDURES",title:"Know what happens next.",copy:"Understand common court processes, what to prepare and what to expect.",tag:"COURT NAVIGATOR"},
 {to:"/rights",icon:ShieldCheck,label:"KNOW YOUR RIGHTS",title:"Know where you stand.",copy:"Explore everyday rights around police encounters, housing, work and consumer issues.",tag:"YOUR RIGHTS"},
 {to:"/ask-ella",icon:Sparkles,label:"ASK ELLA",title:"Talk through a legal question.",copy:"Ask everyday Nigerian legal questions and get a clear explanation.",tag:"YOUR LEGAL COMPANION"},
 {to:"/emergency",icon:Flame,label:"EMERGENCY MODE",title:"Find a safer next step.",copy:"Open essential guidance for urgent situations, even when offline.",tag:"QUICK HELP"},
 {to:"/offline",icon:CloudOff,label:"OFFLINE MODE",title:"Keep clarity within reach.",copy:"See what remains available on this device when your connection drops.",tag:"ON-DEVICE ACCESS"}
];
function DailyTeaPreview() {
 const [story,setStory]=useState(null);
 useEffect(()=>{let active=true;fetch(apiUrl("/api/news/feed?category=latest")).then(r=>r.ok?r.json():Promise.reject()).then(data=>{const items=Array.isArray(data.stories)?data.stories:[];const featured=items.find(item=>typeof item.imageUrl==="string"&&/^https:\/\//i.test(item.imageUrl))||items[0]||null;if(active)setStory(featured);}).catch(()=>{});return()=>{active=false};},[]);
 const image=typeof story?.imageUrl==="string"&&/^https:\/\//i.test(story.imageUrl)?story.imageUrl:null;
 return <section className="daily-tea-preview"><div className={`tea-preview-image ${image?"has-image":""}`}>{image&&<img src={image} alt="" loading="lazy"/>}<span>DAILY TEA · THE LATEST GIST</span></div><div className="tea-preview-copy"><span className="app-overline">YOUR DAILY READ</span><h2>Good morninggg!<br/><em>Lemme gist you.</em></h2><p>{story?.headline||"Nigerian stories, useful context and the things worth paying attention to — with the original sources close by."}</p>{story?.publisher&&<small className="tea-preview-publisher">{story.publisher}</small>}<Link to="/news" className="app-primary-link">Read Daily Tea <ArrowRight size={16}/></Link></div></section>;
}
export default function HomePage() {
 return <div className="app-home">
  <section className="app-welcome"><div><span className="app-overline">YOUR LEGAL INFORMATION COMPANION</span><h1>Good to have you<br/><em>here.</em></h1><p>What would you like to understand today?</p></div><div className="welcome-mark" aria-hidden="true"><span>e.</span><small>CLARITY<br/>BEFORE<br/>DECISIONS</small></div></section>
  <section className="app-tools-section"><div className="app-section-heading"><div><span className="app-overline">EXPLORE ELLABRIEF</span><h2>Choose where<br/>to <em>begin.</em></h2></div><p>Different tools for different questions. Start with the one that feels right.</p></div>
   <div className="app-tools-grid">{tools.map(({to,icon:_Icon,label,title,copy,tag})=><Link to={to} className="app-tool-card" key={to}><div className="app-tool-top"><span>{label}</span><_Icon size={21}/></div><div className="app-tool-copy"><h3>{title}</h3><p>{copy}</p></div><div className="app-tool-bottom"><span>{tag}</span><span className="app-tool-arrow"><ArrowUpRight size={17}/></span></div></Link>)}</div>
  </section>
  <DailyTeaPreview/>
  <section className="weekly-preview"><div><BookOpen size={19}/><span className="app-overline">A WEEK IN LAW</span></div><h2>Catch up on the bigger picture.</h2><p>Our Weekly Legal Report brings together important legal developments and explains why they matter.</p><Link to="/weekly-report">Explore the weekly report <ArrowUpRight size={15}/></Link></section>
  <section className="app-emergency-strip"><div><Flame size={20}/><div><b>Need urgent guidance?</b><span>Emergency Mode keeps essential first steps available offline.</span></div></div><Link to="/emergency">Open Emergency Mode <ArrowUpRight size={16}/></Link></section>
 </div>;
}
