import { ArrowLeft, Bell, Mail } from "lucide-react";
import { Link } from "react-router-dom";

export default function SettingsPage() {
  return <section className="settings-page section-wrap">
    <Link className="upload-back" to="/app"><ArrowLeft size={15}/> Back to EllaBrief</Link>
    <div className="settings-heading"><div className="eyebrow"><Bell size={14}/> SETTINGS</div><h1>Preferences for<br/><em>what’s next.</em></h1><p>In-app experiences remain available without email delivery. Email preferences will be available when delivery is ready.</p></div>
    <section className="settings-panel" aria-labelledby="email-preferences-heading">
      <div className="settings-panel-icon"><Mail size={19}/></div>
      <div><div className="eyebrow">COMMUNICATION</div><h2 id="email-preferences-heading">Email preferences</h2><p>Choose which EllaBrief updates you would like to receive.</p>
        <div className="email-preference"><span><b>Daily Tea</b><small>Morning news and important updates</small></span><button type="button" disabled aria-label="Daily Tea email delivery unavailable">Unavailable</button></div>
        <div className="email-preference"><span><b>Weekly Legal Report</b><small>A weekly review of legal developments</small></span><button type="button" disabled aria-label="Weekly Legal Report email delivery unavailable">Unavailable</button></div>
        <p className="email-coming-soon">Email delivery is coming soon.</p>
      </div>
    </section>
  </section>;
}
