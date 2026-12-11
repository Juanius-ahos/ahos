import { Link } from "wouter";
import { Arrow, PageHead, Qa, Title, WaButton } from "../components/ui";
import { pricing, services } from "../site.config";

export default function Pricing() {
  return (
    <>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "Pricing" }]} title={["Fixed quotes.", "*No meter"]} lead={pricing.promise}>
        <WaButton where="pricing_head" text="Hi AHOS, I'd like a quote." >Ask for a quote on WhatsApp</WaButton>
      </PageHead>

      <section className="sec tight on-paper" style={{ paddingTop: 0 }} aria-label="Start-from prices">
        <div className="wrap prices" data-stagger="">
          {services.map((s) => (
            <Link key={s.slug} href={s.href} className="price">
              <span className="k">{s.label}</span>
              <b>${s.from.toLocaleString("en-US")}+</b>
              <span>{s.blurb}</span>
              <span className="lnk">{s.timeline} <Arrow /></span>
            </Link>
          ))}
        </div>
      </section>

      <div className="dome-wrap">
        <section className="sec on-ink" data-dome="" aria-labelledby="inc-title">
          <div className="wrap">
            <header className="sh"><div><Title id="inc-title" size="l" lines={["In every", "*project"]} /></div></header>
            <ol className="rows" data-stagger="">
              {pricing.included.map((x, i) => (
                <li key={x.name} style={{ gridTemplateColumns: "56px minmax(0,1fr) minmax(0,1.4fr)" }}><span className="no">{String(i + 1).padStart(2, "0")}</span><h3>{x.name}</h3><p>{x.body}</p></li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      <div className="dome-wrap">
        <section className="sec on-paper" data-dome="" aria-labelledby="pq-title">
          <div className="wrap qa-grid">
            <header><Title id="pq-title" size="m" lines={["About", "*the price"]} /></header>
            <Qa items={pricing.faqs} openFirst />
          </div>
        </section>
      </div>
    </>
  );
}
