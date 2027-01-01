"use client";

import { useState, type FormEvent } from "react";
import { Clapperboard, LockKeyhole } from "lucide-react";

export default function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Anmeldung fehlgeschlagen.");
      window.location.assign("/admin");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Anmeldung fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="admin-auth-page">
    <a className="admin-brand" href="/" aria-label="Zur CINERA Startseite"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span><span className="brand-word">CINERA</span></a>
    <form className="admin-auth-card" onSubmit={submit}>
      <span className="admin-auth-icon"><LockKeyhole size={21} /></span>
      <p className="admin-eyebrow">CINERA BACKSTAGE</p>
      <h1>Admin-Anmeldung</h1>
      <p className="admin-subtitle">Melde dich an, um den Katalog zu verwalten.</p>
      <label htmlFor="admin-email">E-Mail</label>
      <input id="admin-email" type="email" autoComplete="username" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
      <label htmlFor="admin-password">Passwort</label>
      <input id="admin-password" type="password" autoComplete="current-password" required maxLength={1024} value={password} onChange={(event) => setPassword(event.target.value)} />
      {error && <p className="admin-error" role="alert">{error}</p>}
      <button className="admin-primary-button" type="submit" disabled={busy}><Clapperboard size={16} />{busy ? "Anmeldung läuft …" : "Anmelden"}</button>
    </form>
    <a className="admin-back-link" href="/">Zurück zu CINERA</a>
  </main>;
}
