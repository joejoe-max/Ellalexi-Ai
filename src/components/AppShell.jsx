import { Link } from "react-router-dom";
import { ArrowUpRight, Scale } from "lucide-react";
import { useEffect, useState } from "react";

function BrandIntro() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("ellabrief-intro-seen") === "1"; } catch { /* Storage can be disabled by browser policy. */ }
    if (seen) { setVisible(false); return undefined; }
    const timer = window.setTimeout(() => {
      try { sessionStorage.setItem("ellabrief-intro-seen", "1"); } catch { /* The intro remains a one-time visual effect when storage is available. */ }
      setVisible(false);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [visible]);
  if (!visible) return null;
  return <div className="brand-intro" aria-label="EllaBrief" role="status"><span>EllaBrief</span></div>;
}

export default function AppShell({ children }) {
  return (
    <div className="app-shell">
      <BrandIntro />
      <header className="site-header">
        <Link className="brand" to="/" aria-label="EllaBrief home">
          <span className="brand-mark" aria-hidden="true"><Scale size={19} strokeWidth={1.8} /></span>
          <span className="brand-name">ella<span>brief</span><sup>AI</sup></span>
        </Link>

        <nav className="header-nav" aria-label="Main navigation">
          <Link to="/about">About</Link>
          <a href="#how-it-works">How it works</a>
          <a href="#our-approach">Our approach</a>
          <Link to="/settings">Settings</Link>
          <Link to="/news">News</Link>
          <Link to="/ask-ella">Ask Ella</Link>
          <Link to="/court-procedures">Court procedures</Link>
          <Link to="/emergency">Emergency</Link>
        </nav>

        <a className="header-note" href="#disclaimer">
          Built for clarity <ArrowUpRight size={15} />
        </a>
      </header>

      <main>{children}</main>

      <footer className="site-footer" id="disclaimer">
        <div className="footer-brand">ella<span>brief</span><sup>AI</sup></div>
        <p>Understand before you agree.</p>
        <p className="footer-disclaimer">
          EllaBrief doesn’t replace a lawyer. Confirm important decisions with a qualified legal practitioner.
        </p>
        <span className="footer-country">Designed for Nigerian documents · Nigeria</span>
      </footer>
    </div>
  );
}
