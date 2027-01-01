"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import type { CatalogTitle, Language } from "@/data/catalog";
import type { Messages } from "@/lib/i18n";
import TitleCard from "@/components/TitleCard";

type Props = {
  title: string;
  items: CatalogTitle[];
  language: Language;
  t: Messages;
  savedIds: string[];
  progress: Record<string, number>;
  onOpen: (item: CatalogTitle) => void;
  onToggleSaved: (item: CatalogTitle) => void;
  onBrowse?: () => void;
};

export default function ContentRow({ title, items, language, t, savedIds, progress, onOpen, onToggleSaved, onBrowse }: Props) {
  const railRef = useRef<HTMLDivElement>(null);
  if (!items.length) return null;

  function scroll(direction: number) {
    railRef.current?.scrollBy({ left: direction * Math.max(railRef.current.clientWidth * 0.78, 360), behavior: "smooth" });
  }

  return (
    <section className="content-row" aria-label={title}>
      <div className="row-heading"><h2>{title}</h2>{onBrowse && <button className="browse-link" onClick={onBrowse}>{t.browseAll}<ArrowRight size={14} /></button>}<div className="row-controls"><button onClick={() => scroll(-1)} aria-label={t.scrollLeft}><ChevronLeft size={18} /></button><button onClick={() => scroll(1)} aria-label={t.scrollRight}><ChevronRight size={18} /></button></div></div>
      <div className="card-rail" ref={railRef}>
        {items.map((item, index) => <TitleCard key={item.id} item={item} index={index} language={language} t={t} saved={savedIds.includes(item.id)} progress={progress[item.id]} onOpen={onOpen} onToggleSaved={onToggleSaved} />)}
      </div>
    </section>
  );
}
