import {Link} from "react-router-dom";
import {ArrowLeft,ArrowUpRight,Scale,ShieldCheck,HeartHandshake,BookOpen,Users,VolumeX,FileCheck2,Quote,Facebook,Linkedin,GraduationCap,Mic2,Handshake} from "lucide-react";

const profileUrl = "https://ng.linkedin.com/in/itoro-gabriel-4b5623252";
const initiatives = [
 {number:"01",icon:BookOpen,title:"Legal education",tag:"KNOWLEDGE & ACCESS",text:"Her office used legal education as a way to make the law less distant from everyday student life. The idea was practical: help students recognise legal issues, understand the language around their rights and responsibilities, and know when to seek proper assistance.",href:profileUrl,label:"Explore her public updates"},
 {number:"02",icon:ShieldCheck,title:"Know Your Rights",tag:"CAMPUS SAFETY",text:"A campus awareness initiative addressing sexual and gender-based violence, delivered in partnership with Shield the Child Foundation. Its focus included reporting pathways, survivor support and helping students understand where to seek assistance.",href:profileUrl,label:"Explore her public updates"},
 {number:"03",icon:HeartHandshake,title:"Love & The Law",tag:"CONSENT & AWARENESS",text:"A weekly conversation series connecting relationships, consent and the law. It brought a legal perspective to subjects students encounter in their personal lives, making room for clearer conversations about boundaries, responsibility and respect.",href:profileUrl,label:"Explore her public updates"},
 {number:"04",icon:FileCheck2,title:"Centralised oath-taking",tag:"STUDENT SERVICES",text:"Her office highlighted the centralisation of oath-taking and mass swearing-in ceremonies as a way to make the process more coordinated and accessible to students who needed these formal services.",href:profileUrl,label:"Explore her public updates"},
 {number:"05",icon:Users,title:"Student support",tag:"WELFARE",text:"The office also reported practical welfare support, including asthma-relief supplies, sanitary pads and stationery. These are everyday needs, but they can affect whether a student is able to participate comfortably in campus life.",href:profileUrl,label:"Explore her public updates"},
 {number:"06",icon:VolumeX,title:"The “No Noise” policy",tag:"CAMPUS CULTURE",text:"A quiet-study policy was introduced ahead of examinations to protect designated study areas from avoidable disturbance. A published report described restrictions on loud music, podcasts, movies, discussions, singing and chanting around study spaces, with religious activities directed to designated areas. The guiding principle was simple: if a neighbour can hear you, you are too loud.",href:"https://myschoolnews.ng/uniuyo-sug-imposes-strict-silence-policy-for-night-study-ahead-of-exams",label:"Read the published report"},
 {number:"07",icon:Users,title:"Faculty legal liaison network",tag:"ACCESS TO JUSTICE",text:"At a town hall meeting on 17 June 2026, Faculty Liaison Officers received identification tags and were presented as the first point of contact for students with legal concerns in their respective faculties. The network was intended to make it easier for students to know where to begin when they needed guidance.",href:profileUrl,label:"Read her town-hall update"}
];

function ExternalLink({href,children}) {
 return <a className="meet-read-link" href={href} target="_blank" rel="noreferrer">{children} <ArrowUpRight size={14}/></a>;
}

