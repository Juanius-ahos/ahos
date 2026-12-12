/**
 * The hero's made-up sites. Each lead message in the hero gets a site of its own: an invented business,
 * built in the preview while the message lands. Names, domains and content are fictional.
 */

export type MockArt = "shoe" | "food" | "studio" | "bot" | "booking" | "assistant" | "dashboard" | "token";

export type MockSite = {
  /** the lead message this site answers (LeadMessage.who) */
  who: string;
  brand: string;
  domain: string;
  links: string[];
  kick: string;
  head: string;
  sub: string;
  cta: string;
  cta2: string;
  art: MockArt;
  /** page, text, accent, soft accent, card */
  theme: { bg: string; ink: string; acc: string; soft: string; card: string; onAcc: string };
  /** heavier, rounder or squarer type for each brand */
  feel: "bold" | "soft" | "sharp" | "tech";
  cardsTitle: string;
  cards: { t: string; d: string; b: string }[];
};

export const MOCK_SITES: MockSite[] = [
  {
    who: "Shoe shop", brand: "Stride", domain: "stride-shoes.com", links: ["Men", "Women", "New in", "Sale"],
    kick: "New drop", head: "Fresh pairs, delivered to your door", sub: "Pay cash on delivery, anywhere in the country.",
    cta: "Shop the drop", cta2: "Order on WhatsApp", art: "shoe", feel: "bold",
    theme: { bg: "#f4efe7", ink: "#161616", acc: "#ff4d2e", soft: "#ffd9cf", card: "#ffffff", onAcc: "#ffffff" },
    cardsTitle: "Best sellers",
    cards: [{ t: "Runner One", d: "Light mesh, all day", b: "Add to bag" }, { t: "Court Low", d: "Leather, white sole", b: "Add to bag" }, { t: "Trail X", d: "Grip for every road", b: "Add to bag" }],
  },
  {
    who: "Restaurant", brand: "Saj & Co.", domain: "sajandco.com", links: ["Menu", "Order", "Visit"],
    kick: "Open daily, 12 to 12", head: "Order the menu straight from your phone", sub: "Pick your dishes and send the order on WhatsApp.",
    cta: "See the menu", cta2: "Book a table", art: "food", feel: "soft",
    theme: { bg: "#1d1410", ink: "#f6eadb", acc: "#f2b33d", soft: "#3a2a1f", card: "#2a1e17", onAcc: "#1d1410" },
    cardsTitle: "Tonight's menu",
    cards: [{ t: "Lamb saj", d: "Fresh off the dome", b: "Add" }, { t: "Fattoush", d: "Sumac and crisp bread", b: "Add" }, { t: "Knefeh", d: "Warm, with syrup", b: "Add" }],
  },
  {
    who: "Agency", brand: "Field Office", domain: "fieldoffice.studio", links: ["Work", "Services", "Studio", "Contact"],
    kick: "Brand and digital", head: "We make brands people remember", sub: "Strategy, identity and websites for growing teams.",
    cta: "See our work", cta2: "Start a project", art: "studio", feel: "sharp",
    theme: { bg: "#f1f1ee", ink: "#111111", acc: "#3b4cff", soft: "#dfe2ff", card: "#ffffff", onAcc: "#ffffff" },
    cardsTitle: "Selected work",
    cards: [{ t: "Harbor rebrand", d: "Identity, 2026", b: "View" }, { t: "Atlas app", d: "Product design", b: "View" }, { t: "Moss café", d: "Packaging", b: "View" }],
  },
  {
    who: "Trader", brand: "Bottom Signal", domain: "bottomsignal.bot", links: ["Features", "Alerts", "Join"],
    kick: "Telegram bot", head: "Get pinged the moment a double bottom forms", sub: "Pick your tokens. The bot watches the charts around the clock.",
    cta: "Open in Telegram", cta2: "How it works", art: "bot", feel: "tech",
    theme: { bg: "#0d1420", ink: "#e6eefc", acc: "#2aa8ff", soft: "#16263b", card: "#132033", onAcc: "#04111f" },
    cardsTitle: "Live alerts",
    cards: [{ t: "ETH / USDT", d: "Double bottom, 4h", b: "Track" }, { t: "SOL / USDT", d: "Breakout watch", b: "Track" }, { t: "ARB / USDT", d: "Volume spike", b: "Track" }],
  },
  {
    who: "Clinic", brand: "Pulse Clinic", domain: "pulseclinic.app", links: ["Doctors", "Services", "Book"],
    kick: "Book in 30 seconds", head: "Your next appointment, one tap away", sub: "Pick a doctor and a time. Reminders come by text.",
    cta: "Get the app", cta2: "Book online", art: "booking", feel: "soft",
    theme: { bg: "#eef5f8", ink: "#0f2530", acc: "#1a8fb8", soft: "#cfe8f1", card: "#ffffff", onAcc: "#ffffff" },
    cardsTitle: "Available today",
    cards: [{ t: "Dr. Karam", d: "Dentist, 10:30", b: "Book" }, { t: "Dr. Haddad", d: "Pediatrics, 12:00", b: "Book" }, { t: "Dr. Nassar", d: "Skin care, 16:15", b: "Book" }],
  },
  {
    who: "Retailer", brand: "Lina Home", domain: "linahome.shop", links: ["Living", "Kitchen", "Decor"],
    kick: "We answer 24/7", head: "Ask us anything, any hour, on WhatsApp", sub: "Our assistant knows every product, size and delivery time.",
    cta: "Chat with us", cta2: "Browse the shop", art: "assistant", feel: "soft",
    theme: { bg: "#f7f1ea", ink: "#2a1f18", acc: "#25a65a", soft: "#d3eedc", card: "#ffffff", onAcc: "#ffffff" },
    cardsTitle: "Asked today",
    cards: [{ t: "Oak table in stock?", d: "Yes, 3 left", b: "Ask" }, { t: "Delivery to Jounieh?", d: "Tomorrow", b: "Ask" }, { t: "Can I return it?", d: "Within 14 days", b: "Ask" }],
  },
  {
    who: "Distributor", brand: "Harbor Supply", domain: "harborsupply.io", links: ["Orders", "Stock", "Drivers", "Reports"],
    kick: "Ops dashboard", head: "Every order, truck and invoice in one place", sub: "Built around how the team already works.",
    cta: "Open dashboard", cta2: "Export report", art: "dashboard", feel: "tech",
    theme: { bg: "#f3f4f6", ink: "#111827", acc: "#e0a400", soft: "#fdf0c4", card: "#ffffff", onAcc: "#111827" },
    cardsTitle: "Today",
    cards: [{ t: "128", d: "Orders out", b: "View" }, { t: "14", d: "Trucks on the road", b: "View" }, { t: "3", d: "Late invoices", b: "View" }],
  },
  {
    who: "Token project", brand: "Lumen Stake", domain: "lumenstake.xyz", links: ["Stake", "Pools", "Docs", "Audit"],
    kick: "Audited contracts", head: "Stake in two clicks, with contracts checked", sub: "Connect a wallet, pick a pool, watch rewards land.",
    cta: "Connect wallet", cta2: "Read the audit", art: "token", feel: "tech",
    theme: { bg: "#0b0f14", ink: "#eaf6f4", acc: "#12d3b0", soft: "#123029", card: "#111a20", onAcc: "#04140f" },
    cardsTitle: "Pools",
    cards: [{ t: "LUM / ETH", d: "Flexible", b: "Stake" }, { t: "LUM", d: "30-day lock", b: "Stake" }, { t: "LUM / USDC", d: "90-day lock", b: "Stake" }],
  },
];

export const mockSiteFor = (who: string) => MOCK_SITES.find((s) => s.who === who);
