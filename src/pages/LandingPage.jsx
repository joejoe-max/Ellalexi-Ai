import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight, FileSearch, Newspaper, Scale, ShieldCheck } from "lucide-react";

const features = [
  { icon: FileSearch, title: "Understand", detail: "Documents and agreements" },
  { icon: Scale, title: "Navigate", detail: "Legal procedures and information" },
  { icon: ShieldCheck, title: "Know your rights", detail: "Practical Nigerian legal guidance" },
  { icon: Newspaper, title: "Stay informed", detail: "Daily Tea and legal developments" },
];

export default function LandingPage() {
  return (
    <main className="landing-page">
      <header className="landing-header">
        <Link className="brand" to="/" aria-label="EllaBrief">
          <span className="brand-mark">e.</span>
          <span className="brand-name">ella<span>brief</span><sup>AI</sup></span>
        </Link>
        <a href="#about-ella">About Ella <ArrowUpRight size={15} /></a>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-copy">
          <span className="landing-eyebrow"><i /> LEGAL CLARITY, BUILT FOR EVERYDAY LIFE IN NIGERIA</span>
          <h1>Understand the things<br />that <em>matter.</em></h1>
          <p>From the documents you sign to the rights you should know and the processes you may face, EllaBrief helps make legal information easier to understand.</p>
          <Link className="landing-enter" to="/app">Enter Ella <ArrowRight size={18} /></Link>
          <span className="landing-note">No legal background needed. No account required.</span>
        </div>
      </section>

      <section className="landing-promise">
        <span>LEGAL CLARITY FOR EVERYDAY LIFE</span>
        <p>Explore your rights, understand legal processes, ask questions and keep up with the stories shaping everyday life.</p>
      </section>

      <section className="landing-features" aria-label="What you can do with EllaBrief">
        {features.map(({ icon: _Icon, title, detail }) => (
         