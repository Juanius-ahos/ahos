import { Link } from "wouter";
import { PageHead, Shot, TextLink, Title, WaButton } from "../components/ui";
import { alsoBuilt, caseStudies, projects } from "../site.config";

export default function Work() {
  return (
    <>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "Work" }]} title={["Work with", "*real owners"]}
        lead="Every project here is live, or handed over and ready to be. Each has a case study: what we were asked, what we built, and where it is now.">
        <WaButton where="work_head" />
      </PageHead>
      <div className="dome-wrap">
        <section className="sec on-ink" data-dome="" aria-label="Case studies">
          <div className="wrap work-list">
            {projects.map((p) => {
              const cs = caseStudies.find((c) => c.project === p.id);
              return (
                <article key={p.id} className="wk">
                  <Link href={p.caseStudy} className={`wk-media${p.shot ? "" : " tile"}`} data-unmask="" tabIndex={-1} aria-hidden="true">
                    {p.shot ? <Shot p={p} /> : <b>{p.name}</b>}
                  </Link>
                  <div data-rise="">
                    <p className="wk-meta"><span>{p.what}</span><span>{p.where}</span><span>{p.year}</span></p>
                    <h2 className="t" style={{ marginTop: 14, fontSize: "clamp(34px, 3.6vw, 56px)" }}><Link href={p.caseStudy}>{p.name}</Link></h2>
                    <p className="body" style={{ marginTop: 16 }}>{p.outcome}</p>
                    {cs && <p className="tags" style={{ marginTop: 18 }}>{cs.services.map((s) => <span key={s}>{s}</span>)}</p>}
                    <div className="acts">
                      <TextLink href={p.caseStudy}>Read the case study</TextLink>
                      <TextLink href={p.live}>{p.liveLabel}</TextLink>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
      {alsoBuilt.length > 0 && (
        <div className="dome-wrap">
          <section className="sec tight on-paper" data-dome="" aria-labelledby="also-title">
            <div className="wrap">
              <Title id="also-title" size="s" lines={["Also built"]} />
              <p className="tags" style={{ marginTop: 20 }}>{alsoBuilt.map((a) => <a key={a.href} href={a.href} target="_blank" rel="noopener noreferrer">{a.name} ↗</a>)}</p>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
