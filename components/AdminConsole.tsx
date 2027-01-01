"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Check, Clapperboard, Film, LogOut, Pencil, Plus, RotateCw, Save, Trash2, Tv, X } from "lucide-react";
import type { CatalogTitle, TitleKind } from "@/data/catalog";

type FormState = {
  kind: TitleKind;
  titleEn: string;
  titleDe: string;
  descriptionEn: string;
  descriptionDe: string;
  year: string;
  rating: string;
  age: string;
  genresEn: string;
  genresDe: string;
  duration: string;
  seasons: string;
  cast: string;
  director: string;
  poster: string;
  artwork: string;
};

const emptyForm: FormState = {
  kind: "movie", titleEn: "", titleDe: "", descriptionEn: "", descriptionDe: "", year: String(new Date().getFullYear()), rating: "7.0", age: "12+",
  genresEn: "", genresDe: "", duration: "100", seasons: "1", cast: "", director: "", poster: "/artwork/blue-hour.svg", artwork: "/artwork/blue-hour.svg",
};

function formFromTitle(item: CatalogTitle): FormState {
  return {
    kind: item.kind, titleEn: item.title.en, titleDe: item.title.de, descriptionEn: item.description.en, descriptionDe: item.description.de,
    year: String(item.year), rating: item.rating, age: item.age, genresEn: item.genres.en.join(", "), genresDe: item.genres.de.join(", "),
    duration: String(item.duration ?? 100), seasons: String(item.seasons ?? 1), cast: item.cast.join(", "), director: item.director, poster: item.poster, artwork: item.artwork,
  };
}

function toPayload(form: FormState) {
  const splitList = (value: string) => value.split(",").map((part) => part.trim()).filter(Boolean);
  return {
    kind: form.kind,
    title: { en: form.titleEn, de: form.titleDe },
    description: { en: form.descriptionEn, de: form.descriptionDe },
    year: Number(form.year), rating: form.rating, age: form.age,
    genres: { en: splitList(form.genresEn), de: splitList(form.genresDe) },
    duration: Number(form.duration), seasons: Number(form.seasons), cast: splitList(form.cast),
    director: form.director, poster: form.poster, artwork: form.artwork,
  };
}

async function responseJson<T>(response: Response) {
  const result = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(result.error ?? "Die Anfrage ist fehlgeschlagen.");
  return result;
}

