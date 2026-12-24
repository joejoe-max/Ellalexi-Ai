²×hº×.¶Ø^•«-ãM4¡ıyç¾›Ê×¬lp.</p></div>
  <div className="meet-work">{initiatives.map(item=>{const Icon=item.icon;return <article className="meet-work-card" key={item.number}><div className="meet-card-top"><span>{item.number}</span><Icon size={20} strokeWidth={1.6}/></div><div className="meet-card-tag">{item.tag}</div><h4>{item.title}</h4><p>{item.text}</p><a className="meet-card-link" href={item.href} target="_blank" rel="noreferrer">{item.label} <ArrowUpRight size={12}/></a></article>})}</div>
  <section className="meet-beyond">
   <div className="meet-beyond-inner">
    <div className="about-kicker">04 / BEYOND THE SUG OFFICE</div>
    <h3>Taking conversations beyond campus.</h3>
    <p>On 28 August 2026, Itoro spoke on <strong>â€œThe Silent Struggles: When Young People Suffer in Silence.â€</strong> In her account of the engagement, she said she discussed the causes, consequences and possible remedies for struggles young people may experience without speaking openly about them. In the same update, she announced that she had been appointed Community Manager of the <strong>We4Us Project</strong>.</p>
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
