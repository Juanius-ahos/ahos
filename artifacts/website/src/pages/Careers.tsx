import { useState } from "react";
import { Arrow, PageHead, Title } from "../components/ui";
import { careers, site } from "../site.config";

export default function Careers() {
  const [f, setF] = useState({ name: "", email: "", phone: "", role: "", message: "" });
  const [cv, setCv] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((v) => ({ ...v, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!cv) return;
    if (cv.size > 10 * 1024 * 1024) { setStatus("err"); setErr("That file is over 10 MB. Try a smaller one."); return; }
    setStatus("sending");
    try {
      const fd = new FormData();
      fd.append("access_key", site.integrations.web3formsKey);
      fd.append("subject", `Career application, ${f.name}`);
      Object.entries(f).forEach(([k, v]) => fd.append(k, v));
      fd.append("cv", cv);
      const res = await fetch(site.integrations.web3formsEndpoint, { method: "POST", body: fd });
      const json = await res.json();
      setStatus(json?.success ? "ok" : "err");
    } catch {
      setStatus("err");
    }
  }

  const [a, ...b] = careers.h1.replace(/\.$/, "").split(". ");
  return (
    <>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "Careers" }]} title={[`${a}.`, `*${b.join(". ") || "And well"}`]} lead={careers.lead}>
        <a href="#apply" className="btn solid" data-magnet=""><span>Apply</span></a>
      </PageHead>

      <div className="dome-wrap">
        <section className="sec on-ink" data-dome="" aria-labelledby="val-title">
          <div className="wrap">
            <header className="sh"><div><Title id="val-title" size="l" lines={["No ladders.", "*Good work"]} /></div></header>
            <ol className="rows" data-stagger="">
              {careers.values.map((v, i) => <li key={v.name} style={{ gridTemplateColumns: "56px minmax(0,1fr) minmax(0,1.4fr)" }}><span className="no">{String(i + 1).padStart(2, "0")}</span><h3>{v.name}</h3><p>{v.body}</p></li>)}
            </ol>
          </div>
        </section>
      </div>

      <div className="dome-wrap">
        <section className="sec on-stone" data-dome="" aria-labelledby="roles-title">
          <div className="wrap">
            <header className="sh"><div><Title id="roles-title" size="m" lines={["Always", "*open to"]} /></div><p className="lead" data-rise="">No fixed openings. If you are very good at one of these, we want to hear from you.</p></header>
            <ul className="rows" data-stagger="">
              {careers.roles.map((r, i) => <li key={r.name} style={{ gridTemplateColumns: "56px minmax(0,1fr) minmax(0,1fr)" }}><span className="no">{String(i + 1).padStart(2, "0")}</span><h3>{r.name}</h3><p>{r.stack}</p></li>)}
            </ul>
          </div>
        </section>
      </div>

      <div className="dome-wrap">
        <section id="apply" className="sec on-paper" data-dome="" aria-labelledby="apply-title">
          <div className="wrap split">
            <div>
              <Title id="apply-title" size="m" lines={["Show us what", "*you shipped"]} />
              <p className="lead" style={{ marginTop: 20 }}>Send your work, not a template CV. Links to live things beat adjectives.</p>
            </div>
            {status === "ok" ? (
              <div className="done" role="status"><Title size="s" lines={["Application sent."]} /><p className="lead">Thanks{f.name ? `, ${f.name.split(" ")[0]}` : ""}. If there is a fit, we will be in touch.</p></div>
            ) : (
              <form className="form" onSubmit={submit}>
                <div className="form-row">
                  <div className="field"><label htmlFor="c-name">Your name</label><input id="c-name" required value={f.name} onChange={set("name")} autoComplete="name" /></div>
                  <div className="field"><label htmlFor="c-email">Email</label><input id="c-email" type="email" required value={f.email} onChange={set("email")} autoComplete="email" /></div>
                </div>
                <div className="form-row">
                  <div className="field"><label htmlFor="c-phone">Phone <span className="opt">optional</span></label><input id="c-phone" type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" /></div>
                  <div className="field"><label htmlFor="c-role">Role <span className="opt">optional</span></label><input id="c-role" value={f.role} onChange={set("role")} list="c-roles" /><datalist id="c-roles">{careers.roles.map((r) => <option key={r.name} value={r.name} />)}</datalist></div>
                </div>
                <div className="field"><label htmlFor="c-msg">About you and what you have shipped <span className="opt">optional</span></label><textarea id="c-msg" rows={4} value={f.message} onChange={set("message")} /></div>
                <div className="field"><label htmlFor="c-cv">CV or portfolio <span className="opt">PDF, Word or image, up to 10 MB</span></label><input id="c-cv" type="file" required accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={(e) => setCv(e.target.files?.[0] ?? null)} /></div>
                <div className="acts" style={{ marginTop: 8 }}><button type="submit" className="btn" disabled={status === "sending" || !cv}>{status === "sending" ? "Sending" : <>Send application <Arrow /></>}</button></div>
                {status === "err" && <p className="err" role="alert">{err || `That did not go through. Email ${site.contact.email} instead.`}</p>}
              </form>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
