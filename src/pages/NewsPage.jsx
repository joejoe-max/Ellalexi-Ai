²×hº×.¶Ø^•«-ãM4¡ývë]›Ê×¬grounded explanationâ€¦</p>}
        {explanation?.error && <p className="news-error" role="alert">{explanation.error}</p>}
        {explanation && !explanation.error && <div className="news-sections">{[["What happened",explanation.whatHappened],["Background and context",explanation.context],["Why it matters",explanation.whyItMatters],["Legal implications",explanation.legalImplications],["What this may mean for the public",explanation.publicImpact]].map(([title, content]) => <section key={title}><h2>{title}</h2><p>{content}</p></section>)}</div>}
        <section className="news-original"><div><span className="eyebrow">ORIGINAL PUBLICATION</span><p>{selected.publisher} Â· {dateLabel(selected.publishedAt)}</p></div><button type="button" disabled={!safeUrl(selected.url)} onClick={() => setExternal(selected)}>Read the original <ArrowUpRight size={15}/></button></section>
      </article>
    </> : <>
      <header className="news-heading"><div className="eyebrow"><span className="eyebrow-dot"/> DAILY TEA Â· ELLABRIEF</div><h1>Good morninggg!<br/><em>Lemme gist you.</em></h1><p>Hereâ€™s what happened, what it means and why it may matter. Nigerian stories first, with a little international context. Every story links back to its publisher; Ellaâ€™s explanations are labelled separately.</p></header>
      <nav className="news-categories" aria-label="News categories">{categories.map(item => <button key={item.id} type="button" aria-pressed={category===item.id} onClick={() => setCategory(item.id)}>{item.label}</button>)}</nav>
      {loading && <p className="news-loading" role="status">Finding recent storiesâ€¦</p>}
      {error && <div className="news-empty" role="alert"><h2>News is temporarily unavailable</h2><p>{error}</p><button type="button" onClick={() => setRefreshKey(value => value + 1)}>Try again</button></div>}
      {!loading && !error && !stories.length && <div className="news-empty"><h2>No stories came through</h2><p>Try another category in a moment.</p></div>}
      <div className="news-grid">{stories.map(story => <article className="news-card" key={story.id}>
        {story.imageUrl && safeUrl(story.imageUrl) ? <img className="news-card-image" src={safeUrl(story.imageUrl)} alt="" loading="lazy"/> : <div className="news-card-fallback"><Newspaper size={22}/><span>NEWS Â· NIGERIA</span></div>}
        <div className="news-card-content"><div className="news-card-meta"><span>{categories.find(item => item.id === category)?.label}</span><time>{dateLabel(story.publishedAt)}</time></div><h2>{story.headline}</h2><p>{story.snippet || "Open EllaBriefâ€™s explanation for a short, source-grounded overview of this report."}</p><div className="news-card-bottom"><span>{story.publisher}</span><button type="button" onClick={() => openStory(story)}>Read Ellaâ€™s explanation <ArrowUpRight size={14}/></button></div></div>
      </article>)}</div>
    </>}
    {external && <ExternalConfirmation story={external} onClose={() => setExternal(null)}/>}
  </section>;
}
