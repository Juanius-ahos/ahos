import { Link } from "wouter";
import { PageHead, Shot, TextLink, Title, WaButton } from "../components/ui";
import { caseStudies, projectById, type CaseStudy as CS } from "../site.config";

export default function CaseStudy({ c }: { c: CS }) {
  const p = projectById(c.project);
  const i = caseStudies.indexOf(c);
  const next = caseStudies[(i + 1) % caseStudies.length];
  const np = projectById(next.project);

  return (
    <>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "Work", href: "/work" }, { name: p.name }]} title={[p.name, `*${p.what}`]} lead={c.lead}>
        <TextLink href={p.live}>{p.liveLabel}</TextLink>
      </PageHead>

      <section className="sec tight on-paper" style={{ paddingTop: 0 }} aria-label="The project">
        <div className="wrap">
          {p.shot && <div className="cs-shot" data-unmask=""><Shot p={p} eager /></div>}
          <ul className="facts" style={{ marginTop: 48 }} data-stagger="">
            {c.facts.map(([v, l]) => <li key={l}><b>{v}</b><span>{l}</span></li>)}
            <li><b>{p.year}</b><span>{p.where}</span></li>
          </ul>
          <p className="tags" style={{ marginTop: 24 }}>{c.services.map((s) => <span key={s}>{s}</span>)}</p>
        </div>
      </section>

      <div className="dome-wrap">
        <section className="sec on-ink" data-dome="" aria-labelledby="brief-title">
          <div className="wrap cs-grid">
            <Title id="brief-title" size="m" lines={["The", "*brief"]} />
            <p className="lead" style={{ color: "var(--fg)", fontSize: "clamp(22px, 2vw, 30px)", lineHeight: 1.35 }} data-rise="">{c.title} {c.brief}</p>
          </div>
        </section>
      </div>

      <div className="dome-wrap">
        <section className="sec on-paper" data-dome="" aria-labelledby="built-title">
          <div className="wrap cs-grid">
            <Title id="built-title" size="m" lines={["What we", "*built"]} />
            <ol className="rows" data-stagger="">
              {c.built.map((b, k) => (
                <li key={b.name} style={{ gridTemplateColumns: "56px minmax(0,1fr)" }}>
                  <span className="no">{String(k + 1).padStart(2, "0")}</span>
                  <div><h3>{b.name}</h3><p style={{ marginTop: 10 }}>{b.body}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      <div className="dome-wrap">
        <section className="sec on-orange" data-dome="" aria-labelledby="now-title">
          <div className="wrap cs-grid">
            <Title id="now-title" size="m" lines={["Where it", "*is now"]} />
            <div data-rise="">
              <p className="lead" style={{ color: "var(--fg)", fontSize: "clamp(22px, 2vw, 30px)", lineHeight: 1.35 }}>{c.now}</p>
              {c.quote && <blockquote className="quote" style={{ marginTop: 48 }}><p>“{c.quote.text}”</p><cite>{c.quote.name}, {c.quote.role}</cite></blockquote>}
              <div className="acts"><WaButton where={`case_${c.slug}`}>Want one like it? Message us</WaButton></div>
            </div>
          </div>
        </section>
      </div>

      <div className="dome-wrap">
        <section className="sec tight on-paper" data-dome="" aria-label="Next case study">
          <div className="wrap">
            <span className="kick">Next case study</span>
            <Link href={`/work/${next.slug}`} style={{ display: "block", marginTop: 16 }}>
              <span className="t t-l" style={{ display: "block" }}>{np.name} ↗</span>
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
