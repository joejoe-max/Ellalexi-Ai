import { Link, NavLink, Outlet } from "react-router-dom";
import { ArrowUpRight, Flame, Home, Search, Settings } from "lucide-react";
import { useEffect, useState } from "react";
function NetworkStatus(){const [online,setOnline]=useState(navigator.onLine);useEffect(()=>{const a=()=>setOnline(true),b=()=>setOnline(false);window.addEventListener("online",a);window.addEventListener("offline",b);return()=>{window.removeEventListener("online",a);window.removeEventListener("offline",b)}},[]);return !online?<span className="network-status offline">Offline</span>:null}
function InstallAction(){
 const [prompt,setPrompt]=useState(null);
 useEffect(()=>{const capture=e=>{e.preventDefault();setPrompt(e)};const done=()=>setPrompt(null);window.addEventListener("beforeinstallprompt",capture);window.addEventListener("appinstalled",done);return()=>{window.removeEventListener("beforeinstallprompt",capture);window.removeEventListener("appinstalled",done)}},[]);
 if(!prompt)return null;
 return <button className="install-app-button" type="button" onClick={async()=>{await prompt.prompt();await prompt.userChoice;setPrompt(null)}}>Install app</button>;
}
const links=[["/app","Home"],["/upload","Documents"],["/legal-research","Research"],["/court-procedures","Procedures"],["/rights","Rights"],["/news","Daily Tea"]];
export default function AppShell(){return <div className="app-shell">
 <header className="app-header"><Link className="brand" to="/app" aria-label="EllaBrief home"><span className="brand-mark">e.</span><span className="brand-name">ella<span>brief</span><sup>AI</sup></span></Link>
 <nav className="desktop-app-nav">{links.map(([to,label])=><NavLink key={to} to={to}>{label}</NavLink>)}</nav>
 <div className="app-header-actions"><NetworkStatus/><InstallAction/><Link to="/settings" className="header-settings" aria-label="Settings"><Settings size={18}/></Link><Link to="/emergency" className="app-emergency-button"><Flame size={15}/> Emergency</Link></div></header>
 <main className="app-main"><Outlet/></main>
 <nav className="mobile-bottom-nav" aria-label="App navigation"><NavLink to="/app"><Home size={18}/><span>Home</span></NavLink><NavLink to="/upload"><span className="bottom-doc-icon">e.</span><span>Documents</span></NavLink><NavLink to="/legal-research"><Search size={18}/><span>Research</span></NavLink><NavLink to="/news"><span className="bottom-news-icon">•••</span><span>Daily Tea</span></NavLink></nav>
 <footer className="app-footer"><div className="footer-brand">ella<span>brief</span><sup>AI</sup></div><p>Clearer words. Better-informed decisions.</p><p className="footer-disclaimer">EllaBrief provides general legal information, not legal advice or legal representation. It is not a law firm. Verify important matters with a qualified Nigerian legal practitioner.</p><span>Built for Nigerian legal information · Nigeria</span><Link to="/about">Meet Ella <ArrowUpRight size={13}/></Link></footer>
 </div>}