export default function AdminConsole() {
  const [titles, setTitles] = useState<CatalogTitle[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editing, setEditing] = useState<CatalogTitle | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadTitles = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setTitles(await responseJson<CatalogTitle[]>(await fetch("/api/admin/titles", { cache: "no-store" })));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Katalog konnte nicht geladen werden.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadTitles(); }, [loadTitles]);

  function startNew() {
    setEditing(null);
    setForm({ ...emptyForm });
    setError("");
    setNotice("");
  }

  function startEdit(item: CatalogTitle) {
    setEditing(item);
    setForm(formFromTitle(item));
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(editing ? `/api/admin/titles/${editing.id}` : "/api/admin/titles", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPayload(form)),
      });
      await responseJson<CatalogTitle>(response);
      setNotice(editing ? "Titel wurde aktualisiert." : "Titel wurde hinzugefügt.");
      setEditing(null);
      setForm({ ...emptyForm });
      await loadTitles();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Titel konnte nicht gespeichert werden.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: CatalogTitle) {
    if (!window.confirm(`„${item.title.de}“ wirklich löschen?`)) return;
    setError("");
    setNotice("");
    try {
      await responseJson<{ ok: boolean }>(await fetch(`/api/admin/titles/${item.id}`, { method: "DELETE" }));
      if (editing?.id === item.id) startNew();
      setNotice("Titel wurde gelöscht.");
      await loadTitles();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Titel konnte nicht gelöscht werden.");
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.assign("/admin/login");
  }

  function update<Key extends keyof FormState>(key: Key, value: FormState[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return <main className="admin-page">
    <header className="admin-topbar">
      <a className="admin-brand" href="/" aria-label="Zur CINERA Startseite"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span><span className="brand-word">CINERA</span></a>
      <div className="admin-topbar-actions"><span className="admin-signed-in"><span /> Adminbereich</span><button className="admin-quiet-button" onClick={logout}><LogOut size={15} /> Abmelden</button></div>
    </header>
    <div className="admin-content">
      <a className="admin-back-link" href="/"><ArrowLeft size={14} /> CINERA ansehen</a>
      <div className="admin-heading"><div><p className="admin-eyebrow">INHALTE VERWALTEN</p><h1>Katalog</h1><p>Filme und Serien für die CINERA Mediathek pflegen.</p></div><button className="admin-primary-button admin-new-button" type="button" onClick={startNew}><Plus size={17} /> Neuer Titel</button></div>

      {(error || notice) && <div className={error ? "admin-message admin-message-error" : "admin-message admin-message-success"} role={error ? "alert" : "status"}>{error ? <X size={16} /> : <Check size={16} />}{error || notice}</div>}

      <section className="admin-editor-card">
        <div className="admin-card-heading"><div><span className="admin-card-icon"><Clapperboard size={17} /></span><div><h2>{editing ? "Titel bearbeiten" : "Titel hinzufügen"}</h2><p>Metadaten auf Deutsch und Englisch</p></div></div>{editing && <button className="admin-quiet-button" type="button" onClick={startNew}><X size={15} /> Abbrechen</button>}</div>
        <form className="admin-form" onSubmit={save}>
          <div className="admin-form-grid">
            <label>Inhaltstyp<select value={form.kind} onChange={(event) => update("kind", event.target.value as TitleKind)}><option value="movie">Film</option><option value="series">Serie</option></select></label>
            <label>Jahr<input type="number" min="1900" max="2100" required value={form.year} onChange={(event) => update("year", event.target.value)} /></label>
            <label>Bewertung (0–10)<input type="number" min="0" max="10" step="0.1" required value={form.rating} onChange={(event) => update("rating", event.target.value)} /></label>
            <label>Altersfreigabe<input required maxLength={12} placeholder="12+" value={form.age} onChange={(event) => update("age", event.target.value)} /></label>
          </div>
          <div className="admin-language-grid">
            <fieldset><legend>English</legend><label>Titel<input required maxLength={120} value={form.titleEn} onChange={(event) => update("titleEn", event.target.value)} /></label><label>Beschreibung<textarea required maxLength={4000} rows={4} value={form.descriptionEn} onChange={(event) => update("descriptionEn", event.target.value)} /></label><label>Genres, durch Komma getrennt<input required placeholder="Drama, Mystery" value={form.genresEn} onChange={(event) => update("genresEn", event.target.value)} /></label></fieldset>
            <fieldset><legend>Deutsch</legend><label>Titel<input required maxLength={120} value={form.titleDe} onChange={(event) => update("titleDe", event.target.value)} /></label><label>Beschreibung<textarea required maxLength={4000} rows={4} value={form.descriptionDe} onChange={(event) => update("descriptionDe", event.target.value)} /></label><label>Genres, durch Komma getrennt<input required placeholder="Drama, Mystery" value={form.genresDe} onChange={(event) => update("genresDe", event.target.value)} /></label></fieldset>
          </div>
          <div className="admin-form-grid">
            {form.kind === "movie" ? <label>Laufzeit in Minuten<input type="number" min="1" max="1000" required value={form.duration} onChange={(event) => update("duration", event.target.value)} /></label> : <label>Staffeln<input type="number" min="1" max="100" required value={form.seasons} onChange={(event) => update("seasons", event.target.value)} /></label>}
            <label>Regie<input required maxLength={120} value={form.director} onChange={(event) => update("director", event.target.value)} /></label>
            <label>Besetzung, durch Komma getrennt<input placeholder="Name, Name" value={form.cast} onChange={(event) => update("cast", event.target.value)} /></label>
          </div>
          <div className="admin-language-grid"><label>Poster-Pfad oder HTTPS-URL<input required maxLength={2048} value={form.poster} onChange={(event) => update("poster", event.target.value)} /></label><label>Artwork-Pfad oder HTTPS-URL<input required maxLength={2048} value={form.artwork} onChange={(event) => update("artwork", event.target.value)} /></label></div>
          <div className="admin-form-actions"><span>Einträge werden direkt in der Mediathek veröffentlicht.</span><button className="admin-primary-button" disabled={busy} type="submit"><Save size={16} />{busy ? "Speichert …" : editing ? "Änderungen speichern" : "Titel speichern"}</button></div>
        </form>
      </section>

      <section className="admin-list-section">
        <div className="admin-list-heading"><div><h2>Verwaltete Titel</h2><p>{titles.length} {titles.length === 1 ? "Eintrag" : "Einträge"} in der Datenbank</p></div><button className="admin-quiet-button" onClick={() => void loadTitles()} disabled={loading}><RotateCw size={15} /> Aktualisieren</button></div>
        {loading ? <div className="admin-list-empty">Katalog wird geladen …</div> : titles.length ? <div className="admin-title-list">{titles.map((item) => <article className="admin-title-item" key={item.id}><span className="admin-title-type">{item.kind === "movie" ? <Film size={16} /> : <Tv size={16} />}</span><div className="admin-title-info"><strong>{item.title.de}</strong><span>{item.title.en} · {item.year} · {item.kind === "movie" ? "Film" : "Serie"}</span><small>/title/{item.slug}</small></div><div className="admin-title-actions"><button className="admin-icon-button" title="Bearbeiten" aria-label={`${item.title.de} bearbeiten`} onClick={() => startEdit(item)}><Pencil size={16} /></button><button className="admin-icon-button admin-delete-button" title="Löschen" aria-label={`${item.title.de} löschen`} onClick={() => void remove(item)}><Trash2 size={16} /></button></div></article>)}</div> : <div className="admin-list-empty"><Clapperboard size={21} /><span>Noch keine verwalteten Titel.</span><button className="admin-quiet-button" onClick={startNew}><Plus size={15} /> Ersten Titel anlegen</button></div>}
      </section>
    </div>
  </main>;
}
