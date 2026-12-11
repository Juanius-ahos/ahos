import { PageHead, Qa, Title, WaButton } from "../components/ui";
import { faqCategories } from "../site.config";

export default function FAQ() {
  return (
    <>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "FAQ" }]} title={["Straight", "*answers"]}
        lead="Timelines, prices, ownership and what happens after launch. If yours is not here, ask us on WhatsApp.">
        <WaButton where="faq_head" text="Hi AHOS, I have a question." >Ask us on WhatsApp</WaButton>
      </PageHead>
      {faqCategories.map((c, i) => (
        <div className="dome-wrap" key={c.name}>
          <section className={`sec ${i % 2 ? "on-paper" : "on-stone"}`} data-dome="" aria-labelledby={`fq-${i}`}>
            <div className="wrap qa-grid">
              <header><span className="kick">{String(i + 1).padStart(2, "0")}</span><Title id={`fq-${i}`} size="s" lines={[c.name]} /></header>
              <Qa items={c.items} openFirst={i === 0} />
            </div>
          </section>
        </div>
      ))}
    </>
  );
}
