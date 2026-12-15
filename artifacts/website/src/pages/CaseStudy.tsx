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

      {/* the project's screen stays in view while its story goes past */}
      <section className="sec on-cream" data-dome="" aria-label="The project">
        <div className="wrap story">
          <div className="story-shot">
            {p.shot ? <div className="cs-shot" data-unmask=""><Shot p={p} eager /></div> : <div className="cs-shot wk-media tile" aria-hidden="true"><b>{p.name}</b></div>}
            <p className="tags">{c.services.map((s) => <span key={s}>{s}</span>)}</p>
          </div>
          <div className="story-text">
            <div>
              <Title id="brief-title" size="m" lines={["The", "*brief"]} />
              <p className="say" data-rise="">{c.title} {c.brief}</p>
              <ul className="facts" data-stagger="">
                {c.facts.map(([v, l]) => <li key={l}><b>{v}</b><span>{l}</span></li>)}
                <li><b>{p.year}</b><span>{p.where}</span></li>
              </ul>
            </div>
            <div>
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
            <div>
              <Title id="now-title" size="m" lines={["Where it", "*is now"]} />
              <div data-rise="">
                <p className="say">{c.now}</p>
                {c.quote && <blockquote className="quote" style={{ marginTop: 40 }}><p>“{c.quote.text}”</p><cite>{c.quote.name}, {c.quote.role}</cite></blockquote>}
                <div className="acts"><WaButton where={`case_${c.slug}`}>Want one like it? Message us</WaButton></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec on-ink" data-look="contours" aria-label="Next case study">
        <div className="wrap">
          <Link href={`/work/${next.slug}`} className="next">
            <span className="kick">Next case study</span>
            <span className="t t-l">{np.name} ↗</span>
            <span className={`next-shot${np.shot ? "" : " tile"}`} data-open="" aria-hidden="true">{np.shot ? <Shot p={np} /> : <b>{np.name}</b>}</span>
          </Link>
        </div>
      </section>
    </>
  );
}
