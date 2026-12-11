import { useState } from "react";
import { Link } from "wouter";
import { Logo, Mark } from "./Mark";
import { WaIcon, useBeirut } from "./ui";
import { nav, services, site } from "../site.config";
import { trackEvent } from "../lib/analytics";

/** The three languages we work in. The headline word cycles through them (motion layer). */
export const FOOT_LANGS = [
  { l: "en", word: "English", hello: "Hi AHOS, " },
  { l: "ar", word: "العربية", hello: "مرحبا AHOS، " },
  { l: "fr", word: "Français", hello: "Bonjour AHOS, " },
];

/**
 * The last message. Every page ends here: write to us in your language, and what you type
 * opens in WhatsApp, ready to send. It rises as a dome over the section above it.
 */
export function Footer() {
  const [text, setText] = useState("Hi AHOS, ");
  const clock = useBeirut();
  const ig = site.socials;

  function send(e: React.FormEvent) {
    e.preventDefault();
    const t = text.trim() || "Hi AHOS";
    trackEvent("whatsapp_click", { where: "footer_compose" });
    window.open(`${site.contact.whatsapp}?text=${encodeURIComponent(t)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="dome-wrap" data-under="">
      <footer className="foot on-ink" data-dome="" aria-labelledby="ft-title">
        <div className="wrap">
          <span className="kick">Contact</span>
          <h2 id="ft-title" className="t" data-split="">
            <span className="ln">Write to us in</span>
            <span className="ln"><span className="hl word" data-hl="" data-foot-word=""><i lang="en">English</i></span></span>
          </h2>
          <p className="lead">
            Type it here and it opens in WhatsApp, ready to send. A real person replies within {site.contact.replyWithin}.
            {clock && <> It is {clock.time} in Beirut{clock.atDesk ? ", and we are at our desks." : ", so expect us first thing in the morning."}</>}
          </p>
          <form className="compose" onSubmit={send} data-compose="">
            <span className="to"><Mark /><span>To AHOS</span></span>
            <label className="sr" htmlFor="ft-msg">Your message to AHOS</label>
            <input id="ft-msg" name="text" type="text" dir="auto" autoComplete="off" spellCheck={false} enterKeyHint="send" value={text} onChange={(e) => setText(e.target.value)} />
            <button className="btn" type="submit" data-magnet=""><WaIcon /><span>Send it</span></button>
          </form>

          <div className="ft-grid">
            <div className="ft-col">
              <h3>Write</h3>
              <a href={site.contact.whatsappHello} target="_blank" rel="noopener noreferrer" data-roll="" onClick={() => trackEvent("whatsapp_click", { where: "footer" })}><small>WhatsApp</small><span className="lbl">{site.contact.phone}</span></a>
              <a href={`mailto:${site.contact.email}`} data-roll="" onClick={() => trackEvent("email_click", { where: "footer" })}><small>Email</small><span className="lbl">{site.contact.email}</span></a>
            </div>
            <div className="ft-col">
              <h3>Services</h3>
              {services.slice(0, 5).map((s) => <Link key={s.href} href={s.href} data-roll="">{s.short}</Link>)}
            </div>
            <div className="ft-col">
              <h3>Studio</h3>
              {nav.filter((n) => !n.href.startsWith("/#")).map((n) => <Link key={n.href} href={n.href} data-roll="">{n.label}</Link>)}
              <Link href="/pricing" data-roll="">Pricing</Link>
              <Link href="/careers" data-roll="">Careers</Link>
            </div>
            <div className="ft-col">
              <h3>Follow</h3>
              {ig.map((s) => <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" data-roll="">{s.label}</a>)}
              <Link href="/free-website-check" data-roll="">Free site check</Link>
            </div>
          </div>

          <div className="ft-base">
            <Logo />
            <span>© {new Date().getFullYear()} {site.legalName}. {site.address.city}, {site.address.countryName}. {site.warranty}.</span>
            <a className="ft-top" href="#top" data-to-top=""><span>Back to top</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 11V1M1.5 5.5 6 1l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg></a>
          </div>
        </div>
      </footer>
    </div>
  );
}

