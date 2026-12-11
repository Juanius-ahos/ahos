import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Logo } from "./Mark";
import { WaButton } from "./ui";
import { nav } from "../site.config";

/**
 * Fixed nav. It takes the colours of the section under it (the motion layer copies that section's
 * theme class onto it) and turns solid once the page has scrolled.
 */
export function Nav() {
  const [loc] = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [loc]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  const current = (m: string) => (m.startsWith("/#") ? false : loc === m || loc.startsWith(m + "/"));

  return (
    <>
      <header className="nav on-paper" data-nav="">
        <Link href="/" className="brand" aria-label="AHOS, home"><Logo /><small>Beirut studio</small></Link>
        <nav className="links" aria-label="Main">
          {nav.map((n) => <Link key={n.href} href={n.href} data-roll="" aria-current={current(n.match) ? "page" : undefined}>{n.label}</Link>)}
        </nav>
        <WaButton where="nav" size="sm">WhatsApp</WaButton>
        <button type="button" className="btn sm ghost menu" aria-expanded={open} aria-controls="sheet" onClick={() => setOpen((v) => !v)}>{open ? "Close" : "Menu"}</button>
      </header>
      {open && (
        <div id="sheet" className="sheet on-ink">
          <Link href="/" className="big">Home</Link>
          {nav.map((n) => <Link key={n.href} href={n.href} className="big">{n.label}</Link>)}
          <Link href="/contact" className="big">Contact</Link>
          <WaButton where="menu" />
        </div>
      )}
    </>
  );
}
