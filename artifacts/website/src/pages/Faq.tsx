import { PageHead, Qa, Title, WaButton } from "../components/ui";
import { faqCategories } from "../site.config";

export default function FAQ() {
  return (
    <>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "FAQ" }]} title={["Straight", "*answers"]}
        lead="Timelines, quotes, ownership and what happens after launch. If yours is not here, ask us on WhatsApp.">
        <WaButton where="faq_head" text="Hi AHOS, I have a question." >Ask us on WhatsApp</WaButton>
      </PageHead>
      <section className="sec on-cream" data-dome="" aria-label="Questions by topic">
        <div className="wrap topics" data-topics="">
          <nav aria-label="Topics">
            {faqCategories.map((c, i) => <a key={c.name} href={`#topic-${i + 1}`}>{c.name}</a>)}
          </nav>
          <div>
            {faqCategories.map((c, i) => (
              <div key={c.name} className="topic" id={`topic-${i + 1}`} data-topic="">
                <Title id={`fq-${i}`} size="s" lines={[c.name]} />
                <Qa items={c.items} openFirst={i === 0} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
