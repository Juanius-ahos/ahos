import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import { Link } from "wouter";
import { asset, leadMessages, services, site, type LeadMessage, type Project, type QA, process } from "../site.config";
import { trackEvent } from "../lib/analytics";

/* ---------- icons ---------- */

export function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z" /></svg>
  );
}

export function Arrow() {
  return <svg viewBox="0 0 34 14" aria-hidden="true"><path d="M0 7h31M25 1l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>;
}

const ib = { viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const ICONS: Record<string, ReactElement> = {
  "web-development": (<><rect x="3.5" y="6" width="25" height="20" rx="3" /><path d="M3.5 11.5h25M9 17h8M9 21h13" /></>),
  "ecommerce-development": (<><path d="M6.5 10h19l-1.4 15a2 2 0 0 1-2 1.8H9.9a2 2 0 0 1-2-1.8L6.5 10Z" /><path d="M11.5 13V9.5a4.5 4.5 0 0 1 9 0V13" /></>),
  "mobile-app-development": (<><rect x="9" y="3.5" width="14" height="25" rx="3.2" /><path d="M14 7h4" /></>),
  "custom-software": (<><rect x="3.5" y="5.5" width="25" height="21" rx="3" /><path d="m10 13 4 3.5-4 3.5M17 21h6" /></>),
  "ai-development": (<><path d="M5 8.5A3.5 3.5 0 0 1 8.5 5h15A3.5 3.5 0 0 1 27 8.5v10a3.5 3.5 0 0 1-3.5 3.5H15l-5.5 4.5V22H8.5A3.5 3.5 0 0 1 5 18.5v-10Z" /><path d="M16 9.5v7M12.5 13h7" /></>),
  "ui-ux-design": (<><path d="M5 27l3-9 12-12 6 6-12 12-9 3Z" /><path d="m16 10 6 6M8 18l6 6" /></>),
  web3: (<><path d="M16 3.5 27 9.8v12.4L16 28.5 5 22.2V9.8L16 3.5Z" /><path d="M5 9.8 16 16l11-6.2M16 16v12.5" /></>),
};
export function Icon({ name }: { name: string }) {
  return <svg {...ib}>{ICONS[name] ?? ICONS["web-development"]}</svg>;
}

/* ---------- type ---------- */

/**
 * A title in lines. A line written as "*text" gets the tilted highlight.
 * data-split lets the motion layer slide each line up out of a mask.
 */
export function Title({ lines, as: Tag = "h2", size = "l", id, className = "" }: { lines: string[]; as?: "h1" | "h2" | "h3"; size?: "xl" | "l" | "m" | "s"; id?: string; className?: string }) {
  return (
    <Tag id={id} className={`t t-${size} ${className}`} data-split="">
      {lines.map((l, i) => l.startsWith("*")
        ? <span key={i} className="ln"><span className="hl" data-hl="">{l.slice(1)}</span></span>
        : <span key={i} className="ln">{l}</span>)}
    </Tag>
  );
}

export const Kicker = ({ children }: { children: ReactNode }) => <span className="kick">{children}</span>;

/* ---------- buttons ---------- */

/** The main action everywhere: a WhatsApp message to the studio, with a ready-written first line. */
export function WaButton({ children = "Message us on WhatsApp", text, where, size, className = "" }: { children?: ReactNode; text?: string; where: string; size?: "sm"; className?: string }) {
  const href = text ? `${site.contact.whatsapp}?text=${encodeURIComponent(text)}` : site.contact.whatsappHello;
  return (
    <a className={`btn ${size ?? ""} ${className}`} href={href} target="_blank" rel="noopener noreferrer" data-roll="" data-magnet="" onClick={() => trackEvent("whatsapp_click", { where })}>
      <WaIcon /><span className="lbl">{children}</span>
    </a>
  );
}

export function LinkBtn({ href, children, ghost }: { href: string; children: ReactNode; ghost?: boolean }) {
  return <Link href={href} className={`btn ${ghost ? "ghost" : "solid"}`} data-roll="" data-magnet=""><span className="lbl">{children}</span></Link>;
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  const ext = /^https?:/.test(href);
  return ext
    ? <a className="lnk" href={href} target="_blank" rel="noopener noreferrer">{children} <Arrow /></a>
    : <Link className="lnk" href={href}>{children} <Arrow /></Link>;
}

/* ---------- chips and messages ---------- */

export function Chip({ label, s, button, k }: { label: string; s: string; button?: boolean; k?: number }) {
  const inner = <><span className="fill" /><span className="pip" /><span className="lbl">{label}</span></>;
  return button
    ? <button type="button" className="chip" data-s={s} data-k={k}>{inner}</button>
    : <span className="chip" data-s={s}>{inner}</span>;
}

export const serviceShort = (slug: string) => services.find((x) => x.slug === slug)?.short ?? "";

export function waText(t: string) {
  return `${site.contact.whatsapp}?text=${encodeURIComponent(t)}`;
}

/** A message a visitor might send. Tapping it opens WhatsApp with it typed. */
export function Msg({ m, where, live }: { m: LeadMessage; where: string; live?: boolean }) {
  return (
    <a className={`msg${live ? " live" : ""}`} href={waText(m.t)} target="_blank" rel="noopener noreferrer" data-s={m.s} onClick={() => trackEvent("whatsapp_click", { where, message: m.s })}>
      <span className="card">
        <span className="top"><span className="tag"><em>{m.who}</em><span className="svc">{serviceShort(m.s)}</span></span><span className="time">now</span></span>
        <span className="p">{m.t}</span>
        <span className="gloss" data-g={`→ ${m.g}`}>→ {m.g}</span>
        <span className="send">Tap to send ↗</span>
      </span>
    </a>
  );
}

export function Reply({ text }: { text: string }) {
  return (
    <div className="reply">
      <div className="who"><span className="dot"><svg viewBox="285 2 175 198" aria-hidden="true"><polygon points="293,10 385,10 385,52 334,52" fill="currentColor" /><polygon points="392,11 434,52 434,151 392,110" fill="currentColor" /><polygon points="359,149 409,149 451,192 359,192" fill="currentColor" /><polygon points="310,51 353,93 353,191 310,149" fill="currentColor" /></svg></span><span>AHOS</span><span>replied</span></div>
      <p>{text}</p>
    </div>
  );
}

export const messageFor = (slug: string) => leadMessages.find((m) => m.s === slug);

/* ---------- page header ---------- */

export function Crumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="crumbs">
        {items.map((c) => <li key={c.name}>{c.href ? <Link href={c.href}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}</li>)}
      </ol>
    </nav>
  );
}

