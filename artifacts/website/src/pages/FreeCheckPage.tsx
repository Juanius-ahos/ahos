import { useState, type FormEvent } from "react";
import { Arrow, PageHead, Title, WaIcon } from "../components/ui";
import { site } from "../site.config";
import { trackEvent } from "../lib/analytics";

const STEPS = [
  { name: "Send a link", body: "Your website or your Instagram. That is all we need to start." },
  { name: "A person looks at it", body: "Not a report generator. Someone on the team opens your site the way a customer would." },
  { name: "You get three things", body: `The three things costing you customers, on WhatsApp, usually within ${site.contact.replyWithin}.` },
];
const GOALS = ["Get found on Google", "Sell online", "Automate my replies", "Look more premium", "Something else"];

export default function FreeCheckPage() {
  const [v, setV] = useState({ name: "", link: "", phone: "", goal: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [url, setUrl] = useState<string | null>(null);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (v.name.trim().length < 2) next.name = "Please tell us your name.";
    if (!/^(https?:\/\/)?[\w-]+(\.[\w-]+)+|^@?[\w.]{2,}$/.test(v.link.trim())) next.link = "Add a website address or an Instagram handle we can open.";
    if (!v.goal) next.goal = "Pick the closest goal.";
    setErr(next);
    if (Object.keys(next).length) return;
    const text = [
      "Hi AHOS, I'd like the free website check.",
      `Name: ${v.name.trim()}`,
      `Website or Instagram: ${v.link.trim()}`,
      `Main goal: ${v.goal}`,
      v.phone.trim() ? `My WhatsApp: ${v.phone.trim()}` : "",
    ].filter(Boolean).join("\n");
    const href = `https://wa.me/${site.contact.phoneE164.replace("+", "")}?text=${encodeURIComponent(text)}`;
    trackEvent("free_check_submit", { where: "free_check_page", goal: v.goal });
    setUrl(href);
    window.open(href, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "Free website check" }]} title={["A free site check,", "*by a person"]}
        lead="Send us your website or Instagram link and we will tell you the 3 things costing you customers. No email form, no account, no strings." />

      <section className="sec tight on-paper" style={{ paddingTop: 0 }} aria-label="How it works">
        <div className="wrap">
          <ol className="rows" data-stagger="">
            {STEPS.map((s, i) => <li key={s.name} style={{ gridTemplateColumns: "56px minmax(0,1fr) minmax(0,1.4fr)" }}><span className="no">{String(i + 1).padStart(2, "0")}</span><h3>{s.name}</h3><p>{s.body}</p></li>)}
          </ol>
        </div>
      </section>

      <div className="dome-wrap">
        <section id="check" className="sec on-ink" data-dome="" aria-labelledby="check-title">
          <div className="wrap split">
            <div>
              <Title id="check-title" size="l" lines={["Send us", "*your link"]} />
              <p className="lead" style={{ marginTop: 22 }}>It goes straight to us on WhatsApp. A real person replies, usually within {site.contact.replyWithin}.</p>
            </div>
            {url ? (
              <div className="done" role="status">
                <Title size="s" lines={["WhatsApp is open."]} />
                <p className="lead">Press send there and we will take it from here. If nothing opened, <a href={url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>open it here</a>.</p>
              </div>
            ) : (
              <form className="form" onSubmit={submit} noValidate>
                <div className="form-row">
                  <div className="field"><label htmlFor="fc-name">Your name</label><input id="fc-name" value={v.name} onChange={set("name")} autoComplete="name" aria-invalid={!!err.name} />{err.name && <span className="err">{err.name}</span>}</div>
                  <div className="field"><label htmlFor="fc-link">Website or Instagram</label><input id="fc-link" value={v.link} onChange={set("link")} placeholder="yourshop.com or @yourshop" aria-invalid={!!err.link} />{err.link && <span className="err">{err.link}</span>}</div>
                </div>
                <div className="field"><label htmlFor="fc-phone">Your WhatsApp <span className="opt">optional</span></label><input id="fc-phone" type="tel" value={v.phone} onChange={set("phone")} autoComplete="tel" /></div>
                <fieldset className="field">
                  <legend>Your main goal</legend>
                  <div className="choices">{GOALS.map((g) => <label key={g} className="choice"><input type="radio" name="goal" value={g} checked={v.goal === g} onChange={set("goal")} /><span>{g}</span></label>)}</div>
                  {err.goal && <span className="err">{err.goal}</span>}
                </fieldset>
                <div className="acts" style={{ marginTop: 8 }}><button type="submit" className="btn" data-magnet=""><WaIcon /><span>Send it on WhatsApp</span> <Arrow /></button></div>
              </form>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
