import { Link } from "wouter";
import { Arrow, Icon, PageHead, Title, WaButton, fromPrice } from "../components/ui";
import { outcomes, pricing, serviceBySlug, services } from "../site.config";

export default function Services() {
  return (
    <>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "Services" }]} title={["Everything we", "*design and build"]}
        lead="Seven services, one team. Each one starts with a free 30-minute call and a fixed price in writing.">
        <WaButton where="services_head" />
      </PageHead>

      <section className="sec tight on-paper" style={{ paddingTop: 0 }} aria-label="Services">
        <div className="wrap">
          <ol className="rows" data-stagger="">
            {services.map((s, i) => (
              <li key={s.slug}>
                <span className="no">{String(i + 1).padStart(2, "0")}</span>
                <h3><Link href={s.href}>{s.label}</Link></h3>
                <p>{s.blurb}</p>
                <span className="when"><Link href={s.href}>{fromPrice(s.from)} <Arrow /></Link></span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="dome-wrap">
        <section className="sec on-ink" data-dome="" aria-labelledby="out-title">
          <div className="wrap">
            <header className="sh">
              <div><span className="kick">Or start from what you need</span><Title id="out-title" size="l" lines={["Four", "*outcomes"]} /></div>
              <p className="lead" data-rise="">{pricing.promise}</p>
            </header>
            <div className="prices" data-stagger="">
              {outcomes.map((o) => {
                const s = serviceBySlug(o.service)!;
                return (
                  <Link key={o.id} href={s.href} className="price">
                    <span className="k" style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ width: 26, height: 26 }}><Icon name={s.slug} /></span>{s.short}</span>
                    <b style={{ fontSize: 28 }}>{o.title}</b>
                    <span>{o.body}</span>
                    <ul style={{ listStyle: "none", display: "grid", gap: 6, fontFamily: "var(--mono)", fontSize: 13 }}>
                      {o.included.map((x) => <li key={x}>+ {x}</li>)}
                    </ul>
                    <span className="lnk">{fromPrice(s.from)}, {s.timeline.toLowerCase()} <Arrow /></span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
