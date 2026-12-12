import type { CSSProperties } from "react";
import { MOCK_SITES, type MockArt, type MockSite } from "../lib/build";

/**
 * The hero's made-up sites, one per lead message, stacked in one browser window. The motion layer shows
 * the one for the latest message and builds it: grey blocks first, then the words, colour and art, a scroll
 * down the page and back, and a Live badge. Without JavaScript the first site shows, finished.
 */
export function SiteBuild() {
  const first = MOCK_SITES[0];
  return (
    <div className="build" data-build="" aria-hidden="true">
      <div className="b-bar">
        <span className="b-dots"><i /><i /><i /></span>
        <span className="b-url"><span className="b-lock" /><span data-b="url">{first.domain}</span></span>
        <span className="b-status"><span className="b-prog"><i /></span><b data-b="status">Live</b></span>
      </div>
      <div className="b-view">
        {MOCK_SITES.map((s, i) => <Site key={s.who} s={s} on={i === 0} />)}
      </div>
      <span className="b-cursor" />
    </div>
  );
}

function Site({ s, on }: { s: MockSite; on: boolean }) {
  const t = s.theme;
  const style = { "--m-bg": t.bg, "--m-ink": t.ink, "--m-acc": t.acc, "--m-soft": t.soft, "--m-card": t.card, "--m-on": t.onAcc } as CSSProperties;
  return (
    <div className={`ms feel-${s.feel}${on ? " on" : ""}`} data-who={s.who} data-domain={s.domain} style={style}>
      <div className="ms-in">
        <div className="ms-nav sk">
          <span className="ms-logo" />
          <b className="ms-brand">{s.brand}</b>
          <span className="ms-links">{s.links.map((l) => <span key={l}>{l}</span>)}</span>
          <span className="ms-pill">{s.cta2}</span>
        </div>
        <div className="ms-hero">
          <div className="ms-copy">
            <span className="ms-kick sk">{s.kick}</span>
            <span className="ms-h" data-head={s.head}>{s.head}</span>
            <span className="ms-sub sk">{s.sub}</span>
            <span className="ms-acts sk"><span className="ms-cta">{s.cta}</span><span className="ms-cta2">{s.cta2}</span></span>
          </div>
          <div className="ms-art sk"><Art kind={s.art} /></div>
        </div>
        <div className="ms-sec">
          <span className="ms-sec-h sk">{s.cardsTitle}</span>
          <div className="ms-cards">
            {s.cards.map((c) => (
              <span key={c.t} className="ms-card sk">
                <i className="ms-thumb"><Art kind={s.art} mini /></i>
                <b>{c.t}</b>
                <span>{c.d}</span>
                <em>{c.b}</em>
              </span>
            ))}
          </div>
        </div>
        <div className="ms-foot sk"><b>{s.brand}</b><span>{s.domain}</span></div>
      </div>
    </div>
  );
}

