/**
 * The motion layer. Runs in the browser only, after React has hydrated, and is rebound on every route.
 *
 * Ported from the language of the Issam Albalushi site: three house eases, headlines that slide up line
 * by line while their highlight stamps down, link labels that roll, buttons that lean toward the pointer,
 * sections that rise as domes over the one before, an inbox of ready-written messages that keeps
 * arriving, and a services street that slides past sideways while the page is pinned.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { CustomEase } from "gsap/CustomEase";
import { Flip } from "gsap/Flip";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, CustomEase, Flip, MotionPathPlugin, DrawSVGPlugin);

// "land" settles fast and long, "swap" commits in the middle, "pop" overshoots once.
CustomEase.create("land", "M0,0 C0.12,0.86 0.22,1 1,1");
CustomEase.create("swap", "M0,0 C0.7,0 0.12,1 1,1");
CustomEase.create("pop", "M0,0 C0.18,0 0.24,1.22 0.52,1.05 0.72,0.97 0.86,1 1,1");

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

let lenis: Lenis | null = null;
let ctx: gsap.Context | null = null;
const timers: gsap.core.Tween[] = [];

const LATIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** letters a text can scramble through: its own, without spaces or punctuation */
const lettersOf = (t: string) => t.replace(/[\s.,!?;:'"()→]/g, "") || "abcdefghijklmnopqrstuvwxyz";
/** phones and upright tablets get the stacked layout; the CSS uses the same query */
const NARROW_Q = "(max-width: 1023px), (orientation: portrait) and (max-width: 1100px)";
const narrow = () => matchMedia(NARROW_Q).matches;
/** with a finger on an upright screen, the services street is a row the thumb swipes */
const SWIPE_Q = "(orientation: portrait) and (max-width: 1100px) and (pointer: coarse)";
/** wide screens pin the street and slide it on a wheel; anything else narrow stacks it */
const WIDE_Q = "(min-width: 1101px), (min-width: 1024px) and (orientation: landscape)";
const STACK_Q = "(max-width: 1023px) and (orientation: landscape), (max-width: 1023px) and (pointer: fine)";

/**
 * A line that decodes in place without resizing its card: the finished text holds the size, unseen,
 * and the scramble runs over it in a box of the same size. Returns the element to scramble.
 */
function steady(el: HTMLElement, text: string) {
  let run = $(".st-run", el);
  if (!run) {
    el.innerHTML = '<span class="st"><span class="st-hold" aria-hidden="true"></span><span class="st-run"></span></span>';
    run = $(".st-run", el)!;
  }
  $(".st-hold", el)!.textContent = text;
  run.textContent = text;
  return run;
}
/** the grey line under a message decodes out of the message's own letters */
const decode = (text: string, from: string, duration = 1.1) =>
  ({ duration, ease: "none", scrambleText: { text, chars: lettersOf(from), speed: 0.6, revealDelay: 0.25 } });

/* ---------- smooth scroll ---------- */

function startLenis() {
  if (lenis || reduce()) return;
  lenis = new Lenis({ lerp: 0.11, smoothWheel: true, anchors: { offset: -84 } } as ConstructorParameters<typeof Lenis>[0]);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- micro-interactions (bound once per element) ---------- */

function rolls() {
  $$("[data-roll]").forEach((el) => {
    if (el.dataset.rolled) return;
    const host = $(".lbl", el) || el;
    // only plain text rolls; anything with markup inside keeps its own layout
    if (host.children.length) return;
    el.dataset.rolled = "1";
    const text = host.textContent ?? "";
    host.innerHTML = `<span class="roll"><span class="rt">${text}</span><span class="rt b" aria-hidden="true">${text}</span></span>`;
    const ar = /[؀-ۿ]/.test(text);
    const pieces = $$(".rt", host).map((t) => { const s = SplitText.create(t, { type: ar ? "words" : "words, chars" }); return s.chars.length ? s.chars : s.words; });
    const tl = gsap.timeline({ paused: true })
      .to(pieces[0], { yPercent: -100, duration: 0.45, ease: "swap", stagger: 0.014 }, 0)
      .to(pieces[1], { yPercent: -100, duration: 0.45, ease: "swap", stagger: 0.014 }, 0);
    el.addEventListener("mouseenter", () => tl.timeScale(1).play());
    el.addEventListener("mouseleave", () => tl.timeScale(1.4).reverse());
  });
}

const pulls = new Map<HTMLElement, (x: number, y: number) => void>();
function magnets() {
  if (!fine()) return;
  $$("[data-magnet]").forEach((btn) => {
    if (pulls.has(btn)) return;
    const qx = gsap.quickTo(btn, "x", { duration: 0.6, ease: "land" }), qy = gsap.quickTo(btn, "y", { duration: 0.6, ease: "land" });
    pulls.set(btn, (cx, cy) => {
      if (!btn.isConnected) return;
      const r = btn.getBoundingClientRect(), dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
      const near = Math.hypot(dx, dy) < Math.max(r.width, r.height) * 0.9;
      qx(near ? dx * 0.26 : 0); qy(near ? dy * 0.36 : 0);
    });
  });
}
let moveBound = false;
function pointer() {
  if (moveBound || !fine()) return;
  moveBound = true;
  addEventListener("mousemove", (e) => {
    pulls.forEach((pull, el) => { if (!el.isConnected) pulls.delete(el); else pull(e.clientX, e.clientY); });
    look?.(e.clientX, e.clientY);
  }, { passive: true });
}
let look: ((x: number, y: number) => void) | null = null;

/* ---------- headlines ---------- */

/** a headline arrives by character; its highlight wipes in and decodes */
function titleTl(h: HTMLElement, tl = gsap.timeline({ paused: true, defaults: { ease: "land" } }), at = 0) {
  const lines = $$(":scope > .ln", h);
  const plain = lines.filter((l) => !$("[data-hl]", l));
  if (plain.length) {
    const split = SplitText.create(plain, { type: "lines, chars", mask: "lines" });
    tl.fromTo(split.chars, { yPercent: 115, rotation: 6 }, { yPercent: 0, rotation: 0, duration: 0.8, stagger: 0.018 }, at);
  }
  $$("[data-hl]", h).forEach((hl, k) => {
    const t = at + 0.1 + k * 0.08;
    const word = $("i", hl) || hl, text = word.textContent ?? "";
    const ln = hl.closest(".ln") as HTMLElement | null;
    // a line that holds a highlight and other words (the hero's last line) rises as one
    if (ln && (ln.textContent ?? "").trim() !== text.trim()) tl.from(ln, { yPercent: 60, autoAlpha: 0, duration: 0.8 }, at);
    tl.fromTo(hl, { clipPath: "inset(0% 100% 0% 0% round .1em)", rotation: -6 }, { clipPath: "inset(0% 0% 0% 0% round .1em)", rotation: -2, duration: 0.6, ease: "swap" }, t);
    if (!hl.hasAttribute("data-hero-word")) tl.fromTo(word, { scrambleText: { text: " " } }, { duration: 0.8, ease: "none", scrambleText: { text, chars: LATIN, speed: 0.5, revealDelay: 0.15 } }, t + 0.04);
  });
  return tl;
}

function titles(first: boolean) {
  $$("[data-split]").forEach((h) => {
    if (h.closest("[data-own-title]")) return; // the street plays its own titles as each panel arrives
    const tl = titleTl(h);
    if (h.closest("[data-hero]") && first) tl.play(0.05);
    else ScrollTrigger.create({ trigger: h, start: "top 88%", once: true, onEnter: () => tl.play() });
  });
  $$("[data-rise]").forEach((el) => {
    gsap.from(el, { y: 36, autoAlpha: 0, duration: 1, ease: "land", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
  });
  $$("[data-stagger]").forEach((wrap) => {
    gsap.from(wrap.children, { y: 48, autoAlpha: 0, duration: 1, ease: "land", stagger: 0.08, scrollTrigger: { trigger: wrap, start: "top 86%", once: true } });
  });
}

/* ---------- domes: each section rises over the one before and flattens as it lands ---------- */

function domes() {
  $$("[data-dome]").forEach((el) => {
    const wrap = el.parentElement as HTMLElement;
    // behind the curve, the colour of whatever section sits above
    const all = $$("main section, footer").filter((s) => !s.closest("[data-dome]") || s === el);
    const above = all[all.indexOf(el) - 1];
    if (wrap?.matches(".dome-wrap") && above) wrap.style.background = getComputedStyle(above).backgroundColor;
    const isFoot = el.matches("footer");
    const scrollTrigger = { trigger: el, start: "top bottom", end: isFoot && el.offsetHeight < innerHeight ? "bottom bottom" : "top top", scrub: true, invalidateOnRefresh: true };
    // the section rises as a dome with a lit rim (CSS reads --r and --rim), and flattens as it lands
    gsap.fromTo(el, { "--r": () => `${Math.round(innerHeight * 0.32)}px`, "--rim": 1 }, { "--r": "0px", "--rim": 0, ease: "power2.in", scrollTrigger });
    // the section it covers sinks back into the dark
    if (above) {
      const sink = above.matches("[data-street]") ? { filter: "brightness(0.45)" } : { scale: 0.94, yPercent: 4, filter: "brightness(0.45)" };
      gsap.fromTo(above, { scale: 1, yPercent: 0, filter: "brightness(1)", transformOrigin: "50% 100%" }, { ...sink, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: el, start: "top bottom", end: "top 15%", scrub: true, invalidateOnRefresh: true } });
    }
  });
}

/* ---------- nav: wears the colours of the section beneath it ---------- */

const THEMES = ["on-paper", "on-stone", "on-ink", "on-orange"];
function navTheme() {
  const nav = $("[data-nav]");
  if (!nav) return;
  const secs = $$("main section, footer").filter((s) => THEMES.some((t) => s.classList.contains(t)));
  const mark = () => {
    const edge = nav.offsetHeight * 0.5;
    let theme = "on-paper";
    for (const s of secs) { const r = s.getBoundingClientRect(); if (r.top <= edge && r.bottom > edge) { theme = THEMES.find((t) => s.classList.contains(t))!; } }
    if (!nav.classList.contains(theme)) { nav.classList.remove(...THEMES); nav.classList.add(theme); }
    nav.classList.toggle("solid", scrollY > 8);
  };
  let out = false;
  gsap.set(nav, { yPercent: 0 });
  const go = (o: boolean) => {
    if (o === out || $(".sheet")) return;
    out = o;
    gsap.to(nav, { yPercent: o ? -110 : 0, duration: 0.5, ease: "land", overwrite: true });
  };
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => { mark(); go(self.direction > 0 && self.scroll() > 160); }, onRefresh: mark });
  mark();
}

/* ---------- a word that decodes into the next one ---------- */

function cycleWord(box: HTMLElement, words: { text: string }[], every: number, bucket = timers) {
  const el = $("i", box);
  if (!el || words.length < 2) return;
  let k = Math.max(0, words.findIndex((w) => w.text.toUpperCase() === (el.textContent ?? "").toUpperCase()));
  const next = () => {
    k = (k + 1) % words.length;
    const w = words[k];
    gsap.timeline()
      .fromTo(box, { rotation: -5, scale: 1.05 }, { rotation: -2, scale: 1, duration: 0.85, ease: "pop" }, 0)
      .to(el, { duration: 0.9, ease: "none", scrambleText: { text: w.text, chars: LATIN, speed: 0.55, revealDelay: 0.2, tweenLength: true } }, 0);
  };
  const loop = () => { if (box.isConnected) { if (ScrollTrigger.isInViewport(box)) next(); bucket.push(gsap.delayedCall(every, loop)); } };
  bucket.push(gsap.delayedCall(every, loop));
}

/* ---------- the hero: an inbox that keeps filling, and a wire to the service each message needs ---------- */

/** lights one chip in a row: its fill sweeps in, it pops once; the others sweep out */
function lightChip(chips: HTMLElement[], s?: string, instant = false) {
  chips.forEach((c) => {
    const on = c.dataset.s === s, fill = $(".fill", c);
    c.classList.toggle("on", on);
    if (instant) { gsap.set(fill, { scaleX: on ? 1 : 0 }); return; }
    gsap.killTweensOf([fill]);
    if (on) {
      gsap.timeline()
        .set(fill, { transformOrigin: "0% 50%" })
        .to(fill, { scaleX: 1, duration: 0.45, ease: "swap" }, 0)
        .fromTo(c, { scale: 1.12 }, { scale: 1, duration: 0.7, ease: "pop" }, 0);
    } else if (Number(gsap.getProperty(fill, "scaleX")) > 0) {
      gsap.timeline().set(fill, { transformOrigin: "100% 50%" }).to(fill, { scaleX: 0, duration: 0.4, ease: "swap" }, 0);
    }
  });
}

/** a message lands: the card pops, its words rise, its grey line decodes, and a wire runs to its service */
function enterMsg(el: HTMLElement, route?: (card: HTMLElement) => gsap.core.Timeline | void) {
  const card = $(".card", el)!, p = $(".p", card)!, g = $(".gloss", card), send = $(".send", card);
  const words = SplitText.create(p, { type: "words", mask: "words" });
  const tag = SplitText.create($(".top", card)!, { type: "words", mask: "words" });
  gsap.set([...words.masks, ...tag.masks], { verticalAlign: "top" });
  const tl = gsap.timeline()
    .fromTo(el, { y: 90, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: "land" }, 0)
    .fromTo(card, { rotation: 7, scale: 0.82 }, { rotation: 1.2, scale: 1, duration: 1, ease: "pop" }, 0)
    .from(tag.words, { yPercent: 110, duration: 0.6, ease: "land", stagger: 0.04, onComplete: () => tag.revert() }, 0.15)
    .from(words.words, { yPercent: 110, duration: 0.7, ease: "land", stagger: 0.045, onComplete: () => words.revert() }, 0.22);
  if (g) { const text = g.dataset.g || g.textContent || ""; tl.fromTo(steady(g, text), { scrambleText: { text: " " } }, decode(text, p.textContent ?? ""), 0.55); }
  if (route) tl.add(() => { route(card); }, 0.75);
  if (send) tl.fromTo(send, { scale: 0 }, { scale: 1, duration: 0.6, ease: "pop" }, 1.65);
  return tl;
}

function hero(first: boolean) {
  const root = $("[data-hero]");
  if (!root) return;
  const word = $("[data-hero-word]", root);
  if (word) cycleWord(word, JSON.parse(word.dataset.words || "[]").map((t: string) => ({ text: t })), 2.6);

  const inbox = $("[data-inbox]", root);
  const chips = $$("[data-chips] .chip", root);
  const intro = $$("[data-intro]", root);
  gsap.set(intro, { visibility: "visible" });
  document.documentElement.classList.remove("js-intro");
  if (first) gsap.from($$(".lead, .acts, .hero-foot, [data-build]", root), { y: 30, autoAlpha: 0, duration: 1.1, ease: "land", stagger: 0.07, delay: 0.35 });

  // the made-up site leans with the pointer
  const screens = $("[data-build]", root);
  if (screens && fine()) {
    const sx = gsap.quickTo(screens, "x", { duration: 1.4, ease: "land" }), sy = gsap.quickTo(screens, "y", { duration: 1.4, ease: "land" });
    const ix = inbox ? gsap.quickTo(inbox, "x", { duration: 1.1, ease: "land" }) : null;
    look = (cx, cy) => { const dx = cx / innerWidth - 0.5, dy = cy / innerHeight - 0.5; sx(dx * -22); sy(dy * -14); ix?.(dx * 16); };
  }

  if (!inbox) return;
  const msgs = $$<HTMLElement>(".msg", inbox);
  // one message on a phone and two elsewhere, so the made-up site behind them still reads
  const SHOW = narrow() && innerWidth < 700 ? 1 : 2;
  const wire = $<SVGPathElement>("[data-wire]", root), spark = $("[data-spark]", root);
  let order = 0, k = SHOW - 1;
  const live: HTMLElement[] = [];

  // the wire leaves the message's label, arcs over the hero and lands on the chip it needs; a spark rides its head
  const route = (card: HTMLElement) => {
    const s = (card.closest(".msg") as HTMLElement | null)?.dataset.s;
    const chip = chips.find((c) => c.dataset.s === s);
    const tag = $(".tag", card);
    if (!wire || !spark || !chip || !tag) { lightChip(chips, s); return; }
    const st = root.getBoundingClientRect(), a = tag.getBoundingClientRect(), b = chip.getBoundingClientRect();
    const x0 = a.left - st.left + 4, y0 = a.top - st.top + a.height / 2;
    const x2 = b.left - st.left + b.width / 2, y2 = b.top - st.top - 3;
    // on a phone the chips sit under the message, so the wire swings out round its right side and drops onto the chip
    wire.setAttribute("d", narrow()
      ? `M${x0},${y0} Q${Math.min(st.width - 12, Math.max(x0, x2) + 230)},${(y0 + y2) / 2} ${x2},${y2}`
      : `M${x0},${y0} Q${(x0 + x2) / 2},${Math.min(y0, y2) - 280} ${x2},${y2}`);
    return gsap.timeline()
      .set(wire, { autoAlpha: 1, drawSVG: "0% 0%" })
      .set(spark, { autoAlpha: 1, scale: 1 })
      .to(wire, { drawSVG: "0% 100%", duration: 1, ease: "swap" }, 0)
      .to(spark, { duration: 1, ease: "swap", motionPath: { path: wire, align: wire, alignOrigin: [0.5, 0.5] } }, 0)
      .to(spark, { scale: 2.4, autoAlpha: 0, duration: 0.4, ease: "power2.out" }, 0.98)
      .to(wire, { drawSVG: "100% 100%", duration: 0.6, ease: "swap" }, 0.85)
      .add(() => lightChip(chips, s), 0.95);
  };

  // older messages shrink, dim and fan left and right
  const fan = (instant = false) => live.forEach((el, i) => {
    const d = live.length - 1 - i;
    el.dataset.odd = String(d % 2);
    el.classList.toggle("live", d === 0);
    const props = { rotation: d % 2 ? -1.6 : 1.2, scale: 1 - d * 0.035, "--dim": Math.min(d, 3) * 22 };
    if (instant) gsap.set($(".card", el), props); else gsap.to($(".card", el), { ...props, duration: 0.8, ease: "land", overwrite: "auto" });
  });

  msgs.forEach((m, i) => { if (i < SHOW) { m.style.order = String(order++); m.style.display = "block"; live.push(m); } else m.style.display = "none"; });
  fan(true);
  const site = $("[data-build]", root);
  if (site) { buildSite(site, live[live.length - 1], true); if (first) timers.push(gsap.delayedCall(0.9, () => buildSite(site, live[live.length - 1]))); }
  lightChip(chips, live[live.length - 1]?.dataset.s, true);
  if (first) gsap.from(live.map((m) => $(".card", m)), { y: 90, autoAlpha: 0, rotation: 7, scale: 0.82, duration: 1, ease: "pop", stagger: 0.14, delay: 0.5 });

  const step = () => {
    if (!inbox.isConnected) return;
    if (ScrollTrigger.isInViewport(inbox) && !inbox.matches(":hover") && !document.hidden) {
      const state = Flip.getState(live);
      k = (k + 1) % msgs.length;
      const m = msgs[k], old = live.shift();
      if (old) old.style.display = "none";
      m.style.order = String(order++);
      m.style.display = "block";
      live.push(m);
      fan();
      if (site) timers.push(gsap.delayedCall(0.4, () => buildSite(site, m)));
      // the stack reflows: older messages ride up and fan, the oldest leaves
      Flip.from(state, {
        targets: old ? [...live, old] : live, duration: 0.9, ease: "land", absolute: old ? [old] : false,
        onEnter: (els) => { enterMsg(els[0] as HTMLElement, route); },
        onLeave: (els) => { gsap.fromTo(els, { autoAlpha: 1 }, { autoAlpha: 0, yPercent: -60, duration: 0.5, ease: "swap", onComplete: () => { gsap.set(els, { clearProps: "all" }); (els as HTMLElement[]).forEach((e) => { e.style.display = "none"; }); } }); },
      });
    }
    // long enough for the made-up site to finish and be read before the next message
    timers.push(gsap.delayedCall(6.4, step));
  };
  timers.push(gsap.delayedCall(6, step));
}

/* ---------- the hero's made-up sites: one built for whoever sent the latest message ---------- */

let buildTl: gsap.core.Timeline | null = null;
function buildSite(b: HTMLElement, msg: HTMLElement | undefined, instant = false) {
  const who = msg ? $("em", msg)?.textContent ?? "" : "";
  const site = $$<HTMLElement>(".ms", b).find((s) => s.dataset.who === who);
  if (!site) return;
  const prev = $$<HTMLElement>(".ms.on", b).filter((s) => s !== site);
  const url = $('[data-b="url"]', b)!, status = $('[data-b="status"]', b)!, prog = $(".b-prog i", b);
  const view = $(".b-view", b)!, inner = $(".ms-in", site)!, cursor = $(".b-cursor", b)!;
  const head = $(".ms-h", site)!, text = head.dataset.head ?? "";
  const nav = $(".ms-nav", site)!, kick = $(".ms-kick", site)!, sub = $(".ms-sub", site)!, acts = $(".ms-acts", site)!, cta = $(".ms-cta", site)!;
  const art = $(".ms-art", site)!, artBits = $$(".ms-art svg > *", site);
  const secH = $(".ms-sec-h", site)!, cards = $$(".ms-card", site), foot = $(".ms-foot", site)!;
  const parts = $$(".sk", site);
  const show = () => { prev.forEach((p) => p.classList.remove("on")); site.classList.add("on"); url.textContent = site.dataset.domain ?? ""; };
  buildTl?.kill();
  if (instant || reduce()) {
    show(); head.textContent = text; status.textContent = "Live"; b.classList.remove("building"); site.classList.remove("is-sk");
    gsap.set([inner, ...parts, ...artBits, prog, cta, status, cursor], { clearProps: "transform,opacity,visibility" });
    return;
  }
  const done = (...els: Element[]) => () => els.forEach((e) => e.classList.add("done"));
  // the cursor points at what is being made; measured inside the window, which is turned a little
  const point = (el: Element, d = 0.4) => () => {
    const r = el.getBoundingClientRect(), o = b.getBoundingClientRect();
    gsap.to(cursor, { x: r.left - o.left + Math.min(36, r.width * 0.5), y: r.top - o.top + r.height * 0.55, duration: d, ease: "swap" });
  };
  const down = () => Math.max(0, Math.min(inner.scrollHeight - view.clientHeight, secH.offsetTop - 14));
  buildTl = gsap.timeline({ defaults: { ease: "land" } })
    .to(view, { autoAlpha: 0, duration: 0.22, ease: "power1.in" })
    .add(() => {
      show(); site.classList.add("is-sk"); parts.forEach((p) => p.classList.remove("done"));
      head.textContent = ""; status.textContent = "Building"; b.classList.add("building");
    })
    .set(inner, { y: 0 })
    .set(artBits, { scale: 0, transformOrigin: "50% 50%" })
    .set(prog, { scaleX: 0 })
    .set(parts, { autoAlpha: 0, y: 10 })
    .set(view, { autoAlpha: 1 })
    // the layout goes down as grey blocks
    .to(parts, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.025 })
    .to(prog, { scaleX: 1, duration: 3.2, ease: "power1.inOut" }, "<")
    .set(cursor, { autoAlpha: 1, x: () => b.clientWidth * 0.7, y: () => b.clientHeight * 0.85 }, "<0.2")
    // then it fills in: the nav, the headline typed, the words, the picture, the buttons
    .add(point(nav, 0.35))
    .add(done(nav), "+=0.3")
    .add(point(head))
    .to(head, { duration: 0.75, scrambleText: { text, chars: "lowerCase", speed: 0.7, revealDelay: 0.1 } }, "+=0.15")
    .add(done(kick, sub), "-=0.3")
    .add(done(art), "-=0.1")
    .to(artBits, { scale: 1, duration: 0.5, ease: "pop", stagger: 0.03 }, "<")
    .add(point(cta, 0.3), "<0.1")
    .add(done(acts), "+=0.25")
    .fromTo(cta, { scale: 0.7 }, { scale: 1, duration: 0.45, ease: "pop" }, "<")
    // a look down the page: the cards and footer fill in, then back to the top
    .to(cursor, { autoAlpha: 0, duration: 0.25 }, "+=0.1")
    .to(inner, { y: () => -down(), duration: 0.7, ease: "power2.inOut" }, "<")
    .add(done(secH), "-=0.35")
    .add(() => cards.forEach((c, i) => gsap.delayedCall(i * 0.12, () => c.classList.add("done"))), "-=0.2")
    .add(done(foot), "+=0.35")
    .to(inner, { y: 0, duration: 0.7, ease: "power2.inOut" }, "+=0.35")
    .add(() => { status.textContent = "Live"; b.classList.remove("building"); site.classList.remove("is-sk"); }, "-=0.15")
    .fromTo(status, { scale: 0.6 }, { scale: 1, duration: 0.4, ease: "pop" }, "<");
}

/* ---------- the services street ---------- */

/** one service plays as it arrives: its name decodes, their message lands, our reply answers */
function panelTl(p: HTMLElement) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: "land" } });
  const h = $("h3", p);
  if (h) titleTl(h, tl, 0);
  const card = $(".msg .card", p), reply = $(".reply", p), meta = $(".meta", p);
  if (meta) tl.fromTo(meta, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6 }, 0.2);
  if (card) {
    const text = $(".p", card)!, g = $(".gloss", card), send = $(".send", card);
    const ask = SplitText.create(text, { type: "words", mask: "words" });
    tl.fromTo(card, { y: 70, autoAlpha: 0, rotation: 6, scale: 0.85 }, { y: 0, autoAlpha: 1, rotation: -1.5, scale: 1, duration: 0.75, ease: "pop" }, 0.2)
      .fromTo(ask.words, { yPercent: 110 }, { yPercent: 0, duration: 0.5, stagger: 0.03 }, 0.3);
    if (g) { const t = g.dataset.g || g.textContent || ""; tl.fromTo(steady(g, t), { scrambleText: { text: " " } }, decode(t, text.textContent ?? "", 0.75), 0.45); }
    if (send) tl.fromTo(send, { scale: 0 }, { scale: 1, duration: 0.5, ease: "pop" }, 1.05);
  }
  if (reply) {
    const say = SplitText.create($("p", reply)!, { type: "words", mask: "words" });
    tl.fromTo(reply, { autoAlpha: 0, scale: 0.7, y: 26, rotation: -4 }, { autoAlpha: 1, scale: 1, y: 0, rotation: 1.2, duration: 0.7, ease: "pop" }, 0.6)
      .fromTo(say.words, { yPercent: 110 }, { yPercent: 0, duration: 0.5, stagger: 0.025 }, 0.7);
  }
  return tl;
}