export function PageHead({ crumbs, title, lead, aside, children, tone = "on-paper" }: { crumbs: { name: string; href?: string }[]; title: string[]; lead?: ReactNode; aside?: ReactNode; children?: ReactNode; tone?: string }) {
  return (
    <section className={`ph ${tone}`}>
      <div className="wrap">
        <Crumbs items={crumbs} />
        <div className={`ph-grid${aside ? "" : " solo"}`}>
          <div>
            <Title as="h1" size="l" lines={title} />
            {lead && <p className="lead" data-rise="">{lead}</p>}
            {children && <div className="acts" data-rise="">{children}</div>}
          </div>
          {aside}
        </div>
      </div>
    </section>
  );
}

/* ---------- media ---------- */

export function Shot({ p, eager, small }: { p: Project; eager?: boolean; small?: boolean }) {
  if (!p.shot) return null;
  return (
    <img src={asset(`/work/d-${p.shot}${small ? "-880" : ""}.webp`)} srcSet={`${asset(`/work/d-${p.shot}-880.webp`)} 880w, ${asset(`/work/d-${p.shot}.webp`)} 1440w`}
      sizes="(max-width: 860px) 92vw, 56vw" width={1440} height={900} alt={`${p.name}, the ${p.what.toLowerCase()} we built`} loading={eager ? "eager" : "lazy"} decoding="async" />
  );
}

/* ---------- questions ---------- */

export function Qa({ items, openFirst }: { items: QA[]; openFirst?: boolean }) {
  return (
    <div className="qa">
      {items.map((f, i) => (
        <details key={f.q} open={openFirst && i === 0}>
          <summary>{f.q}<i aria-hidden="true" /></summary>
          <p className="a">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/* ---------- the five steps: a line draws down the page, lighting each step and naming its moment ---------- */

export function Steps({ id, kick, title, lead, size = "l" }: { id: string; kick?: string; title: string[]; lead: ReactNode; size?: "l" | "m" }) {
  return (
    <section className="sec on-orange" data-dome="" id="how" aria-labelledby={id}>
      <div className="wrap steps" data-steps="">
        <header>
          {kick && <span className="kick">{kick}</span>}
          <Title id={id} size={size} lines={title} />
          <p className="lead" data-rise="">{lead}</p>
          <p className="steps-now" aria-hidden="true" data-steps-now="">{process[0].time}</p>
        </header>
        <ol>
          <i className="steps-line" aria-hidden="true" data-steps-line="" />
          {process.map((s, i) => (
            <li key={s.name} data-step={s.time}>
              <span className="dot" aria-hidden="true">{i + 1}</span>
              <h3>{s.name}</h3>
              <p>{s.body}</p>
              <span className="when">{s.time}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Beirut clock ---------- */

export function useBeirut() {
  const [s, set] = useState<{ time: string; atDesk: boolean } | null>(null);
  useEffect(() => {
    const read = () => {
      const d = new Date();
      const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: site.contact.timeZone }).format(d);
      const h = +new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: site.contact.timeZone }).format(d);
      set({ time, atDesk: h >= site.contact.deskHours[0] && h < site.contact.deskHours[1] });
    };
    read();
    const id = setInterval(read, 20000);
    return () => clearInterval(id);
  }, []);
  return s;
}

