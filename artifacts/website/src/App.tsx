import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { Route, Router, Switch, useLocation } from "wouter";
import { Nav } from "./components/Nav";
import { Footer } from "./components/Footer";
import { Backdrop } from "./components/fx/Backdrop";
import Home from "./pages/Home";
import Services from "./pages/Services";
import ServicePage from "./pages/Service";
import CaseStudy from "./pages/CaseStudy";
import Pricing from "./pages/Pricing";
import FAQ from "./pages/Faq";
import Contact from "./pages/Contact";
import Careers from "./pages/Careers";
import AriaAI from "./pages/AriaAI";
import NotFound from "./pages/NotFound";
import Work from "./pages/Work";
import About from "./pages/About";
import LabPage from "./pages/LabPage";
import FreeCheckPage from "./pages/FreeCheckPage";
import { BASE, caseStudies, routeFor, services, site } from "./site.config";

/**
 * Tells main.tsx the first render has been committed. The motion layer rewrites
 * headlines (SplitText), so it must not start until React has hydrated them,
 * or React sees HTML it did not render and throws error 418.
 */
function Hydrated() {
  useEffect(() => { window.dispatchEvent(new Event("ahos:hydrated")); }, []);
  return null;
}

/**
 * The current path without its trailing slash. Pages are prerendered as /about but served at /about/:
 * read raw, that slash looks like a page change right after hydration, which rebuilt the page and
 * started its motion twice.
 */
function usePagePath() {
  const [loc] = useLocation();
  return loc.replace(/\/+$/, "") || "/";
}

/** Keeps title, description and canonical right after client-side navigation. */
function HeadSync() {
  const loc = usePagePath();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const r = routeFor(loc);
    if (r) {
      document.title = r.title;
      document.querySelector('meta[name="description"]')?.setAttribute("content", r.description);
      document.querySelector('link[rel="canonical"]')?.setAttribute("href", `${site.url}${r.path === "/" ? "/" : r.path + "/"}`);
    }
    import("./motion/motion").then((m) => m.rebindMotion()).catch(() => {});
    window.gtag?.("event", "page_view", { page_path: loc });
  }, [loc]);
  return null;
}

/**
 * Gives each page a short rise-in when a visitor navigates. The first page load is never animated,
 * so the content a visitor (or a speed test) lands on is painted at once.
 */
function RouteFade({ children }: { children: ReactNode }) {
  const loc = usePagePath();
  const first = useRef(true);
  const fade = !first.current;
  useEffect(() => { first.current = false; }, [loc]);
  return <div key={loc} className={fade ? "route-in" : undefined}><Unbind />{children}</div>;
}

/**
 * Lives inside each page. When the page is removed, React runs this cleanup before it takes the page's
 * nodes out of the document, so the motion layer can unpin and unsplit them first.
 */
function Unbind() {
  useLayoutEffect(() => () => { (window as Window & { __ahosKillMotion?: () => void }).__ahosKillMotion?.(); }, []);
  return null;
}

function Routes() {
  return (
    <Switch>
      <Route path="/"><Home /></Route>
      <Route path="/work"><Work /></Route>
      <Route path="/services"><Services /></Route>
      {services.map((s) => <Route key={s.href} path={s.href}><ServicePage s={s} /></Route>)}
      {caseStudies.map((c) => <Route key={c.slug} path={`/work/${c.slug}`}><CaseStudy c={c} /></Route>)}
      <Route path="/pricing"><Pricing /></Route>
      <Route path="/faq"><FAQ /></Route>
      <Route path="/contact"><Contact /></Route>
      <Route path="/careers"><Careers /></Route>
      <Route path="/aria-ai"><AriaAI /></Route>
      <Route path="/about"><About /></Route>
      <Route path="/lab"><LabPage /></Route>
      <Route path="/free-website-check"><FreeCheckPage /></Route>
      <Route><NotFound /></Route>
    </Switch>
  );
}

export default function App({ ssrPath }: { ssrPath?: string }) {
  return (
    <Router base={BASE} ssrPath={ssrPath ? `${BASE}${ssrPath}` : undefined}>
      <Backdrop />
      <a href="#main" className="skip">Skip to content</a>
      <Nav />
      <main id="main">
        <RouteFade><Routes /></RouteFade>
      </main>
      <Footer />
      <HeadSync />
      <Hydrated />
    </Router>
  );
}
