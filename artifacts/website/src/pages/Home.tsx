import { Link } from "wouter";
import { FxLayer } from "../components/fx/FxLayer";
import { Arrow, Chip, Icon, Msg, Qa, Reply, Shot, TextLink, Title, WaButton, messageFor } from "../components/ui";
import { asset, caseStudies, homeFaq, leadMessages, pricing, process, projectById, projects, replies, services, site } from "../site.config";

/** The word at the end of the headline. Each one is a kind of business we have built for. */
const WORDS = ["Shop", "Clinic", "Garage", "Restaurant", "Startup", "Store", "Brand"];
const HERO_SHOTS = ["threads", "interpreter", "issam"];
/** Each service's name on the street, in two lines: the second one gets the highlight. */
const STREET: Record<string, string[]> = {
  "web-development": ["Websites", "*that sell"],
  "ecommerce-development": ["Online", "*stores"],
  "mobile-app-development": ["Mobile", "*apps"],
  "custom-software": ["Custom", "*software"],
  "ai-development": ["AI and", "*automation"],
  "ui-ux-design": ["Interface", "*and brand"],
  web3: ["Web3 and", "*blockchain"],
};

export default function Home() {
  const flagships = projects.filter((p) => p.flagship);
  const rest = projects.filter((p) => !p.flagship);

  return (
    <>
      {/* ---------- 1. the first screen: a headline, and messages you can send as they are ---------- */}
      <section className="hero on-paper fx-host" data-hero="" aria-labelledby="hero-title">
        <FxLayer kind="glyph" haze={0.22} />
        <div className="wrap hero-grid">
          <div>
            <h1 id="hero-title" className="t" data-split="" data-intro="">
              <span className="ln">Sites that</span>
              <span className="ln">sell for your</span>
              <span className="ln"><span className="hl or word" data-hl="" data-hero-word="" data-words={JSON.stringify(WORDS)}><i>{WORDS[0]}</i></span>.</span>
            </h1>
            <p className="lead">
              Websites, online stores, apps and AI assistants, designed and built by one team in Beirut.
              A fixed quote in writing, and you own the code.
            </p>
            <div className="acts">
              <WaButton where="hero" />
              <span className="hint">or tap a message to send it <Arrow /></span>
            </div>
          </div>
          <div className="hero-side">
            <div className="screens" aria-hidden="true">
              {HERO_SHOTS.map((s) => (
                <figure key={s}><img src={asset(`/work/h-${s}-640.webp`)} width={640} height={400} alt="" decoding="async" /></figure>
              ))}
            </div>
            <div className="inbox" data-inbox="" data-intro="" aria-label="Example messages. Tap one to send it to us on WhatsApp">
              {leadMessages.map((m, i) => <Msg key={i} m={m} where="hero_inbox" live={i === 2} />)}
            </div>
          </div>
        </div>
        <svg className="wires" aria-hidden="true"><path data-wire="" d="M0,0" /></svg>
        <i className="spark" data-spark="" aria-hidden="true" />
        <div className="wrap hero-foot">
          <div>
            <span className="kick">What we build</span>
            <div className="chips" data-chips="">
              {services.map((s) => <Chip key={s.slug} s={s.slug} label={s.short} />)}
            </div>
          </div>
          <ul className="proof" aria-label="In short">
            {site.proof.slice(0, 3).map((p) => <li key={p.label} style={{ listStyle: "none" }}><b>{p.value}</b><span>{p.label}</span></li>)}
          </ul>
        </div>
      </section>

      {/* ---------- 2. the services street: each service, the message that starts it and our reply ---------- */}
      <section className="street on-stone" data-street="" data-own-title="" id="services" aria-labelledby="street-title">
        <div className="street-head">
          <span className="kick street-kick">What we build</span>
          <b className="street-no"><i data-street-no="" style={{ fontStyle: "normal" }}>01</i> <span>/ {String(services.length).padStart(2, "0")}</span></b>
          <div className="chips" role="group" aria-label="Jump to a service">
            {services.map((s, k) => <Chip key={s.slug} s={s.slug} label={s.short} button k={k} />)}
          </div>
        </div>
        <div className="street-track">
          <div className="street-intro">
            <Title id="street-title" size="xl" lines={["What we", "*Build"]} />
            <p className="lead">Each of these starts with one WhatsApp message. Here is the kind we get, and what we say back.</p>
            <p className="hint">Keep scrolling <Arrow /></p>
          </div>
          {services.map((s) => {
            const proof = s.proofProject ? projectById(s.proofProject) : undefined;
            const m = messageFor(s.slug);
            return (
              <article key={s.slug} className="sv" aria-labelledby={`sv-${s.slug}`}>
                <Title as="h3" id={`sv-${s.slug}`} size="s" lines={STREET[s.slug] ?? [s.label]} />
                <p className="meta"><b>From ${s.from.toLocaleString("en-US")}</b><span>{s.timeline}</span><span>{s.blurb}</span></p>
                {proof?.shot
                  ? <Link href={proof.caseStudy} className="ph" aria-label={`${proof.name} case study`}><img src={asset(`/work/d-${proof.shot}-880.webp`)} width={880} height={550} alt="" loading="lazy" decoding="async" /><span className="place">{proof.name}<br /><small>{proof.where}</small></span></Link>
                  : <div className="ph tile" aria-hidden="true"><Icon name={s.slug} /></div>}
                <div className="talk">
                  {m && <Msg m={m} where={`street_${s.slug}`} />}
                  <Reply text={replies[s.slug]} />
                </div>
                <div className="go"><TextLink href={s.href}>{s.label}, in full</TextLink></div>
              </article>
            );
          })}
          <div className="street-outro">
            <Title size="l" lines={["One message", "*Starts it"]} />
            <div className="acts"><WaButton where="street_outro" /></div>
          </div>
        </div>
      </section>

      {/* ---------- 3. the work ---------- */}
      <div className="dome-wrap">
        <section className="sec on-ink" data-dome="" id="work" aria-labelledby="work-title">
          <div className="wrap">
            <header className="sh">
              <div><span className="kick">Selected work</span><Title id="work-title" size="l" lines={["Work that", "*Ships"]} /></div>
              <p className="lead" data-rise="">Live sites with real owners. Each one has a case study: what we were asked, what we built and where it is now.</p>
            </header>
            <div className="work-list">
              {flagships.map((p) => {
                const cs = caseStudies.find((c) => c.project === p.id);
                return (
                  <article key={p.id} className="wk">
                    <Link href={p.caseStudy} className="wk-media" data-unmask="" tabIndex={-1} aria-hidden="true"><Shot p={p} /></Link>
                    <div data-rise="">
                      <p className="wk-meta"><span>{p.what}</span><span>{p.where}</span><span>{p.year}</span></p>
                      <h3 className="t"><Link href={p.caseStudy}>{p.name}</Link></h3>
                      <p className="body">{cs?.story?.problem ?? p.outcome}</p>
                      <div className="acts">
                        <TextLink href={p.caseStudy}>Read the case study</TextLink>
                        <TextLink href={p.live}>{p.liveLabel}</TextLink>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <ul className="rows" style={{ marginTop: "clamp(64px, 8vw, 110px)" }} data-stagger="">
              {rest.map((p, i) => (
                <li key={p.id}>
                  <span className="no">{String(flagships.length + i + 1).padStart(2, "0")}</span>
                  <h3><Link href={p.caseStudy}>{p.name}</Link></h3>
                  <p>{p.outcome}</p>
                  <span className="when"><Link href={p.caseStudy}>Case study ↗</Link></span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* ---------- 4. how it goes, and what it costs ---------- */}
      <div className="dome-wrap">
        <section className="sec on-orange" data-dome="" id="how" aria-labelledby="how-title">
          <div className="wrap">
            <header className="sh">
              <div><span className="kick">How we work</span><Title id="how-title" size="l" lines={["Five steps.", "*One price"]} /></div>
              <p className="lead" data-rise="">{pricing.promise}</p>
            </header>
            <ol className="rows" data-stagger="">
              {process.map((s, i) => (
                <li key={s.name}>
                  <span className="no">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{s.name}</h3>
                  <p>{s.body}</p>
                  <span className="when">{s.time}</span>
                </li>
              ))}
            </ol>
            <div className="prices" style={{ marginTop: 56 }} data-stagger="">
              {services.map((s) => (
                <Link key={s.slug} href={s.href} className="price">
                  <span className="k">{s.label}</span>
                  <b>${s.from.toLocaleString("en-US")}+</b>
                  <span>{s.blurb}</span>
                  <span className="lnk">{s.timeline} <Arrow /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ---------- 5. straight answers ---------- */}
      <div className="dome-wrap">
        <section className="sec on-paper" data-dome="" aria-labelledby="faq-title">
          <div className="wrap qa-grid">
            <header>
              <span className="kick">Questions</span>
              <Title id="faq-title" size="m" lines={["Straight", "*Answers"]} />
              <div className="acts"><TextLink href="/faq">Every question we get</TextLink></div>
            </header>
            <Qa items={homeFaq} openFirst />
          </div>
        </section>
      </div>
    </>
  );
}
