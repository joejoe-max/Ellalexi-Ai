import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight, FileSearch, Newspaper, Scale, ShieldCheck } from "lucide-react";
export default function LandingPage() {
 return <main className="landing-page">
  <header className="landing-header"><Link className="brand" to="/" aria-label="EllaBrief"><span className="brand-mark">e.</span><span className="brand-name">ella<span>brief</span><sup>AI</sup></span></Link><a href="#about-ella">About Ella <ArrowUpRight size={15}/></a></header>
  <section className="landing-hero"><div className="landing-hero-copy">
   <span className="landing-eyebrow"><i/> LEGAL CLARITY, BUILT FOR EVERYDAY LIFE IN NIGERIA</span>
   <h1>Understand the things<br/>that <em>matter.</em></h1>
   <p>From the documents you sign to the rights you should know and the processes you may face, EllaBrief helps make legal information easier to understand.</p>
   <Link className="landing-enter" to="/app">Enter Ella <ArrowRight size={18}/></Link>
   <span className="landing-note">No legal background needed. No account required.</span>
  </div><div className="landing-art" aria-hidden="true"><div className="landing-art-ring ring-a"/><div className="landing-art-ring ring-b"/><div className="landing-paper"><span>ELLA / 001</span><b>Clarity<br/><i>before</i><br/>decisions.</b><small>KNOW WHAT THE WORDS MEAN.</small></div><div className="landing-orbit-tag">NIGERIA · EVERYDAY LAW</div></div></section>
  <section className="landing-promise"><span>MORE THAN A DOCUMENT EXPLAINER</span><p>One place to understand your documents, explore legal processes, learn your rights and keep up with the stories shaping everyday life.</p></section>
  <section className="landing-features"><div><FileSearch/><b>Understand</b><span>Documents and agreements</span></div><div><Scale/><b>Navigate</b><span>Legal procedures and research</span></div><div><ShieldCheck/><b>Know your rights</b><span>Practical Nigerian legal information</span></div><div><Newspaper/><b>Stay informed</b><span>Daily Tea and legal developments</span></div></section>
  <section className="landing-about" id="about-ella"><div><span className="landing-eyebrow">MEET ELLA</span><h2>Legal information,<br/><em>made easier to live with.</em></h2></div><p>EllaBrief is an AI-powered legal information companion. It helps you ask better questions and understand the next step, while being clear about when a qualified Nigerian legal practitioner is needed.</p></section>
  <footer className="landing-footer"><div className="footer-brand">ella<span>brief</span><sup>AI</sup></div><span>Clearer words. Better-informed decisions.</span><Link to="/app">Enter Ella <ArrowUpRight size={14}/></Link><small>General legal information only. Not legal advice or legal representation.</small></footer>
 </main>;
}
