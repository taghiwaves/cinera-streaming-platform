"use client";

import { useState, type CSSProperties } from "react";
import { Bookmark, Check, Play } from "lucide-react";
import type { CatalogTitle, Language } from "@/data/catalog";
import type { Messages } from "@/lib/i18n";

type Props = {
  item: CatalogTitle;
  language: Language;
  t: Messages;
  saved: boolean;
  progress?: number;
  index?: number;
  onOpen: (item: CatalogTitle) => void;
  onToggleSaved: (item: CatalogTitle) => void;
};

export default function TitleCard({ item, language, t, saved, progress, index, onOpen, onToggleSaved }: Props) {
  const [imageReady, setImageReady] = useState(false);
  return (
    <article className="title-card" style={{ "--card-index": index ?? 0 } as CSSProperties}>
      <button className="poster-button" onClick={() => onOpen(item)} aria-label={`${t.moreInfo}: ${item.title[language]}`}>
        <img className="poster-image" src={item.poster} alt="" loading="lazy" onLoad={() => setImageReady(true)} />
        {!imageReady && <span className="poster-wash" aria-hidden="true" />}
        <span className="poster-bottom-shade" />
        <span className="poster-kind">{item.kind === "movie" ? t.movies : t.series}</span>
        {progress !== undefined && <span className="poster-progress"><span style={{ width: `${Math.min(progress, 100)}%` }} /></span>}
        <span className="poster-hover"><span className="poster-play"><Play size={18} fill="currentColor" /></span><span>{t.moreInfo}</span></span>
      </button>
      <div className="card-meta"><button className="card-title" onClick={() => onOpen(item)}>{item.title[language]}</button><button className={`card-save ${saved ? "saved" : ""}`} onClick={() => onToggleSaved(item)} aria-label={saved ? t.removeList : t.addList} title={saved ? t.removeList : t.addList}>{saved ? <Check size={15} /> : <Bookmark size={15} />}</button></div>
      <div className="card-submeta"><span>{item.year}</span><span className="meta-dot" /><span>{item.genres[language][0]}</span><span className="meta-dot" /><span>★ {item.rating}</span></div>
    </article>
  );
}
