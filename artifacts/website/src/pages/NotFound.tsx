import { Link } from "wouter";
import { LinkBtn, Title } from "../components/ui";
import { services } from "../site.config";

export default function NotFound() {
  return (
    <section className="ph on-paper">
      <div className="wrap">
        <p className="nf-num" aria-hidden="true">404</p>
        <Title as="h1" size="m" lines={["This page", "*does not exist"]} />
        <p className="lead" style={{ marginTop: 20 }}>It may have moved, or it never existed. Here is where most people were headed:</p>
        <div className="acts">
          <LinkBtn href="/">Back to the homepage</LinkBtn>
          <LinkBtn href="/work" ghost>See our work</LinkBtn>
        </div>
        <p className="tags" style={{ marginTop: 36 }}>{services.slice(0, 5).map((s) => <Link key={s.href} href={s.href}>{s.label}</Link>)}</p>
      </div>
    </section>
  );
}
