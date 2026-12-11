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
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, CustomEase);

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
const ARABIC = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي";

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
    const pieces = $$(".rt", host).map((t) => { const s = SplitText.create(t, { type: ar ? "words" : "chars" }); return s.chars.length ? s.chars : s.words; });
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

function titles(first: boolean) {
  $$("[data-split]").forEach((h) => {
    const lines = $$(":scope > .ln", h);
    const hls = $$("[data-hl]", h);
    const inHero = !!h.closest("[data-hero]");
    const tl = gsap.timeline({ paused: true })
      .from(lines, { yPercent: 70, autoAlpha: 0, rotation: 1.5, duration: 1, ease: "land", stagger: 0.09 }, 0)
      .fromTo(hls, { rotation: -8, scale: 0.86 }, { rotation: -2, scale: 1, duration: 0.95, ease: "pop", stagger: 0.1 }, 0.25);
    if (inHero && first) tl.play(0.05);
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

const dome = (r: number) => `inset(0px round 50% 50% 0% 0% / ${Math.round(r)}px ${Math.round(r)}px 0px 0px)`;
function domes() {
  $$("[data-dome]").forEach((el) => {
    const wrap = el.parentElement as HTMLElement;
    // behind the curve, the colour of whatever section sits above
    const all = $$("section, footer");
    const above = all[all.indexOf(el) - 1];
    if (wrap?.matches(".dome-wrap") && above) wrap.style.background = getComputedStyle(above).backgroundColor;
    const isFoot = el.matches("footer");
    gsap.fromTo(el, { clipPath: () => dome(innerHeight * 0.3) }, {
      clipPath: dome(0), ease: "power2.in",
      scrollTrigger: { trigger: el, start: "top bottom", end: isFoot && el.offsetHeight < innerHeight ? "bottom bottom" : "top top", scrub: true, invalidateOnRefresh: true },
    });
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
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: mark, onRefresh: mark });
  mark();
}

/* ---------- a word that decodes into the next one ---------- */

function cycleWord(box: HTMLElement, words: { text: string; lang?: string }[], every: number, bucket = timers) {
  const el = $("i", box);
  if (!el || words.length < 2) return;
  let k = Math.max(0, words.findIndex((w) => w.text.toUpperCase() === (el.textContent ?? "").toUpperCase()));
  const next = () => {
    k = (k + 1) % words.length;
    const w = words[k], ar = w.lang === "ar";
    el.lang = w.lang ?? "en"; el.dir = ar ? "rtl" : "ltr";
    gsap.timeline()
      .fromTo(box, { rotation: -5, scale: 1.05 }, { rotation: -2, scale: 1, duration: 0.85, ease: "pop" }, 0)
      .to(el, { duration: 0.9, ease: "none", scrambleText: { text: w.text, chars: ar ? ARABIC : LATIN, speed: 0.55, revealDelay: 0.2, tweenLength: true } }, 0);
  };
  const loop = () => { if (box.isConnected) { if (ScrollTrigger.isInViewport(box)) next(); bucket.push(gsap.delayedCall(every, loop)); } };
  bucket.push(gsap.delayedCall(every, loop));
}

/* ---------- the hero: an inbox that keeps filling ---------- */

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
  if (first) gsap.from($$(".lead, .acts, .hero-foot, .screens figure", root), { y: 30, autoAlpha: 0, duration: 1.1, ease: "land", stagger: 0.07, delay: 0.35 });

  // the screens lean with the pointer
  const screens = $(".screens", root);
  if (screens && fine()) {
    const sx = gsap.quickTo(screens, "x", { duration: 1.4, ease: "land" }), sy = gsap.quickTo(screens, "y", { duration: 1.4, ease: "land" });
    const ix = inbox ? gsap.quickTo(inbox, "x", { duration: 1.1, ease: "land" }) : null;
    look = (cx, cy) => { const dx = cx / innerWidth - 0.5, dy = cy / innerHeight - 0.5; sx(dx * -22); sy(dy * -14); ix?.(dx * 16); };
  }

  if (!inbox) return;
  const msgs = $$<HTMLElement>(".msg", inbox);
  const SHOW = innerWidth < 640 ? 2 : 3;
  let order = 0, k = SHOW - 1;
  const live: HTMLElement[] = [];

  const light = (s?: string) => chips.forEach((c) => {
    const on = c.dataset.s === s;
    gsap.to($(".fill", c), { scaleX: on ? 1 : 0, duration: on ? 0.7 : 0.4, ease: on ? "land" : "power2.in", overwrite: "auto" });
    c.classList.toggle("on", on);
  });
  const fan = () => live.forEach((el, i) => {
    const d = live.length - 1 - i;
    el.dataset.odd = String(d % 2);
    el.classList.toggle("live", d === 0);
    gsap.to($(".card", el), { rotation: d % 2 ? -1.6 : 1.2, scale: 1 - d * 0.035, "--dim": Math.min(d, 3) * 22, duration: 0.8, ease: "land", overwrite: "auto" });
  });

  msgs.forEach((m, i) => { if (i < SHOW) { m.style.order = String(order++); live.push(m); } else gsap.set(m, { display: "none" }); });
  fan();
  light(live[live.length - 1]?.dataset.s);
  if (first) gsap.from(live.map((m) => $(".card", m)), { y: 90, autoAlpha: 0, rotation: 7, scale: 0.82, duration: 1, ease: "pop", stagger: 0.14, delay: 0.5 });

  const step = () => {
    if (!inbox.isConnected) return;
    if (ScrollTrigger.isInViewport(inbox) && !inbox.matches(":hover")) {
      k = (k + 1) % msgs.length;
      const m = msgs[k], old = live.shift();
      if (old) gsap.to(old, { autoAlpha: 0, y: -40, duration: 0.45, ease: "power2.in", onComplete: () => { gsap.set(old, { display: "none", clearProps: "y,opacity,visibility" }); } });
      m.style.order = String(order++);
      gsap.set(m, { display: "block" });
      live.push(m);
      gsap.fromTo(m, { y: 90, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: "land", delay: 0.2 });
      gsap.fromTo($(".card", m), { rotation: 7, scale: 0.82 }, { rotation: 1.2, scale: 1, duration: 1, ease: "pop", delay: 0.2 });
      fan();
      light(m.dataset.s);
    }
    timers.push(gsap.delayedCall(3.4, step));
  };
  timers.push(gsap.delayedCall(3.8, step));
}

/* ---------- the services street ---------- */

function street() {
  const sec = $("[data-street]");
  if (!sec) return;
  const track = $(".street-track", sec)!;
  const panels = $$(".sv", track);
  const chips = $$(".street-head .chip", sec);
  const no = $("[data-street-no]", sec);
  const mm = gsap.matchMedia();
  mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
    sec.classList.add("pinned");
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    let cur = -1;
    const mark = (k: number) => {
      if (k === cur) return; cur = k;
      chips.forEach((c, i) => { const on = i === k; c.classList.toggle("on", on); gsap.to($(".fill", c), { scaleX: on ? 1 : 0, duration: on ? 0.6 : 0.35, ease: on ? "land" : "power2.in", overwrite: "auto" }); });
      if (no) no.textContent = String(Math.max(k, 0) + 1).padStart(2, "0");
    };
    const slide = gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: {
        trigger: sec, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: () => {
          const mid = innerWidth / 2;
          let best = 0, bd = Infinity;
          panels.forEach((p, i) => { const r = p.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
          mark(best);
        },
      },
    });
    mark(0);
    // each photo drifts against the street, and each conversation pops in as its panel arrives
    panels.forEach((p) => {
      const img = $("img", p);
      if (img) gsap.fromTo(img, { xPercent: 6 }, { xPercent: -6, ease: "none", scrollTrigger: { trigger: p, containerAnimation: slide, start: "left right", end: "right left", scrub: true } });
      const talk = $$(".talk > *", p);
      gsap.from(talk, { y: 50, autoAlpha: 0, rotation: 5, scale: 0.86, duration: 0.9, ease: "pop", stagger: 0.18, scrollTrigger: { trigger: p, containerAnimation: slide, start: "left 72%", once: true } });
    });
    // the rail jumps to a service
    chips.forEach((c, i) => c.addEventListener("click", () => {
      const st = slide.scrollTrigger!, p = panels[i];
      const x = p.offsetLeft + p.offsetWidth / 2 - innerWidth / 2;
      const y = st.start + (Math.min(Math.max(x, 0), dist()) / (dist() || 1)) * (st.end - st.start);
      lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: "smooth" });
    }));
    return () => sec.classList.remove("pinned");
  });
  mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
    panels.forEach((p) => gsap.from($$(".talk > *", p), { y: 40, autoAlpha: 0, rotation: 4, duration: 0.9, ease: "pop", stagger: 0.15, scrollTrigger: { trigger: p, start: "top 70%", once: true } }));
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
  const w = $("[data-foot-word]");
  if (w && !w.dataset.bound) {
    w.dataset.bound = "1";
    cycleWord(w, [{ text: "English", lang: "en" }, { text: "العربية", lang: "ar" }, { text: "Français", lang: "fr" }], 3, []);
  }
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
    titles(first);
    domes();
    street();
    work();
    navTheme();
  });
  document.documentElement.classList.remove("js-intro");
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

export function startMotion() {
  startLenis();
  footer();
  bind(true);
  // images and fonts change the page's height after load: measure again
  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/** Called after each client-side route change, once React has committed the new page. */
export function rebindMotion() {
  timers.splice(0).forEach((t) => t.kill());
  look = null;
  ctx?.revert();
  ctx = null;
  if (!location.hash) lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0);
  requestAnimationFrame(() => {
    bind(false);
    footer();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) lenis ? lenis.scrollTo(t, { offset: -84, immediate: true }) : t.scrollIntoView(); }
  });
}
