import { Link } from "wouter";
import { Arrow, Msg, PageHead, Qa, Reply, Shot, Steps, TextLink, Title, WaButton, messageFor } from "../components/ui";
import { caseStudies, projectById, replies, services, type Service } from "../site.config";

export default function ServicePage({ s }: { s: Service }) {
  const proof = s.proofProject ? projectById(s.proofProject) : undefined;
  const cs = proof ? caseStudies.find((c) => c.project === proof.id) : undefined;
  const m = messageFor(s.slug);
  const related = services.filter((x) => x.href !== s.href).slice(0, 3);
  const words = s.h1.replace(/\.$/, "").split(" ");
  const cut = Math.max(1, words.length - 2);

  return (
    <>
      <PageHead
        crumbs={[{ name: "Home", href: "/" }, { name: "Services", href: "/services" }, { name: s.label }]}
        title={[words.slice(0, cut).join(" "), `*${words.slice(cut).join(" ")}`]}
        lead={s.lead}
        aside={m ? <div style={{ display: "grid", gap: 14, maxWidth: 420, justifySelf: "end", width: "100%" }} data-rise=""><Msg m={m} where={`service_${s.slug}`} live /><Reply text={replies[s.slug]} /></div> : undefined}
      >
        <WaButton where={`service_${s.slug}`} text={`Hi AHOS, I'd like to talk about ${s.label.toLowerCase()}.`} />
        <span className="small"><b style={{ color: "var(--fg)" }}>{s.timeline}</b></span>
      </PageHead>

      <div className="dome-wrap">
        <section className="sec on-ink" aria-label="Why it matters">
          <div className="wrap">
            <p className="t t-s" style={{ maxWidth: "24em", lineHeight: 1.1 }} data-rise="">{s.problem}</p>
          </div>
        </section>
      </div>

      <div className="dome-wrap">
        <section className="sec on-paper" aria-labelledby="offers-title">
          <div className="wrap">
            <header className="sh">
              <div><span className="kick">{s.label}</span><Title id="offers-title" size="m" lines={["What we", "*make"]} /></div>
              <p className="lead" data-rise="">Each one designed screen by screen, signed off by you, then built by the people who designed it.</p>
            </header>
            <ol className="rows" data-stagger="">
              {s.offers.map((o, i) => (
                <li key={o.name}>
                  <span className="no">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{o.name}</h3>
                  <p>{o.body}</p>
                  <span />
                  <p className="tags">{o.tags.map((t) => <span key={t}>{t}</span>)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      {proof && (
        <div className="dome-wrap">
          <section className="sec on-stone" data-look="contours" aria-labelledby="proof-title">
            <div className="wrap wk">
              {proof.shot ? <Link href={proof.caseStudy} className="wk-media" data-unmask="" tabIndex={-1} aria-hidden="true"><Shot p={proof} /></Link> : <div className="wk-media tile" aria-hidden="true"><b>{proof.name}</b></div>}
              <div data-rise="">
                <span className="kick">Case study</span>
                <h2 id="proof-title" className="t" style={{ marginTop: 14, fontSize: "clamp(34px, 3.6vw, 56px)" }}>{proof.name}</h2>
                <p className="body" style={{ marginTop: 16 }}>{proof.outcome}</p>
                {cs?.quote && <blockquote className="quote" style={{ marginTop: 28 }}><p style={{ fontSize: 24 }}>“{cs.quote.text}”</p><cite>{cs.quote.name}, {cs.quote.role}</cite></blockquote>}
                <div className="acts"><TextLink href={proof.caseStudy}>Read the case study</TextLink></div>
              </div>
            </div>
          </section>
        </div>
      )}

      <Steps id="proc-title" size="m" title={["How it", "*goes"]} lead="A free call, a fixed quote within 24 hours, designs you sign off, then the build." />

      <div className="dome-wrap">
        <section className="sec on-cream" data-dome="" aria-labelledby="faq-title">
          <div className="wrap qa-grid">
            <header>
              <Title id="faq-title" size="m" lines={["Straight", "*answers"]} />
              <p className="small" style={{ marginTop: 28 }}>Also see</p>
              <p className="tags" style={{ marginTop: 10 }}>{related.map((r) => <Link key={r.href} href={r.href}>{r.label}</Link>)}</p>
              <div className="acts"><Link href="/contact" className="lnk">Book a 30-minute call <Arrow /></Link></div>
            </header>
            <Qa items={s.faqs} openFirst />
          </div>
        </section>
      </div>
    </>
  );
}
