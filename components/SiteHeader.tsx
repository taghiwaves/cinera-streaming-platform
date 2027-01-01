"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, UserRound, ChevronDown, X, Clapperboard, House, Bookmark, Tv } from "lucide-react";
import type { Language } from "@/data/catalog";
import type { Messages } from "@/lib/i18n";

type SiteHeaderProps = {
  language: Language;
  onLanguageChange: (language: Language) => void;
  onSearch: (query: string) => void;
  t: Messages;
};

export default function SiteHeader({ language, onLanguageChange, onSearch, t }: SiteHeaderProps) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(pathname === "/search");
  const [profileOpen, setProfileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const firstPathRef = useRef(true);

  useEffect(() => {
    if (firstPathRef.current) {
      firstPathRef.current = false;
      if (pathname === "/search") setQuery(new URLSearchParams(window.location.search).get("q") ?? "");
    }
    if (pathname === "/search") setSearchOpen(true);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = (event.currentTarget.querySelector("input")?.value ?? query).trim();
    setQuery(value);
    onSearch(value);
    setSearchOpen(true);
  }

  const links = [
    { href: "/", label: t.navHome, icon: House },
    { href: "/movies", label: t.navMovies, icon: Clapperboard },
    { href: "/series", label: t.navShows, icon: Tv },
    { href: "/my-list", label: t.navList, icon: Bookmark },
  ];

  return (
    <>
      <header className="site-header">
        <div className="nav-inner">
          <Link className="brand" href="/" aria-label={t.brandHome}>
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span className="brand-word">CINERA</span>
          </Link>
          <nav className="main-nav" aria-label={t.mainNavigation}>
            {links.map(({ href, label }) => (
              <Link key={href} href={href} className={`nav-link ${pathname === href || (href === "/" && pathname.startsWith("/title/")) ? "active" : ""}`}>{label}</Link>
            ))}
          </nav>
          <div className="nav-actions">
            <form className={`search-box ${searchOpen ? "search-box-open" : ""}`} onSubmit={submitSearch}>
              <button type={searchOpen ? "submit" : "button"} className="icon-button search-trigger" aria-label={t.searchAction} onClick={() => !searchOpen && setSearchOpen(true)}><Search size={19} /></button>
              {searchOpen && <input ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.searchPlaceholder} aria-label={t.searchPlaceholder} onKeyDown={(event) => event.key === "Escape" && setSearchOpen(false)} />}
              {searchOpen && <button type="button" className="icon-button search-close" aria-label={t.close} onClick={() => setSearchOpen(false)}><X size={16} /></button>}
            </form>
            <label className="language-control">
              <span className="sr-only">{t.languages}</span>
              <select aria-label={t.languages} value={language} onChange={(event) => onLanguageChange(event.target.value as Language)}>
                <option value="en">EN</option>
                <option value="de">DE</option>
              </select>
            </label>
            <div className="profile-wrap">
              <button className="profile-button" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} aria-label={t.profile}>
                <span className="avatar"><UserRound size={16} /></span><ChevronDown size={14} className={profileOpen ? "chevron-up" : ""} />
              </button>
              {profileOpen && <div className="profile-menu"><div className="profile-menu-heading"><span className="avatar"><UserRound size={16} /></span><div><strong>{t.guest}</strong><small>{t.memberLabel}</small></div></div><div className="profile-menu-note">{t.accountUnavailable}</div></div>}
            </div>
          </div>
        </div>
      </header>
      <nav className="mobile-nav" aria-label={t.mobileNavigation}>
        {links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`mobile-nav-link ${pathname === href ? "active" : ""}`} aria-label={label}><Icon size={19} /><span>{label}</span></Link>)}
      </nav>
      {profileOpen && <button className="dismiss-layer" aria-label={t.close} onClick={() => setProfileOpen(false)} />}
    </>
  );
}
