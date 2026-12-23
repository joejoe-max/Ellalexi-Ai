import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Scale, Clock3, Info, X } from "lucide-react";

function waitLabel(seconds) {
  if (!seconds) return "a little while";
  if (seconds < 60) return "about a minute";
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) return `about ${minutes} minute${minutes === 1 ? "" : "s"}`;
  const hours = Math.ceil(minutes / 60);
  return `about ${hours} hour${hours === 1 ? "" : "s"}`;
}

function RequestNotice({ notice, onClose }) {
  if (!notice) return null;
  const copy = {
    usage: {
      title: "A short break",
      body: `You've reached the current usage limit. Please try again in ${waitLabel(notice.retryAfterSeconds)}.`,
      icon: Clock3
    },
    concurrency: {
      title: "One moment, please",
      body: "A request is already being processed. Wait for it to finish before starting another.",
      icon: Clock3
    },
    cooldown: {
      title: "Please wait a moment",
      body: "Give it a few seconds before starting another request.",
      icon: Clock3
    },
    busy: {
      title: "We're a little busy",
      body: "Several requests are being handled right now. Please try again shortly.",
      icon: Info
    },
    service: {
      title: "Temporarily unavailable",
      body: "We're experiencing a temporary processing delay. Please try again shortly.",
      icon: Info
    }
  }[notice.type] || {
    title: "Please try again",
    body: "The request could not be completed right now.",
    icon: Info
  };
  const Icon = copy.icon;
  return (
    <div className="request-notice-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="request-notice" role="dialog" aria-modal="true" aria-labelledby="request-notice-title" aria-describedby="request-notice-body">
        <button className="request-notice-close" type="button" onClick={onClose} aria-label="Close notification"><X size={18}/></button>
        <span className="request-notice-icon"><Icon size={22}/></span>
        <h2 id="request-notice-title">{copy.title}</h2>
        <p id="request-notice-body">{copy.body}</p>
        <button className="request-notice-action" type="button" onClick={onClose}>Okay</button>
      </section>
    </div>
  );
}

export default function AppShell({ children }) {
  const [notice, setNotice] = useState(null);
  useEffect(() => {
    const showNotice = event => setNotice(event.detail || null);
    window.addEventListener("ellabrief:request-notice", showNotice);
    return () => window.removeEventListener("ellabrief:request-notice", showNotice);
  }, []);

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="EllaBrief home">
          <span className="brand-mark" aria-hidden="true"><Scale size={19} strokeWidth={1.8} /></span>
          <span className="brand-name">ella<span>brief</span><sup>AI</sup></span>
        </Link>

        <nav className="header-nav" aria-label="Main navigation">
          <Link to="/about">About</Link>
          <a href="#how-it-works">How it works</a>
          <a href="#our-approach">Our approach</a>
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
      <RequestNotice notice={notice} onClose={() => setNotice(null)} />
    </div>
  );
}
