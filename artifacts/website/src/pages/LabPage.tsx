import { useEffect, useRef } from "react";
import { PageHead, TextLink, Title, WaButton } from "../components/ui";
import { asset, site } from "../site.config";
import { trackEvent } from "../lib/analytics";

const REELS: { src: string; poster: string; title: string; note: string; label: string; href?: string }[] = [
  { src: "/lab/geo-reel.mp4", poster: "/lab/geo-reel.webp", title: "Is AI recommending your business?", note: "A GEO explainer with a 3D phone", label: "Muted loop: a 3D phone asks an AI assistant which web agency in Beirut to hire" },
  { src: "/lab/particles-reel.mp4", poster: "/lab/particles-reel.webp", title: "Connect. Build.", note: "Particles that turn into a structure", label: "Muted loop: particles connect into a lattice, a 3D motion piece" },
  { src: "/lab/wifi-reel.mp4", poster: "/lab/wifi-reel.webp", title: "What if you could see Wi-Fi?", note: "A 3D what-if: the waves your router sends", label: "Muted loop: a 3D router sends out orange waves, asking what if you could see Wi-Fi", href: site.lab.wifiReel.url },
];

/** Plays only while on screen, and never under reduced motion. */
function LoopVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video ref={ref} muted loop playsInline preload="none" poster={asset(poster)} aria-label={label} width={432} height={768}>
      <source src={asset(src)} type="video/mp4" />
    </video>
  );
}

export default function LabPage() {
  const ig = site.socials.find((s) => s.label === "Instagram");
  return (
    <>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "Lab" }]} title={["Motion and 3D,", "*made in house"]}
        lead="The reels we make for ourselves. Same team, same tools we use on your site." />
      <div className="dome-wrap">
        <section className="sec on-ink" data-dome="" aria-label="The reels">
          <div className="wrap">
            <div className="reels" data-stagger="">
              {REELS.map((r) => (
                <figure key={r.src} className="reel">
                  <LoopVideo src={r.src} poster={r.poster} label={r.label} />
                  <figcaption>
                    <b>{r.title}</b>
                    <span>{r.note}</span>
                    {r.href && <TextLink href={r.href}>Watch the full reel</TextLink>}
                  </figcaption>
                </figure>
              ))}
            </div>
            {ig && <div className="acts" style={{ marginTop: 48 }}><a className="btn ghost" href={ig.href} target="_blank" rel="noopener noreferrer" data-magnet="" onClick={() => trackEvent("cta_click", { where: "lab_instagram" })}>Follow @ahos.xyz on Instagram</a></div>}
          </div>
        </section>
      </div>
      <div className="dome-wrap">
        <section className="sec on-orange" data-dome="" aria-labelledby="lab-cta">
          <div className="wrap">
            <Title id="lab-cta" size="l" lines={["Want one", "*for your brand?"]} />
            <p className="lead" style={{ marginTop: 22 }} data-rise="">A launch reel, a 3D moment on your homepage, an ad that moves. Tell us what you are launching and we will say what we would make.</p>
            <div className="acts"><WaButton where="lab_page" /></div>
          </div>
        </section>
      </div>
    </>
  );
}