export default function AboutPage(){return <main className="about-page section-wrap">
 <Link className="about-back" to="/"><ArrowLeft size={15}/> Back to home</Link>
 <section className="about-hero">
  <div className="eyebrow"><span className="eyebrow-dot"/> THE STORY BEHIND ELLABRIEF</div>
  <p className="about-hero-overline">A little clarity can change a big decision.</p>
  <h1>Before you sign,<br/> <em>understand.</em></h1>
  <p>Some of the most important decisions in life arrive wrapped in documents we barely understand. EllaBrief exists to make those documents less intimidating — and the decisions around them more informed.</p>
  <div className="about-hero-mark"><Scale size={18}/><span>UNDERSTAND BEFORE YOU AGREE</span></div>
 </section>
 <section className="about-story">
  <div className="about-story-label"><div className="about-kicker">01 / THE BEGINNING</div><h2>It started with an agreement I almost signed.</h2></div>
  <div className="about-story-copy">
   <p className="about-story-lead">I had a startup agreement in front of me. Something about it did not sit right.</p>
   <p>I could spot a few things that looked like red flags, but spotting a concern and understanding its legal meaning are two very different things. I did not want to make a decision based on a feeling — or sign something I could not properly explain.</p>
   <p>So I reached out to someone who had studied law and was still pursuing legal education. I asked for help understanding the agreement. Going through it together brought the clauses, obligations and possible consequences into focus. What I had suspected were concerns turned out to be serious enough for me to step back and decide not to sign.</p>
   <p>That experience stayed with me. I kept thinking about people who face the same kind of paperwork but do not have someone they can call — people who may sign because the language is complicated, the opportunity feels urgent, or they simply do not know what questions to ask.</p>
   <p className="about-story-punch">That is the gap EllaBrief was built to help close.</p>
   <p>EllaBrief uses AI to explain documents in clearer, more approachable language, highlight provisions that may deserve attention, and help people understand what they are being asked to agree to. It is a starting point for understanding — not a substitute for professional legal guidance.</p>
   <div className="about-boundary"><strong>A clear boundary</strong><br/>EllaBrief does not provide a lawyer’s opinion, determine whether you should sign, or replace advice from a qualified legal practitioner. When the stakes are significant or something is unclear, take the document to a qualified professional.</div>
  </div>
 </section>
 <section className="meet-section">
  <div className="meet-heading"><div className="about-kicker">02 / THE PERSON BEHIND THE INSPIRATION</div><h2>Meet Ella.</h2><p>A student leader whose work brought legal education, campus awareness and access to justice into the everyday life of the University of Uyo student community.</p></div>
  <div className="meet-profile">
   <div className="meet-photo-column"><div className="meet-photo-wrap"><img className="meet-photo" src="/FB_IMG_17956838197394767.jpg" alt="Portrait of Ella Itoro Gabby" loading="lazy"/><div className="meet-photo-overlay">ELLA ITORO GABBY</div></div><div className="meet-photo-caption">STUDENT LEADERSHIP · LEGAL EDUCATION · COMMUNITY SERVICE</div></div>
   <div className="meet-copy"><div className="meet-name-line"><div><h3>Ella Itoro Gabby</h3><p className="meet-role">Former Students’ Attorney General · Students’ Union Government, University of Uyo · 2025/26 session</p></div><div className="meet-monogram">EG</div></div>
    <p>During the 2025/26 Students’ Union Government session, Ella served as the Students’ Attorney General. The office was presented not simply as a title, but as a point of contact between students, the law and the practical questions that arise on campus.</p>
    <p>Her public updates show an approach that combined legal awareness with student-facing service: communicating legal ideas in accessible ways, creating faculty-level contact points for legal concerns, and addressing the conditions students need in order to study and participate in campus life.</p>
    <p>Her office used the slogan <strong>“We LISTEN to Judge”</strong> and the maxim <strong>“Fiat justitia ruat caelum”</strong> — let justice be done though the heavens fall. The maxim expresses a commitment to justice even when doing what is right is difficult.</p>
    <div className="meet-quote"><Quote size={18}/><blockquote>“Fiat justitia ruat caelum.”</blockquote><span>LET JUSTICE BE DONE THOUGH THE HEAVENS FALL.</span></div>
    <div className="meet-inline-links"><ExternalLink href={profileUrl}>Visit her public LinkedIn profile</ExternalLink><ExternalLink href="https://uniuyo.edu.ng/faculty-of-law/">University of Uyo Faculty of Law</ExternalLink></div>
   </div>
  </div>
  <div className="meet-work-heading"><div><div className="about-kicker">03 / WORK & INITIATIVES</div><h3>What the office set out to do.</h3></div><p>These initiatives connect legal information with practical student concerns — safety, welfare, study conditions and access to help.</p></div>
  <div className="meet-work">{initiatives.map(item=>{const Icon=item.icon;return <article className="meet-work-card" key={item.number}><div className="meet-card-top"><span>{item.number}</span><Icon size={20} strokeWidth={1.6}/></div><div className="meet-card-tag">{item.tag}</div><h4>{item.title}</h4><p>{item.text}</p><a className="meet-card-link" href={item.href} target="_blank" rel="noreferrer">{item.label} <ArrowUpRight size={12}/></a></article>})}</div>
  <section className="meet-beyond">
   <div className="meet-beyond-inner">
    <div className="about-kicker">04 / BEYOND THE SUG OFFICE</div>
    <h3>Taking conversations beyond campus.</h3>
    <p>On 28 August 2026, Itoro spoke on <strong>“The Silent Struggles: When Young People Suffer in Silence.”</strong> In her account of the engagement, she said she discussed the causes, consequences and possible remedies for struggles young people may experience without speaking openly about them. In the same update, she announced that she had been appointed Community Manager of the <strong>We4Us Project</strong>.</p>
    <ExternalLink href="https://lnkd.in/p/dpJAtwAt">Read her post about the speaking engagement and We4Us Project</ExternalLink>
    <p className="meet-followup-copy">She also completed the <strong>Linklaters Legal Foundations Job Simulation</strong>, a professional learning credential issued in October 2026.</p>
    <ExternalLink href={profileUrl}>View her LinkedIn profile and certification</ExternalLink>
   </div>
  </section>
  <section className="meet-leadership">
   <div className="about-kicker">05 / LEADERSHIP & HANDOVER</div>
   <h3>Service is a responsibility, not a permanent possession.</h3>
   <p>In a post reflecting on the end of her time in office, Itoro described the change that comes with handing over: the work that once required daily direction becomes the responsibility of the people who follow. Her reflection was a reminder that student leadership is temporary, and that the opportunity to serve should be treated with care while it lasts.</p>
   <ExternalLink href={profileUrl}>Read her handover reflection on LinkedIn</ExternalLink>
  </section>
  <div className="meet-social-links"><span>FOLLOW / CONNECT</span>
   <a href="https://www.facebook.com/profile.php?id=61582406414692" target="_blank" rel="noreferrer" aria-label="Ella Itoro Gabby on Facebook"><Facebook size={17}/> Facebook <ArrowUpRight size={13}/></a>
   <a href={profileUrl} target="_blank" rel="noreferrer" aria-label="Ella Itoro Gabby on LinkedIn"><Linkedin size={17}/> LinkedIn <ArrowUpRight size={13}/></a>
  </div>
 </section>
 <section className="about-closing"><div><div className="about-kicker">THE IDEA CONTINUES</div><h2>Understand the document.<br/><em>Then decide with clarity.</em></h2><p>Whatever the opportunity, know what the words mean before you put your name to them.</p></div><Link className="about-cta" to="/upload">Review a document <ArrowUpRight size={16}/></Link></section>
 </main>}
