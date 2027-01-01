"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Bookmark, Check, ChevronDown, Clapperboard, Play, Plus, Search, Sparkles, Star } from "lucide-react";
import { catalog, featuredTitle, matchesSearch, type CatalogTitle, type Language } from "@/data/catalog";
import { getMessages } from "@/lib/i18n";
import { readLanguage, readProgress, readWatchlist, saveLanguage, saveProgress, saveWatchlist } from "@/lib/storage";
import SiteHeader from "@/components/SiteHeader";
import ContentRow from "@/components/ContentRow";
import TitleCard from "@/components/TitleCard";
import PlayerDialog from "@/components/PlayerDialog";

export default function StreamingApp() {
  const pathname = usePathname();
  const router = useRouter();
  const [language, setLanguage] = useState<Language>("en");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [playerTitle, setPlayerTitle] = useState<CatalogTitle | null>(null);
  const [episodeNumber, setEpisodeNumber] = useState(1);
  const [query, setQuery] = useState("");
  const [managedTitles, setManagedTitles] = useState<CatalogTitle[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [filter, setFilter] = useState<"all" | "movie" | "series">("all");
  const [selectedSeason, setSelectedSeason] = useState(1);
  const firstPathRef = useRef(true);
  const t = getMessages(language);

  useEffect(() => {
    setLanguage(readLanguage());
    setSavedIds(readWatchlist());
    setProgress(readProgress());
    setHydrated(true);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/catalog", { cache: "no-store" })
      .then((response) => response.ok ? response.json() as Promise<CatalogTitle[]> : [])
      .then((items) => { if (active && Array.isArray(items)) setManagedTitles(items); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!firstPathRef.current) return;
    firstPathRef.current = false;
    if (pathname === "/search") {
      const params = new URLSearchParams(window.location.search);
      setQuery(params.get("q") ?? "");
    }
  }, [pathname]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t.siteTitle;
  }, [language, t]);

  useEffect(() => {
    setSelectedSeason(1);
  }, [pathname]);

  useEffect(() => {
    if (!hydrated) return;
    saveLanguage(language);
    saveWatchlist(savedIds);
    saveProgress(progress);
  }, [hydrated, language, savedIds, progress]);

  const currentSection = pathname === "/" ? "home" : pathname.split("/")[1] || "home";
  const currentSlug = pathname.startsWith("/title/") ? decodeURIComponent(pathname.slice("/title/".length)) : "";
  const allTitles = useMemo(() => [...managedTitles, ...catalog], [managedTitles]);
  const detailTitle = currentSlug ? allTitles.find((item) => item.slug === currentSlug) : undefined;

  function changeLanguage(next: Language) {
    setLanguage(next);
    saveLanguage(next);
    if (typeof document !== "undefined") document.documentElement.lang = next;
  }

  function toggleSaved(item: CatalogTitle) {
    const next = savedIds.includes(item.id) ? savedIds.filter((id) => id !== item.id) : [...savedIds, item.id];
    setSavedIds(next);
    saveWatchlist(next);
  }

  function openTitle(item: CatalogTitle) {
    router.push(`/title/${item.slug}`);
  }

  function submitSearch(value: string) {
    setQuery(value);
    router.push(value ? `/search?q=${encodeURIComponent(value)}` : "/search");
  }

  function openPlayer(item: CatalogTitle, episode = 1) {
    setPlayerTitle(item);
    setEpisodeNumber(episode);
  }

  const updateProgress = useCallback((id: string, value: number) => {
    const next = { ...progress };
    if (value >= 95) delete next[id];
    else next[id] = value;
    setProgress(next);
    saveProgress(next);
  }, [progress]);

  const listedItems = useMemo(() => allTitles.filter((item) => savedIds.includes(item.id)), [allTitles, savedIds]);
  const continueItems = useMemo(() => allTitles.filter((item) => progress[item.id] !== undefined).sort((a, b) => (progress[b.id] ?? 0) - (progress[a.id] ?? 0)), [allTitles, progress]);
  const searchResults = useMemo(() => query.trim() ? allTitles.filter((item) => matchesSearch(item, query.trim(), language)) : [], [allTitles, query, language]);

  function row(title: string, items: CatalogTitle[], onBrowse?: () => void) {
    return <ContentRow key={title} title={title} items={items} language={language} t={t} savedIds={savedIds} progress={progress} onOpen={openTitle} onToggleSaved={toggleSaved} onBrowse={onBrowse} />;
  }

  function collectionCard(item: CatalogTitle, index: number) {
    return <TitleCard key={item.id} item={item} index={index} language={language} t={t} saved={savedIds.includes(item.id)} progress={progress[item.id]} onOpen={openTitle} onToggleSaved={toggleSaved} />;
  }

  function collectionPage(items: CatalogTitle[], title: string, emptyTitle: string, emptyHint: string, showFilter = false) {
    const visible = showFilter ? items.filter((item) => filter === "all" || item.kind === filter) : items;
    return <main className="collection-page page-wrap"><div className="collection-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> {t.collectionLabel}</span><h1>{title}</h1><p>{visible.length} {t.resultsCount}</p></div>{showFilter && <div className="filter-tabs" role="group" aria-label={t.explore}>{(["all", "movie", "series"] as const).map((key) => <button key={key} className={filter === key ? "selected" : ""} onClick={() => setFilter(key)}>{key === "all" ? t.all : key === "movie" ? t.movies : t.series}</button>)}</div>}</div>
      {visible.length ? <div className="title-grid">{visible.map(collectionCard)}</div> : <EmptyState icon={currentSection === "my-list" ? Bookmark : Clapperboard} title={emptyTitle} hint={emptyHint} actionLabel={currentSection === "my-list" ? t.explore : undefined} action={() => router.push("/movies")} />}</main>;
  }

  function renderDetail(item: CatalogTitle) {
    const saved = savedIds.includes(item.id);
    return <main className="detail-page">
      <section className="detail-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(8,8,13,.98) 0%, rgba(8,8,13,.84) 34%, rgba(8,8,13,.25) 72%, rgba(8,8,13,.5) 100%), linear-gradient(0deg, #08080d 0%, transparent 55%), url("${item.artwork}")` }}>
        <div className="detail-content page-wrap"><button className="back-button" onClick={() => router.back()}><ArrowLeft size={16} /> {t.back}</button><div className="detail-copy"><span className="eyebrow"><span className="eyebrow-line" />{item.badge?.[language] ?? (item.kind === "series" ? t.navShows : t.navMovies)}</span><h1>{item.title[language]}</h1>{item.originalTitle && item.originalTitle !== item.title[language] && <p className="original-title">{item.originalTitle}</p>}<div className="title-metadata"><span>{item.year}</span><span className="age-pill">{item.age}</span><span>{item.kind === "series" ? `${item.seasons} ${t.seasons}` : `${Math.floor((item.duration ?? 100) / 60)}${t.hours} ${(item.duration ?? 100) % 60} ${t.minutes}`}</span><span className="rating-meta"><Star size={14} fill="currentColor" /> {item.rating}</span><span>{item.genres[language].join(" · ")}</span></div><p className="detail-description">{item.description[language]}</p><div className="detail-actions"><button className="button-primary" onClick={() => openPlayer(item)}><Play size={17} fill="currentColor" /> {t.playPreview}</button><button className="button-secondary" onClick={() => toggleSaved(item)}>{saved ? <Check size={17} /> : <Plus size={18} />}{saved ? t.removeList : t.addList}</button></div><p className="sample-note">{t.sampleNotice}</p></div></div>
      </section>
      <section className="detail-info page-wrap"><div className="detail-main-info"><div><h2>{t.overview}</h2><p>{item.description[language]}</p></div>{item.kind === "series" && <div className="episodes-panel"><div className="episodes-heading"><div><span className="eyebrow"><span className="eyebrow-line" />{t.navShows}</span><h2>{t.episodes}</h2></div><label className="season-select"><span>{t.season}</span><select value={selectedSeason} onChange={(event) => setSelectedSeason(Number(event.target.value))}>{Array.from({ length: item.seasons ?? 1 }, (_, index) => <option key={index + 1} value={index + 1}>{t.season} {index + 1}</option>)}</select><ChevronDown size={14} /></label></div><div className="episode-list">{Array.from({ length: 5 }, (_, index) => <button className="episode-row" key={index} onClick={() => openPlayer(item, index + 1)}><span className="episode-index">{String(index + 1).padStart(2, "0")}</span><span className="episode-thumb" style={{ backgroundImage: `url("${item.poster}")` }}><Play size={16} fill="currentColor" /></span><span className="episode-copy"><strong>{t.episodeTitle} {index + 1}</strong><small>{t.episodeDescription}</small></span><span className="episode-duration">{42 + (index % 3) * 5} {t.minutes}</span><ArrowRight className="episode-arrow" size={16} /></button>)}</div></div>}</div><aside className="detail-side"><dl><div><dt>{t.cast}</dt><dd>{item.cast.join(", ")}</dd></div><div><dt>{t.director}</dt><dd>{item.director}</dd></div><div><dt>{t.year}</dt><dd>{item.year}</dd></div><div><dt>{t.genre}</dt><dd>{item.genres[language].join(", ")}</dd></div><div><dt>{t.rating}</dt><dd>★ {item.rating}</dd></div></dl></aside></section>
      <div className="page-wrap detail-related">{row(t.recommended, allTitles.filter((entry) => entry.id !== item.id && (entry.kind === item.kind || entry.genres.en.some((genre) => item.genres.en.includes(genre)))).slice(0, 7))}</div>
    </main>;
  }

  function renderMain() {
    if (detailTitle) return renderDetail(detailTitle);
    if (currentSlug) return <main className="collection-page page-wrap"><EmptyState icon={Clapperboard} title={t.noResults} hint={t.noResultsHint} actionLabel={t.explore} action={() => router.push("/")} /></main>;
    if (currentSection === "movies") return collectionPage(allTitles.filter((item) => item.kind === "movie"), t.navMovies, t.noResults, t.noResultsHint, true);
    if (currentSection === "series") return collectionPage(allTitles.filter((item) => item.kind === "series"), t.navShows, t.noResults, t.noResultsHint, true);
    if (currentSection === "my-list") return collectionPage(listedItems, t.myList, t.emptyList, t.emptyListHint);
    if (currentSection === "search") return <main className="search-page page-wrap"><div className="collection-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> {t.searchLabel}</span><h1>{query.trim() ? t.searchResults : t.searchTitle}</h1><p>{query.trim() ? `${searchResults.length} ${t.resultsCount}` : t.searchHint}</p></div></div>{query.trim() && searchResults.length ? <div className="title-grid">{searchResults.map(collectionCard)}</div> : query.trim() ? <EmptyState icon={Search} title={t.noResults} hint={t.noResultsHint} /> : <SearchDiscovery language={language} t={t} onSelect={submitSearch} />}</main>;
    return <>
      <main className="home-main">
        <section className="hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(8,8,13,.92) 0%, rgba(8,8,13,.66) 38%, rgba(8,8,13,.12) 77%, rgba(8,8,13,.28) 100%), linear-gradient(0deg,#08080d 1%,rgba(8,8,13,.08) 38%,rgba(8,8,13,.12) 100%), url("${featuredTitle.artwork}")` }}>
          <div className="hero-copy page-wrap"><span className="eyebrow"><span className="eyebrow-line" />{featuredTitle.badge?.[language] ?? t.heroEyebrow}</span><h1>{featuredTitle.title[language]}</h1><p className="hero-description">{featuredTitle.description[language]}</p><div className="hero-metadata"><span>{featuredTitle.year}</span><span className="age-pill">{featuredTitle.age}</span><span>{featuredTitle.genres[language].join(" · ")}</span><span className="rating-meta"><Star size={14} fill="currentColor" /> {featuredTitle.rating}</span></div><div className="hero-actions"><button className="button-primary" onClick={() => openPlayer(featuredTitle)}><Play size={17} fill="currentColor" /> {t.playPreview}</button><button className="button-ghost" onClick={() => openTitle(featuredTitle)}>{t.moreInfo}<ArrowRight size={16} /></button></div><p className="sample-note">{t.sampleNotice}</p></div><div className="hero-index"><span>01</span><i /><span>04</span></div>
        </section>
        <div className="home-content page-wrap">
          {row(t.trending, [...allTitles].sort((a, b) => Number(b.rating) - Number(a.rating)).slice(0, 7), () => router.push("/series"))}
          {row(t.popularMovies, allTitles.filter((item) => item.kind === "movie").slice(0, 7), () => router.push("/movies"))}
          {row(t.popularShows, allTitles.filter((item) => item.kind === "series"), () => router.push("/series"))}
          {row(t.recent, [...allTitles].sort((a, b) => b.year - a.year).slice(0, 7))}
          {continueItems.length > 0 && row(t.continueWatching, continueItems)}
          {row(t.topRated, [...allTitles].sort((a, b) => Number(b.rating) - Number(a.rating)).slice(0, 7))}
          {row(t.recommended, [...allTitles].slice(0, 7))}
          {listedItems.length > 0 && row(t.myList, listedItems, () => router.push("/my-list"))}
        <footer className="site-footer"><div className="brand"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span><span className="brand-word">CINERA</span></div><p>{t.footerNote}</p><span>{t.copyright}</span></footer>
        </div>
      </main>
    </>;
  }

  return <div className="app-shell"><SiteHeader language={language} onLanguageChange={changeLanguage} onSearch={submitSearch} t={t} />{renderMain()}{playerTitle && <PlayerDialog title={playerTitle.title[language]} language={language} t={t} initialProgress={progress[playerTitle.id] ?? 0} onProgress={(value) => updateProgress(playerTitle.id, value)} onClose={() => setPlayerTitle(null)} hasNextEpisode={playerTitle.kind === "series" && (episodeNumber < 5)} episodeNumber={playerTitle.kind === "series" ? episodeNumber : undefined} onNextEpisode={() => setEpisodeNumber((value) => value + 1)} />}</div>;
}

function EmptyState({ icon: Icon, title, hint, actionLabel, action }: { icon: ComponentType<{ size?: number }>; title: string; hint: string; actionLabel?: string; action?: () => void }) {
  return <div className="empty-state"><span className="empty-icon"><Icon size={23} /></span><h2>{title}</h2><p>{hint}</p>{actionLabel && action && <button className="button-secondary" onClick={action}>{actionLabel}<ArrowRight size={15} /></button>}</div>;
}

function SearchDiscovery({ language, t, onSelect }: { language: Language; t: ReturnType<typeof getMessages>; onSelect: (query: string) => void }) {
  const suggestions = language === "en" ? ["Mystery", "Drama", "Adventure", "Mara Voss"] : ["Mystery", "Drama", "Abenteuer", "Mara Voss"];
  return <div className="search-discovery"><span className="search-discovery-icon"><Sparkles size={19} /></span><h2>{t.searchEmpty}</h2><div className="suggestion-pills">{suggestions.map((suggestion) => <button key={suggestion} onClick={() => onSelect(suggestion)}>{suggestion}<ArrowRight size={13} /></button>)}</div></div>;
}