/** Small drawings in each brand's colours: the accent, its soft tint and the text colour. */
function Art({ kind, mini }: { kind: MockArt; mini?: boolean }) {
  const A = "var(--m-acc)", S = "var(--m-soft)", I = "var(--m-ink)", C = "var(--m-card)";
  const body = {
    shoe: (
      <>
        <circle cx="100" cy="70" r="58" fill={S} />
        <ellipse cx="100" cy="122" rx="70" ry="7" fill={I} opacity=".12" />
        <path d="M30 100 C30 84 44 78 58 76 L80 54 C86 48 96 50 98 58 L102 72 C120 78 146 80 166 90 C176 95 176 112 166 114 L40 114 C33 114 30 108 30 100Z" fill={A} />
        <path d="M30 104 L170 104 L168 114 L40 114 C34 114 30 110 30 104Z" fill={C} />
        <path d="M82 66 L92 76 M88 60 L98 70 M76 72 L86 82" stroke={C} strokeWidth="4" strokeLinecap="round" />
      </>
    ),
    food: (
      <>
        <circle cx="100" cy="72" r="58" fill={S} />
        <circle cx="100" cy="72" r="44" fill={C} />
        <circle cx="100" cy="72" r="34" fill={A} opacity=".9" />
        <circle cx="88" cy="62" r="7" fill={C} /><circle cx="112" cy="66" r="6" fill={C} opacity=".8" /><circle cx="98" cy="86" r="8" fill={C} opacity=".6" />
        <path d="M30 30 L30 112 M24 30 L24 52 M36 30 L36 52 M24 52 Q30 60 36 52" stroke={I} strokeWidth="3" fill="none" strokeLinecap="round" opacity=".5" />
        <path d="M170 30 L170 112 M170 30 Q182 46 170 66" stroke={I} strokeWidth="3" fill="none" strokeLinecap="round" opacity=".5" />
      </>
    ),
    studio: (
      <>
        <rect x="14" y="14" width="172" height="112" rx="10" fill={S} />
        <text x="30" y="86" fontSize="64" fontWeight="700" fill={I} fontFamily="var(--display)">Aa</text>
        <circle cx="150" cy="46" r="20" fill={A} />
        <rect x="124" y="78" width="48" height="32" rx="6" fill={I} />
        <rect x="30" y="100" width="70" height="8" rx="4" fill={A} />
      </>
    ),
    bot: (
      <>
        <rect x="10" y="12" width="180" height="116" rx="12" fill={S} />
        {[[24, 70, 30], [40, 60, 36], [56, 76, 26], [72, 88, 20], [88, 72, 30], [104, 58, 34], [120, 74, 26], [136, 86, 18], [152, 66, 30], [168, 42, 40]].map(([x, y, h], i) => (
          <g key={i}><line x1={x + 5} x2={x + 5} y1={y - 8} y2={y + h + 8} stroke={I} strokeWidth="1.5" opacity=".4" /><rect x={x} y={y} width="10" height={h} rx="2" fill={i === 9 || i === 5 ? A : I} opacity={i === 9 || i === 5 ? 1 : 0.55} /></g>
        ))}
        <path d="M24 100 L76 112 L104 92 L140 110 L178 60" stroke={A} strokeWidth="3" fill="none" strokeDasharray="4 4" />
      </>
    ),
    booking: (
      <>
        <rect x="62" y="6" width="76" height="128" rx="14" fill={I} />
        <rect x="68" y="14" width="64" height="112" rx="9" fill={C} />
        <rect x="74" y="22" width="40" height="7" rx="3" fill={I} opacity=".7" />
        {[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={75 + c * 13} y={38 + r * 13} width="10" height="10" rx="3" fill={r === 1 && c === 2 ? A : S} />))}
        <rect x="74" y="96" width="52" height="12" rx="6" fill={A} />
        <circle cx="34" cy="40" r="18" fill={S} /><path d="M27 40 L32 45 L42 34" stroke={A} strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="166" cy="96" r="18" fill={S} /><path d="M166 86 L166 97 L174 101" stroke={A} strokeWidth="4" fill="none" strokeLinecap="round" />
      </>
    ),
    assistant: (
      <>
        <rect x="10" y="10" width="180" height="120" rx="14" fill={S} />
        <rect x="22" y="22" width="104" height="24" rx="12" fill={C} />
        <rect x="74" y="54" width="104" height="24" rx="12" fill={A} />
        <rect x="22" y="86" width="84" height="24" rx="12" fill={C} />
        <circle cx="34" cy="98" r="4" fill={I} opacity=".5" /><circle cx="46" cy="98" r="4" fill={I} opacity=".35" /><circle cx="58" cy="98" r="4" fill={I} opacity=".2" />
      </>
    ),
    dashboard: (
      <>
        <rect x="8" y="10" width="184" height="120" rx="12" fill={C} />
        <rect x="8" y="10" width="40" height="120" rx="12" fill={S} />
        {[60, 84, 108, 132, 156].map((x, i) => <rect key={x} x={x} y={110 - [40, 62, 48, 78, 92][i]} width="16" height={[40, 62, 48, 78, 92][i]} rx="3" fill={i === 4 ? A : I} opacity={i === 4 ? 1 : 0.2} />)}
        <path d="M60 60 L84 52 L108 58 L132 36 L172 24" stroke={A} strokeWidth="3" fill="none" strokeLinecap="round" />
        <rect x="16" y="22" width="24" height="6" rx="3" fill={A} /><rect x="16" y="36" width="24" height="6" rx="3" fill={I} opacity=".3" /><rect x="16" y="50" width="24" height="6" rx="3" fill={I} opacity=".3" />
      </>
    ),
    token: (
      <>
        <circle cx="100" cy="70" r="60" fill="none" stroke={S} strokeWidth="14" />
        <path d="M100 10 A60 60 0 0 1 158 84" fill="none" stroke={A} strokeWidth="14" strokeLinecap="round" />
        <circle cx="100" cy="70" r="32" fill={A} />
        <circle cx="100" cy="70" r="22" fill="none" stroke={C} strokeWidth="4" />
        <path d="M92 70 L100 58 L108 70 L100 82Z" fill={C} />
      </>
    ),
  }[kind];
  return <svg viewBox="0 0 200 140" preserveAspectRatio={mini ? "xMidYMid slice" : "xMidYMid meet"} aria-hidden="true">{body}</svg>;
}