function street() {
  const sec = $("[data-street]");
  if (!sec) return;
  const track = $(".street-track", sec)!;
  const panels = $$(".sv", track);
  const phs = panels.map((p) => $(".ph", p));
  const imgs = panels.map((p) => $(".ph img", p));
  const chips = $$(".street-head .chip", sec);
  const no = $("[data-street-no]", sec);
  const intro = $(".street-intro", sec), outro = $(".street-outro", sec);
  const tls = panels.map(panelTl);
  const ends = [intro, outro].map((el) => (el ? titleTl($("[data-split]", el)!) : null));
  const played = panels.map(() => false);
  let cur = -1;
  const mark = (k: number) => {
    if (k === cur) return;
    cur = k;
    lightChip(chips, chips[k]?.dataset.s);
    if (no) gsap.to(no, { duration: 0.5, ease: "none", overwrite: true, scrambleText: { text: String(k + 1).padStart(2, "0"), chars: "0123456789", speed: 0.6 } });
  };
  const play = (k: number, want: boolean) => {
    if (want && !played[k]) { played[k] = true; tls[k].timeScale(1).play(); }
    else if (!want && played[k]) { played[k] = false; tls[k].timeScale(1.8).reverse(); }
  };
  const mm = gsap.matchMedia();

  // wide screens: the page pins and the street slides past on a great wheel. Each panel rides the rim, its photo
  // window opens as it comes in, and it plays as it reaches the middle
  mm.add(WIDE_Q, () => {
    sec.classList.add("pinned");
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const tick = () => {
      const x = Number(gsap.getProperty(track, "x")), w = innerWidth, r = w * 3.1;
      const near = sec.getBoundingClientRect().top < innerHeight * 0.55;
      let best = 0, bd = Infinity;
      panels.forEach((p, k) => {
        const vx = p.offsetLeft + x, cx = vx + p.offsetWidth / 2 - w / 2;
        if (Math.abs(cx) < bd) { bd = Math.abs(cx); best = k; }
        const th = Math.asin(gsap.utils.clamp(-0.9, 0.9, cx / r));
        gsap.set(p, { y: r * (1 - Math.cos(th)), rotation: (th * 180) / Math.PI });
        const open = gsap.utils.clamp(0, 1, (w * 1.02 - vx) / (w * 0.42)), side = 50 - 50 * open;
        if (phs[k]) gsap.set(phs[k], { clipPath: `inset(0% ${side}% 0% ${side}% round 24px)` });
        if (imgs[k]) gsap.set(imgs[k], { xPercent: gsap.utils.clamp(-10, 10, (-cx / w) * 12), scale: 1.2 - 0.12 * open });
        if (near && vx < w * 0.8) play(k, true); else if (vx > w * 0.92 || !near) play(k, false);
      });
      if (ends[0]) near ? ends[0].timeScale(1).play() : ends[0].timeScale(1.8).reverse();
      if (ends[1] && outro) (near && outro.offsetLeft + x < w * 0.8) ? ends[1].timeScale(1).play() : ends[1].timeScale(1.8).reverse();
      mark(best);
    };
    const slide = gsap.to(track, {
      x: () => -dist(), ease: "none", onUpdate: tick,
      scrollTrigger: { id: "street", trigger: sec, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1, onRefresh: tick },
    });
    ScrollTrigger.create({ trigger: sec, start: "top bottom", end: "top top", onUpdate: tick });
    // the street rises into place as the hero leaves
    gsap.fromTo(track, { y: 160 }, { y: 0, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "top top", scrub: true } });
    tick();
    chips.forEach((c, i) => c.addEventListener("click", () => {
      const st = slide.scrollTrigger!, p = panels[i];
      const x = gsap.utils.clamp(0, dist(), p.offsetLeft + p.offsetWidth / 2 - innerWidth / 2);
      const y = st.start + (x / (dist() || 1)) * (st.end - st.start);
      lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: "smooth" });
    }));
    return () => { sec.classList.remove("pinned"); gsap.set([...panels, ...phs, ...imgs].filter(Boolean), { clearProps: "transform,clipPath" }); };
  });

  // upright phones and tablets with a finger: a row the thumb swipes, one service per swipe. Each one plays as it
  // reaches the middle and plays back if you swipe back past it
  mm.add(SWIPE_Q, () => {
    sec.classList.add("swipe");
    let near = false;
    const tickH = () => {
      const x = track.scrollLeft, w = track.clientWidth;
      let best = 0, bd = Infinity;
      panels.forEach((p, k) => {
        const cx = p.offsetLeft + p.offsetWidth / 2 - x - w / 2;
        if (Math.abs(cx) < bd) { bd = Math.abs(cx); best = k; }
        if (near && cx < w * 0.3) play(k, true); else if (cx > w * 0.6 || !near) play(k, false);
      });
      mark(best);
    };
    const onScroll = () => tickH();
    track.addEventListener("scroll", onScroll, { passive: true });
    ScrollTrigger.create({ trigger: sec, start: "top 70%", end: "bottom top", onToggle: (self) => { near = self.isActive; tickH(); } });
    ends[0]?.progress(1);
    chips.forEach((c, i) => c.addEventListener("click", () => { const p = panels[i]; track.scrollTo({ left: p.offsetLeft + p.offsetWidth / 2 - track.clientWidth / 2, behavior: "smooth" }); }));
    return () => { sec.classList.remove("swipe"); track.removeEventListener("scroll", onScroll); };
  });

  // anything else narrow (a phone on its side, a thin window with a mouse): the street stands up, and each service
  // plays as it scrolls in, its photo window opening under the thumb
  mm.add(STACK_Q, () => {
    [[intro, ends[0]], ...panels.map((p, k) => [p, tls[k]]), [outro, ends[1]]].forEach(([el, t]) => {
      if (el && t) ScrollTrigger.create({ trigger: el as HTMLElement, start: "top 80%", onEnter: () => (t as gsap.core.Timeline).timeScale(1).play(), onLeaveBack: () => (t as gsap.core.Timeline).timeScale(1.8).reverse() });
    });
    phs.forEach((ph, k) => {
      if (!ph) return;
      gsap.fromTo(ph, { clipPath: "inset(0% 30% 0% 30% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 24px)", ease: "none", scrollTrigger: { trigger: ph, start: "top bottom", end: "top 50%", scrub: true } });
      if (imgs[k]) gsap.fromTo(imgs[k], { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1, ease: "none", scrollTrigger: { trigger: ph, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });
}

/* ---------- a pile of photos, dealt onto the table and opened into a fan; tap one to bring it to the front ---------- */

const FAN = [{ x: -108, y: 30, rotation: -9, scale: 0.93 }, { x: 0, y: -10, rotation: -1.5, scale: 1 }, { x: 110, y: 22, rotation: 7.5, scale: 0.95 }];
const FAN_Z = [1, 3, 2];
function piles() {
  $$("[data-pile]").forEach((pile) => {
    const cards = $$(":scope > *", pile);
    const at = (i: number) => { const f = pile.offsetWidth / 340, a = FAN[i], fx = narrow() ? 0.62 : 1; return { x: a.x * f * fx, y: a.y * f, rotation: a.rotation, scale: a.scale }; };
    let ready = false, front = 1;
    cards.forEach((c, i) => gsap.set(c, { zIndex: FAN_Z[i], autoAlpha: 0 }));
    const deal = () => cards.forEach((c, i) => gsap.timeline({ delay: [0.18, 0, 0.09][i], onComplete: () => { if (i === 0) ready = true; } })
      .fromTo(c, { x: 0, y: 300, rotation: 12, scale: 0.86, autoAlpha: 0 }, { x: 0, y: 0, rotation: [-3, 0, 3][i], scale: 0.96, autoAlpha: 1, duration: 0.6, ease: "land" })
      .to(c, { ...at(i), autoAlpha: 1, duration: 0.75, ease: "pop" }, "-=.08"));
    ScrollTrigger.create({ trigger: pile, start: "top 85%", once: true, onEnter: deal });
    cards.forEach((c, i) => {
      c.addEventListener("click", () => {
        if (i === front) return;
        front = i;
        cards.forEach((o, j) => gsap.set(o, { zIndex: j === i ? 4 : FAN_Z[j] }));
        gsap.timeline().to(c, { scale: FAN[i].scale * 1.05, duration: 0.2, ease: "power2.out" }).to(c, { scale: FAN[i].scale, duration: 0.55, ease: "pop" });
      });
      c.addEventListener("pointerenter", () => ready && gsap.to(c, { y: at(i).y - 16, rotation: FAN[i].rotation * 0.6, duration: 0.45, ease: "land", overwrite: "auto" }));
      c.addEventListener("pointerleave", () => ready && gsap.to(c, { y: at(i).y, rotation: FAN[i].rotation, duration: 0.5, ease: "land", overwrite: "auto" }));
    });
  });
}

/* ---------- work: screenshots unmask as they arrive ---------- */

function work() {
  $$("[data-unmask]").forEach((el) => {
    gsap.fromTo(el, { clipPath: "polygon(0% 12%, 100% 0%, 100% 100%, 0% 100%)", y: 60 }, { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", y: 0, duration: 1.3, ease: "land", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    const img = $("img", el);
    if (img) gsap.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1.6, ease: "land", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
}

/* ---------- footer ---------- */

function footer() {
  const top = $("[data-to-top]");
  if (top && !top.dataset.bound) {
    top.dataset.bound = "1";
    top.addEventListener("click", (e) => { e.preventDefault(); lenis ? lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0, behavior: "smooth" }); });
  }
}

/* ---------- lifecycle ---------- */

function bind(first: boolean) {
  rolls();
  magnets();
  pointer();
  if (reduce()) { document.documentElement.classList.remove("js-intro"); return; }
  ctx = gsap.context(() => {
    hero(first);
    // the pinned street first: every trigger below it must be measured with its scroll length in place
    street();
    titles(first);
    domes();
    piles();
    work();
    navTheme();
  });
  document.documentElement.classList.remove("js-intro");
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

/**
 * Tears the motion down: timers, tweens, pins and split headlines go back to the HTML React rendered.
 * The app calls it synchronously just before React removes a page, so a pinned section is never
 * left inside a pin spacer that React does not know about.
 */
export function killMotion() {
  timers.splice(0).forEach((t) => t.kill());
  buildTl?.kill();
  buildTl = null;
  look = null;
  ctx?.revert();
  ctx = null;
  const nav = $("[data-nav]");
  if (nav) gsap.set(nav, { yPercent: 0 });
}

export function startMotion() {
  // the site puts the scroll where it belongs on every page change; the browser restoring an old
  // position after the page was measured is what left the services street stuck off screen
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  (window as Window & { __ahosKillMotion?: () => void }).__ahosKillMotion = killMotion;
  startLenis();
  footer();
  bind(true);
  // images and fonts change the page's height after load: measure again
  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/** Called after each client-side route change, once React has committed the new page. */
export function rebindMotion() {
  killMotion();
  if (!location.hash) lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0);
  requestAnimationFrame(() => {
    bind(false);
    footer();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) lenis ? lenis.scrollTo(t, { offset: -84, immediate: true }) : t.scrollIntoView(); }
    else lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0);
    // the new page rises in for 0.6 s: measure the pins again once it has settled
    timers.push(gsap.delayedCall(0.7, () => ScrollTrigger.refresh()));
  });
}
