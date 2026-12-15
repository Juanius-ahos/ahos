import { Arrow, LinkBtn, PageHead, Title, WaButton } from "../components/ui";
import { asset, caseStudies, clientReviews, process, site } from "../site.config";

const GHADY_LINKS = [
  { label: "ghayzalbuilds.xyz", href: "https://ghayzalbuilds.xyz/" },
  { label: "Instagram", href: "https://www.instagram.com/ghayzalbuilds/" },
  { label: "X", href: "https://x.com/ghayzal_sol" },
];

const CRAFTS = [
  { name: "Designers", body: "Interfaces and brands, drawn screen by screen and signed off by you before anything is built." },
  { name: "Engineers", body: "Websites, online stores, mobile apps and custom software that stay fast and keep working." },
  { name: "AI engineers", body: "Assistants, bots and automation that answer your customers and take work off your team." },
  { name: "Animators", body: "Motion and 3D, like the reels in our Lab, for launches, ads and the moments on your site." },
];

export default function About() {
  const quotes = [...clientReviews, ...caseStudies.flatMap((c) => (c.quote ? [c.quote] : []))];
  return (
    <>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "About" }]} title={["Freelancers who", "*became a studio"]}
        lead={`We started as individual freelancers with day jobs. Today AHOS is a team of designers, engineers, AI engineers and animators that builds and ships together, for clients in ${site.areasLine}.`}>
        <WaButton where="about_head" />
        <LinkBtn href="/work" ghost>See our work</LinkBtn>
      </PageHead>

      <section className="sec tight on-paper" style={{ paddingTop: 0 }} aria-label="AHOS in numbers">
        <div className="wrap">
          <ul className="facts" data-stagger="">
            <li><b>100+</b><span>projects delivered</span></li>
            <li><b>{site.founded}</b><span>the year we founded AHOS</span></li>
            <li><b>4</b><span>regions: Lebanon, the US, Europe and Oman</span></li>
            <li><b>30</b><span>days of free fixes after every launch</span></li>
          </ul>
        </div>
      </section>

      <div className="dome-wrap">
        <section className="sec on-ink" data-dome="" aria-labelledby="founder-title">
          <div className="wrap founder">
            <figure data-rise=""><img src={asset("/team/jean-paul-400.webp")} width={400} height={400} alt="Jean Paul, founder of AHOS" loading="lazy" decoding="async" /></figure>
            <div>
              <span className="kick">The founder</span>
              <Title id="founder-title" size="m" lines={["The person", "*you will talk to"]} />
              <div className="prose lead" style={{ marginTop: 26 }} data-rise="">
                <p>I'm Jean Paul, the founder of AHOS. I started as a freelancer, building for Web3 projects while I still had a full-time job and was studying Management Information Systems.</p>
                <p>Along the way I met people who worked the same way, and in {site.founded} we founded AHOS together. We went from individual freelancers to a team that designs, builds and ships together.</p>
                <p>Today that team includes designers, engineers, AI engineers and animators. We have delivered more than 100 projects for clients in {site.areasLine}, and the goal is still the same: the best results at the best price.</p>
              </div>
              <p className="sign founder-sign"><b>Jean Paul</b>Founder, AHOS</p>
            </div>
          </div>
        </section>
      </div>

      <div className="dome-wrap">
        <section className="sec on-stone" data-dome="" aria-labelledby="laetitia-title">
          <div className="wrap founder flip">
            <figure data-rise=""><img src={asset("/team/laetitia-800.webp")} width={800} height={800} alt="Laetitia, co-founder and AI engineer at AHOS" loading="lazy" decoding="async" /></figure>
            <div>
              <span className="kick">Co-founder and AI Engineer</span>
              <Title id="laetitia-title" size="m" lines={["Meet", "*Laetitia"]} />
              <div className="prose lead" style={{ marginTop: 26 }} data-rise="">
                <p>Laetitia is the co-founder of AHOS and our AI engineer. She takes charge of every AI project we do.</p>
                <p>That covers the assistants, bots and automation that answer your customers and take work off your team.</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="dome-wrap">
        <section className="sec on-ink" data-dome="" aria-labelledby="ghady-title">
          <div className="wrap founder">
            <figure data-rise=""><img src={asset("/team/ghady-800.webp")} width={800} height={800} alt="Ghady, lead designer at AHOS" loading="lazy" decoding="async" /></figure>
            <div>
              <span className="kick">Lead Designer</span>
              <Title id="ghady-title" size="m" lines={["Meet", "*Ghady"]} />
              <div className="prose lead" style={{ marginTop: 26 }} data-rise="">
                <p>Ghady, known online as Ghayzal, is a Banking and Finance graduate turned digital builder. He went full-time into crypto after university, then co-founded Boom Studios, which grew from 3 to 12 people.</p>
                <p>He likes taking ideas and turning them into something structured, scalable and real. He has worked with brands like Pudgy Penguins, Superteam and Jupiter, and his websites and motion work are on his own site.</p>
              </div>
              <div className="founder-links">
                {GHADY_LINKS.map((l) => <a key={l.href} className="lnk" href={l.href} target="_blank" rel="noopener noreferrer">{l.label} <Arrow /></a>)}
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="dome-wrap">
        <section className="sec on-paper" data-dome="" aria-labelledby="crafts-title">
          <div className="wrap">
            <header className="sh">
              <div><Title id="crafts-title" size="l" lines={["One team,", "*four crafts"]} /></div>
              <p className="lead" data-rise="">You do not hand your project from agency to agency. The people who design it are the people who build it.</p>
            </header>
            <ol className="rows" data-stagger="">
              {CRAFTS.map((c, i) => <li key={c.name} style={{ gridTemplateColumns: "56px minmax(0,1fr) minmax(0,1.4fr)" }}><span className="no">{String(i + 1).padStart(2, "0")}</span><h3>{c.name}</h3><p>{c.body}</p></li>)}
            </ol>
          </div>
        </section>
      </div>

      <div className="dome-wrap">
        <section className="sec on-orange" data-dome="" aria-labelledby="how-title">
          <div className="wrap">
            <header className="sh"><div><Title id="how-title" size="l" lines={["Five steps,", "*every time"]} /></div><p className="lead" data-rise="">From the first call to launch day you always know what happens next.</p></header>
            <ol className="rows" data-stagger="">
              {process.map((p, i) => <li key={p.name}><span className="no">{String(i + 1).padStart(2, "0")}</span><h3>{p.name}</h3><p>{p.body}</p><span className="when">{p.time}</span></li>)}
            </ol>
          </div>
        </section>
      </div>

      {quotes.length > 0 && (
        <div className="dome-wrap">
          <section className="sec on-paper" data-dome="" aria-labelledby="said-title">
            <div className="wrap">
              <Title id="said-title" size="m" lines={["In their", "*own words"]} />
              <div style={{ display: "grid", gap: 56, marginTop: 48 }} data-stagger="">
                {quotes.map((q) => <blockquote key={q.name} className="quote" style={{ maxWidth: "36em" }}><p style={{ fontSize: "clamp(22px, 2.4vw, 34px)" }}>“{q.text}”</p><cite>{q.name}, {q.role}</cite></blockquote>)}
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
