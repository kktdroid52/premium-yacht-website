import { useState, useEffect, useRef, useCallback } from "react";

// ─── CSS ─────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg-base: #f8f6f2;
    --bg-surface: #ede9e3;
    --accent: #1c3557;
    --accent-on-dark: #93c5fd;
    --text-primary: #0c0c0e;
    --text-muted: rgba(12,12,14,0.52);
    --font-serif: 'Instrument Serif', ui-serif, serif;
    --ease-luxury: cubic-bezier(0.19, 1, 0.22, 1);
    --ease-text: cubic-bezier(0.22, 1, 0.36, 1);
  }

  html, body {
    background: var(--bg-base);
    color: var(--text-primary);
    font-family: var(--font-serif);
    text-transform: uppercase;
    overflow-x: hidden;
    scroll-behavior: smooth;
  }

  .glass {
    background: rgba(255,255,255,0.06);
    backdrop-filter: blur(24px) saturate(160%) brightness(1.08);
    border: 1px solid rgba(255,255,255,0.08);
  }
  .glass-mid {
    background: rgba(255,255,255,0.11);
    backdrop-filter: blur(32px) saturate(180%) brightness(1.1);
    border: 1px solid rgba(255,255,255,0.15);
  }
  .glass-card {
    background: rgba(255,255,255,0.06);
    backdrop-filter: blur(20px) saturate(150%);
    border: 1px solid rgba(255,255,255,0.08);
    box-shadow: 0 4px 24px rgba(0,0,0,0.35), 0 1px 0 rgba(255,255,255,0.06) inset;
    transition: all 0.5s cubic-bezier(0.19,1,0.22,1);
  }
  .glass-card:hover {
    background: rgba(255,255,255,0.11);
    border-color: rgba(255,255,255,0.15);
    box-shadow: 0 8px 48px rgba(0,0,0,0.5);
    transform: translateY(-2px);
  }
  .card {
    background: white;
    border: 1px solid rgba(12,12,14,0.06);
    box-shadow: 0 2px 20px rgba(0,0,0,0.05);
    border-radius: 3px;
    transition: box-shadow 0.5s cubic-bezier(0.19,1,0.22,1), transform 0.5s cubic-bezier(0.19,1,0.22,1);
  }
  .card:hover { box-shadow: 0 8px 48px rgba(0,0,0,0.10); transform: translateY(-2px); }
  .card-accent {
    background: white;
    border: 1.5px solid var(--accent);
    box-shadow: 0 4px 40px rgba(28,53,87,0.10);
    border-radius: 3px;
  }

  @keyframes scrollDot {
    0%   { transform: translateY(0); opacity: 0.7; }
    80%  { transform: translateY(32px); opacity: 0; }
    100% { transform: translateY(32px); opacity: 0; }
  }
  .scroll-dot { animation: scrollDot 2s cubic-bezier(0.19,1,0.22,1) infinite; }

  .yacht-card:hover .yacht-card-video { transform: scale(1.04) !important; }

  .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
  .scrollbar-hide::-webkit-scrollbar { display: none; }

  .navbar-pill {
    position: fixed;
    top: 18px; left: 50%;
    transform: translateX(-50%);
    z-index: 40;
    display: flex; align-items: center;
    height: 52px;
    padding: 0 6px;
    border-radius: 100px;
    background: rgba(248,246,242,0.82);
    backdrop-filter: blur(48px) saturate(210%) brightness(1.04);
    border: 1px solid rgba(255,255,255,0.95);
    box-shadow: 0 8px 40px rgba(0,0,0,0.09), 0 2px 0 rgba(255,255,255,0.75) inset;
    transition: background 0.5s ease, box-shadow 0.5s ease;
    white-space: nowrap;
    max-width: calc(100vw - 160px);
  }
  .navbar-pill.scrolled {
    background: rgba(248,246,242,0.96);
    box-shadow: 0 12px 48px rgba(0,0,0,0.13), 0 2px 0 rgba(255,255,255,0.85) inset;
  }

  .menu-toggle {
    position: fixed;
    top: 18px; right: 20px;
    z-index: 41;
    display: flex; align-items: center; gap: 0.7rem;
    padding: 0 20px;
    height: 52px;
    border-radius: 100px;
    background: rgba(248,246,242,0.82);
    backdrop-filter: blur(48px) saturate(210%);
    border: 1px solid rgba(255,255,255,0.95);
    box-shadow: 0 8px 40px rgba(0,0,0,0.09), 0 2px 0 rgba(255,255,255,0.75) inset;
    color: #0c0c0e;
    font-family: var(--font-serif);
    font-size: 0.68rem;
    letter-spacing: 0.22em;
    cursor: pointer;
    text-transform: uppercase;
    transition: transform 0.8s cubic-bezier(0.16,1,0.3,1), background 0.3s ease;
    border: none;
  }
  .menu-toggle:hover { background: rgba(248,246,242,0.97); }
  .menu-toggle.is-open { transform: translateX(-440px); }
  .menu-toggle-icon {
    display: inline-block;
    font-size: 1.2rem;
    transition: transform 0.6s cubic-bezier(0.16,1,0.3,1);
  }
  .menu-toggle.is-open .menu-toggle-icon { transform: rotate(225deg); }

  .menu-panel {
    position: fixed; top: 0; right: 0;
    width: clamp(280px, 40vw, 440px);
    height: 100%;
    z-index: 40;
    background: var(--bg-base);
    color: var(--text-primary);
    transform: translateX(100%);
    transition: transform 0.8s cubic-bezier(0.16,1,0.3,1);
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 2.5rem;
    overflow: hidden;
  }
  .menu-panel.is-open { transform: translateX(0); }

  .menu-nav { list-style: none; margin: 0; padding: 4rem 0 0; }
  .menu-nav li { overflow: hidden; margin-bottom: 0.2rem; }
  .menu-nav a {
    display: flex; align-items: baseline; gap: 1rem;
    font-family: var(--font-serif);
    font-size: clamp(2rem, 4vw, 3.5rem);
    font-weight: 400; line-height: 1.1;
    text-transform: uppercase; letter-spacing: -0.01em;
    color: var(--text-primary);
    text-decoration: none; cursor: pointer; padding: 0.5rem 0;
    transition: color 0.3s ease;
  }
  .menu-nav a:hover { color: var(--accent); }

  .menu-socials { border-top: 1px solid rgba(12,12,14,0.08); padding-top: 1.5rem; }

  .spec-drawer { background: var(--bg-base); border-left: 1px solid rgba(12,12,14,0.08); }

  .testimonial-rail > * { scroll-snap-align: start; }

  a { text-decoration: none; color: inherit; }
  button { font-family: var(--font-serif); cursor: pointer; }
`;

// ─── DATA ─────────────────────────────────────────────────────────────────────
const YACHTS = [
  {
    id: "ocean-eclipse",
    name: "OCEAN ECLIPSE",
    tagline: "REFINED CRUISING FOR THE DISCERNING FEW",
    tag: "SUPERYACHT",
    videoSrc: null,
    gradient: "linear-gradient(135deg, #0a0f1a 0%, #1c3557 100%)",
    quickSpecs: [
      { label: "LENGTH", value: "28M" },
      { label: "BEAM", value: "6.8M" },
      { label: "SPEED", value: "22 KTS" },
      { label: "GUESTS", value: "UP TO 12" },
    ],
    fullSpecs: {
      DIMENSIONS: ["Length: 28m", "Beam: 6.8m", "Draft: 2.1m", "Displacement: 85T"],
      PERFORMANCE: ["Cruising Speed: 22 knots", "Top Speed: 26 knots", "Range: 2,800nm", "Fuel Capacity: 12,000L"],
      CONSTRUCTION: ["Hull: GRP", "Superstructure: GRP", "Year Built: 2018", "Builder: Feadship"],
      "ONBOARD COMFORT": ["Cabins: 4 En-Suite", "Crew: 5", "Saloon: Open-Plan", "Jacuzzi: Aft Deck"],
      "NAVIGATION & SAFETY": ["GMDSS: Class A", "AIS: Class A", "Radar: Dual", "Autopilot: Garmin"],
    },
  },
  {
    id: "black-sovereign",
    name: "BLACK SOVEREIGN",
    tagline: "POWER AND PRECISION REDEFINED",
    tag: "MOTOR YACHT",
    videoSrc: null,
    gradient: "linear-gradient(135deg, #080c10 0%, #1a2840 100%)",
    quickSpecs: [
      { label: "LENGTH", value: "32M" },
      { label: "BEAM", value: "7.4M" },
      { label: "SPEED", value: "28 KTS" },
      { label: "GUESTS", value: "UP TO 10" },
    ],
    fullSpecs: {
      DIMENSIONS: ["Length: 32m", "Beam: 7.4m", "Draft: 1.9m", "Displacement: 110T"],
      PERFORMANCE: ["Top Speed: 28 knots", "Cruising Speed: 22 knots", "Engines: 2×MTU 12V 4000", "Range: 2,200nm"],
      CONSTRUCTION: ["Hull: Steel & Aluminium", "Year Built: 2020", "Builder: Benetti", "Class: Lloyd's"],
      "ONBOARD COMFORT": ["Cabins: 5 En-Suite", "Crew: 6", "Beach Club: Fold-Down", "Gym: Fully Equipped"],
      "NAVIGATION & SAFETY": ["GMDSS: Class A", "Stabilizers: Gyroscopic", "Tender: 6.5m RIB", "Heli-Pad: Optional"],
    },
  },
  {
    id: "azure-horizon",
    name: "AZURE HORIZON",
    tagline: "WHERE THE SEA MEETS THE SKY",
    tag: "SAILING YACHT",
    videoSrc: null,
    gradient: "linear-gradient(135deg, #0d2035 0%, #1e4870 100%)",
    quickSpecs: [
      { label: "LENGTH", value: "25M" },
      { label: "BEAM", value: "6.2M" },
      { label: "RANGE", value: "4100NM" },
      { label: "BUILD", value: "2021" },
    ],
    fullSpecs: {
      DIMENSIONS: ["Length: 25m", "Beam: 6.2m", "Draft: 3.8m", "Mast Height: 38m"],
      PERFORMANCE: ["Cruising: 12 knots", "Range: 4,100nm", "Sail Area: 450m²", "Engine: Volvo 110HP"],
      CONSTRUCTION: ["Hull: Carbon Fibre", "Year Built: 2021", "Builder: Wally", "Class: Bureau Veritas"],
      "ONBOARD COMFORT": ["Guests: 8", "Crew: 12", "Sun Deck: Jacuzzi", "Saloon: Designer"],
      "NAVIGATION & SAFETY": ["Chartplotter: B&G", "AIS: Class A", "Wind Instruments: Full", "Life Rafts: 2×20"],
    },
  },
];

const TESTIMONIALS = [
  { name: "ALEXANDER VOSS", role: "FOUNDER & INVESTOR", tag: "MONACO WEEKEND", quote: "The service felt effortless. Every request was anticipated before I could voice it. YORCH sets the standard that others fail to match." },
  { name: "ELENA MARCHETTI", role: "PROFESSIONAL SAILOR", tag: "AEGEAN CRUISE", quote: "It combined the discipline of performance sailing with an attention to luxury I hadn't believed possible. An extraordinary experience." },
  { name: "JAMES HARRINGTON", role: "LUXURY TRAVELER", tag: "CARIBBEAN PASSAGE", quote: "I have chartered globally for fifteen years. Nothing has come close to what YORCH delivers—operationally or experientially." },
  { name: "SOFIA LAURENT", role: "CREATIVE DIRECTOR", tag: "SUNSET SERIES", quote: "The aesthetic is impeccable. Every detail—from the linen to the light at dusk—felt considered. I return every season." },
  { name: "MARCUS CHEN", role: "ENTREPRENEUR", tag: "CORPORATE RETREAT", quote: "We hosted our annual board meeting on Azure Horizon. The setting transformed our conversations. Business was never so inspired." },
  { name: "ISABELLE DURAND", role: "FAMILY MEMBER", tag: "ISLAND WEEKEND", quote: "Our children experienced the ocean for the first time aboard YORCH. The crew made it magical. A memory we will hold forever." },
];

const DESTINATIONS = [
  { region: "MEDITERRANEAN", name: "ITALIAN RIVIERA", subtitle: "MONACO · PORTOFINO · CINQUE TERRE", duration: "10 DAYS", season: "SUMMER", desc: "Monaco to Portofino via the Ligurian coastline, touching the Cinque Terre villages and the hidden coves of the Italian Riviera." },
  { region: "CARIBBEAN", name: "LESSER ANTILLES", subtitle: "ANTIGUA · GRENADINES · ST LUCIA", duration: "14 DAYS", season: "WINTER", desc: "From Antigua through the Grenadines, stopping at the volcanic peaks of St Lucia and the unspoiled reefs of the Tobago Cays." },
  { region: "PACIFIC", name: "FRENCH POLYNESIA", subtitle: "TAHITI · MOOREA · BORA BORA", duration: "21 DAYS", season: "YEAR-ROUND", desc: "Tahiti, Moorea, Bora Bora and beyond—the lagoons of the Pacific in the company of a crew who know every anchorage." },
  { region: "ATLANTIC", name: "ARC TRANSATLANTIC", subtitle: "LAS PALMAS · BARBADOS", duration: "18 DAYS", season: "NOVEMBER", desc: "The grand ocean passage from Las Palmas to Barbados, an open-water crossing for those who seek the elemental." },
  { region: "ADRIATIC", name: "DALMATIAN ISLANDS", subtitle: "DUBROVNIK · HVAR · KOTOR", duration: "7 DAYS", season: "SPRING", desc: "Croatia's hidden islands and Montenegro's Bay of Kotor—ancient walls, turquoise water, and near-complete solitude." },
  { region: "SCANDINAVIA", name: "NORWEGIAN FJORDS", subtitle: "GEIRANGERFJORD · ARCTIC CIRCLE", duration: "12 DAYS", season: "SUMMER", desc: "Geirangerfjord, Nærøyfjord, and the Arctic Circle—glacial silence interrupted only by falling waterfalls." },
];

const ACADEMY_MODULES = [
  { num: "01", title: "OCEAN NAVIGATION", desc: "Master celestial and electronic navigation across open water passages.", pct: 75 },
  { num: "02", title: "METEOROLOGY", desc: "Read the sky, the sea state, and weather patterns with professional precision.", pct: 60 },
  { num: "03", title: "SEAMANSHIP", desc: "Advanced boat handling, anchoring, docking, and heavy-weather procedures.", pct: 85 },
  { num: "04", title: "RACE TACTICS", desc: "Start strategies, mark rounding, and tactical decision-making in competition.", pct: 50 },
  { num: "05", title: "ENGINEERING SYSTEMS", desc: "Mechanical, electrical, and hydraulic systems aboard large vessels.", pct: 40 },
  { num: "06", title: "LEADERSHIP AT SEA", desc: "Command presence, crew communication, and crisis management.", pct: 70 },
];

const FAQ_ITEMS = [
  { q: "HOW DOES MEMBERSHIP WORK?", a: "YORCH membership operates on an annual basis across three tiers: Signature, Commodore, and Founders' Circle. Each tier grants progressive levels of access to our fleet, racing programme, and concierge services. Applications are reviewed by our membership committee quarterly." },
  { q: "WHAT VESSELS ARE IN THE FLEET?", a: "Our fleet comprises three exceptional vessels: Ocean Eclipse (28m superyacht), Black Sovereign (32m motor yacht), and Azure Horizon (25m sailing yacht). Each is maintained to the highest classification standards and staffed by professional crew year-round." },
  { q: "CAN I CHARTER FOR CORPORATE EVENTS?", a: "Yes. YORCH provides full corporate charter services including board retreats, client entertaining, product launches, and incentive programmes. Our concierge team manages every detail from arrival logistics to onboard catering and audio-visual requirements." },
  { q: "IS YORCH AVAILABLE INTERNATIONALLY?", a: "Our fleet operates across the Mediterranean, Caribbean, and Pacific year-round, following seasonal schedules. Members also have access to our partner network of vetted charter vessels in destinations beyond our primary routes." },
  { q: "HOW DO I JOIN THE RACING PROGRAMME?", a: "The racing programme is available from Commodore tier membership upward. Participants join our offshore and inshore race calendar, with coaching available through the YORCH Academy. Prior sailing experience is assessed at application." },
  { q: "WHAT DOES THE CONCIERGE SERVICE COVER?", a: "Everything. From provisioning and berthing reservations to customs clearance, crew briefings, helicopter transfers, and shore excursions. Your concierge is available around the clock and holds relationships with ports and suppliers across our operational waters." },
];

// ─── COMPONENTS ───────────────────────────────────────────────────────────────

// Anchor SVG Logo
const AnchorLogo = ({ color = "#1c3557", size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="10" cy="5" r="2.4" stroke={color} strokeWidth="1.5" />
    <line x1="10" y1="7.4" x2="10" y2="16" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <path d="M5 11 Q10 14 15 11" stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <line x1="7" y1="16" x2="13" y2="16" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// Section Eyebrow
const Eyebrow = ({ children, dark = false }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
    <div style={{ width: 40, height: 1, background: dark ? "rgba(147,197,253,0.6)" : "var(--accent)" }} />
    <span style={{ fontSize: 10, letterSpacing: "0.3em", color: dark ? "rgba(147,197,253,0.85)" : "rgba(12,12,14,0.45)" }}>
      {children}
    </span>
  </div>
);

// ── HEADER ────────────────────────────────────────────────────────────────────
function Header({ menuOpen, onBlogOpen, onFleetOpen, onJourneysOpen, onMembershipOpen, onAboutOpen }) {
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [joinHovered, setJoinHovered] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: "JOURNEYS", handler: onJourneysOpen },
    { label: "FLEET", handler: onFleetOpen },
    { label: "MEMBERSHIP", handler: onMembershipOpen },
    { label: "ABOUT US", handler: onAboutOpen },
    { label: "BLOG", handler: onBlogOpen },
  ];

  return (
    <div className={`navbar-pill ${scrolled ? "scrolled" : ""}`}>
      {/* Logo */}
      <div style={{ borderRight: "1px solid rgba(12,12,14,0.08)", padding: "0 20px 0 14px", height: "100%", display: "flex", alignItems: "center", gap: 10 }}>
        <AnchorLogo />
        <span style={{ fontSize: 16, letterSpacing: "0.28em", color: "#0c0c0e" }}>YORCH</span>
      </div>

      {/* Nav Links */}
      {navLinks.map(({ label, handler }) => (
        <a
          key={label}
          onClick={(e) => { e.preventDefault(); handler(); }}
          onMouseEnter={() => setHovered(label)}
          onMouseLeave={() => setHovered(null)}
          style={{
            padding: "0 16px", height: "100%", fontSize: 10, letterSpacing: "0.18em",
            color: hovered === label ? "#0c0c0e" : "rgba(12,12,14,0.55)",
            display: "flex", alignItems: "center", cursor: "pointer",
            transition: "color 0.2s ease",
          }}
        >
          {label}
        </a>
      ))}

      {/* Join Button */}
      <div style={{ padding: "0 6px", flexShrink: 0 }}>
        <button
          onMouseEnter={() => setJoinHovered(true)}
          onMouseLeave={() => setJoinHovered(false)}
          style={{
            background: joinHovered ? "#253f63" : "#1c3557",
            borderRadius: 100, padding: "9px 22px", fontSize: 10,
            color: "white", border: "none",
            transform: menuOpen ? "translateX(calc(-1 * clamp(280px, 40vw, 440px)))" : "none",
            transition: "background 0.3s ease, transform 0.3s ease",
            letterSpacing: "0.18em",
          }}
        >
          JOIN THE CLUB
        </button>
      </div>
    </div>
  );
}

// ── STAGGERED MENU ────────────────────────────────────────────────────────────
function StaggeredMenu({ isOpen, onToggle, onFleetOpen, onMembershipOpen }) {
  const navItems = [
    { label: "HOME", action: null },
    { label: "OUR FLEET", action: onFleetOpen },
    { label: "MEMBERSHIP", action: onMembershipOpen },
    { label: "REGATTAS & EVENTS", action: null },
    { label: "ACADEMY", action: null },
    { label: "CONTACT", action: null },
  ];

  return (
    <>
      {/* Toggle button */}
      <button className={`menu-toggle ${isOpen ? "is-open" : ""}`} onClick={onToggle}>
        <span className="menu-toggle-icon">{isOpen ? "×" : "+"}</span>
        <span style={{ fontSize: "0.68rem", letterSpacing: "0.22em" }}>{isOpen ? "CLOSE" : "MENU"}</span>
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div
          onClick={onToggle}
          style={{ position: "fixed", inset: 0, zIndex: 38, background: "rgba(0,0,0,0.3)" }}
        />
      )}

      {/* Panel */}
      <div className={`menu-panel ${isOpen ? "is-open" : ""}`}>
        <nav>
          <ul className="menu-nav">
            {navItems.map(({ label, action }) => (
              <li key={label}>
                <a onClick={(e) => {
                  e.preventDefault();
                  if (action) { action(); onToggle(); }
                  else onToggle();
                }}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="menu-socials">
          <span style={{ fontSize: "0.6rem", letterSpacing: "0.35em", color: "var(--accent)", marginBottom: "0.75rem", display: "block" }}>FOLLOW</span>
          <div style={{ display: "flex", gap: "1.5rem" }}>
            {["INSTAGRAM", "FACEBOOK", "TWITTER"].map(s => (
              <a key={s} style={{ fontSize: "0.7rem", letterSpacing: "0.2em", color: "rgba(12,12,14,0.4)", transition: "color 0.3s" }}
                onMouseEnter={e => e.target.style.color = "#0c0c0e"} onMouseLeave={e => e.target.style.color = "rgba(12,12,14,0.4)"}>
                {s}
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// ── HERO ──────────────────────────────────────────────────────────────────────
function Hero({ menuOpen }) {
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    const onScroll = () => setScrolled(window.scrollY > 100);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener("scroll", onScroll); };
  }, []);

  const lines = [
    { text: "THE OCEAN", style: "normal" },
    { text: "IS YOURS.", style: "italic" },
    { text: "CLAIM IT", style: "normal" },
    { text: "NOW.", style: "italic" },
  ];

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 0 }}>
      {/* Hero background image */}
      <img
        src="/images/hero-bg.jpg"
        alt=""
        style={{
          position: "absolute", inset: 0, width: "100%", height: "100%",
          objectFit: "cover", objectPosition: "center",
        }}
      />

      {/* Gradient overlay */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 1,
        background: "linear-gradient(to bottom, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.05) 50%, rgba(0,0,0,0.45) 100%)",
      }} />

      {/* Hero text */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none",
      }}>
        <div style={{
          position: "absolute", top: "50%", left: "clamp(24px, 6vw, 96px)",
          transform: "translateY(-52%)",
          display: "flex", flexDirection: "column", alignItems: "flex-start",
          maxWidth: "clamp(340px, 48vw, 640px)",
          opacity: visible ? 1 : 0,
          transition: "opacity 0.9s ease",
        }}>
          {/* Eyebrow */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24,
            opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(20px)",
            transition: "opacity 0.9s ease 0.1s, transform 0.9s var(--ease-text) 0.1s" }}>
            <div style={{ width: 28, height: 1, background: "rgba(255,255,255,0.5)" }} />
            <span style={{ fontSize: 9, letterSpacing: "0.35em", color: "rgba(255,255,255,0.7)" }}>
              PRIVATE MEMBERSHIP · EST. 1975
            </span>
          </div>

          {/* Headline */}
          {lines.map((line, i) => (
            <div key={i} style={{ overflow: "hidden" }}>
              <div style={{
                fontStyle: line.style,
                fontSize: "clamp(48px, 9.5vw, 130px)", fontWeight: 400, lineHeight: 0.91,
                letterSpacing: "-0.01em", color: "white",
                textShadow: "0 4px 32px rgba(0,0,0,0.35)",
                opacity: visible ? 1 : 0,
                transform: visible ? "none" : "translateY(40px)",
                transition: `opacity 0.96s ease ${0.12 + i * 0.12}s, transform 0.96s var(--ease-text) ${0.12 + i * 0.12}s`,
              }}>
                {line.text}
              </div>
            </div>
          ))}

          {/* Subtext */}
          <div style={{
            marginTop: 28, fontSize: "clamp(10px,1vw,11px)", letterSpacing: "0.2em",
            maxWidth: 340, lineHeight: 1.9, color: "rgba(255,255,255,0.6)",
            textShadow: "0 2px 8px rgba(0,0,0,0.3)",
            opacity: visible ? 1 : 0,
            transform: visible ? "none" : "translateY(30px)",
            transition: "opacity 0.96s ease 0.6s, transform 0.96s var(--ease-text) 0.6s",
          }}>
            A PRIVATE WORLD ON OPEN WATER. CURATED VOYAGES, THREE EXTRAORDINARY VESSELS,
            AND A CIRCLE OF MEMBERS WHO UNDERSTAND THAT TRUE LUXURY HAS NO HORIZON.
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      {!scrolled && (
        <div style={{
          position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 12, zIndex: 2,
        }}>
          <div style={{ width: 1, height: 48, background: "rgba(255,255,255,0.2)", overflow: "hidden", position: "relative" }}>
            <div className="scroll-dot" style={{
              width: 3, height: 3, borderRadius: "50%",
              background: "rgba(255,255,255,0.6)", position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
            }} />
          </div>
          <span style={{ fontSize: 9, letterSpacing: "0.3em", color: "rgba(255,255,255,0.3)" }}>SCROLL</span>
        </div>
      )}

      {/* Join sticky */}
      <button
        className="glass-mid"
        style={{
          position: "fixed", bottom: 32, right: 32, zIndex: 50,
          padding: "clamp(12px,1.2vw,16px) clamp(24px,3vw,40px)",
          fontSize: "clamp(11px,1vw,14px)", letterSpacing: "0.2em", color: "white",
          border: "none", borderRadius: 2,
          transform: menuOpen ? "translateX(calc(-1 * clamp(260px,38vw,420px)))" : "none",
          transition: "transform 0.8s var(--ease-luxury)",
        }}
      >
        JOIN THE CLUB
      </button>
    </div>
  );
}

// ── BRAND MANIFESTO ───────────────────────────────────────────────────────────
function BrandManifesto({ onAboutOpen }) {
  const [vis, setVis] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.2 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section style={{ position: "relative", overflow: "hidden", minHeight: "100vh" }}>
      {/* Ocean gradient BG */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(160deg, #0a1628 0%, #1c3557 40%, #0d2035 70%, #081018 100%)",
      }} />
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `radial-gradient(ellipse at 20% 50%, rgba(28,53,87,0.3) 0%, transparent 60%)`,
      }} />

      {/* Content */}
      <div style={{
        position: "relative", zIndex: 10,
        display: "flex", alignItems: "center", justifyContent: "flex-end",
        minHeight: "100vh",
        padding: "clamp(80px,10vw,140px) clamp(24px,6vw,96px)",
      }}>
        <div
          ref={ref}
          className="glass-card"
          style={{
            maxWidth: 520, padding: "clamp(36px,4vw,56px)", borderRadius: 4,
            opacity: vis ? 1 : 0, transform: vis ? "none" : "translateY(40px)",
            transition: "opacity 0.96s ease, transform 0.96s var(--ease-text)",
          }}
        >
          <Eyebrow dark>THE YORCH PHILOSOPHY</Eyebrow>
          <h2 style={{ fontSize: "clamp(32px,4vw,64px)", fontWeight: 400, lineHeight: 0.95, letterSpacing: "-0.01em", color: "white", marginBottom: 32 }}>
            PRIVATE ACCESS.<br /><em>OPEN HORIZONS.</em>
          </h2>
          <p style={{ fontSize: 11, lineHeight: 1.9, letterSpacing: "0.14em", color: "rgba(255,255,255,0.6)" }}>
            WE CURATE EXPERIENCES FOR THOSE WHO EXPECT STILLNESS, POWER, AND PRECISION AT SEA.
            SINCE 1975, THOSE WHO DEMAND THE FINEST HAVE TRUSTED ONE NAME.
          </p>
          <button
            onClick={onAboutOpen}
            style={{
              marginTop: 40, padding: "14px 36px",
              background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: 2, backdropFilter: "blur(8px)", color: "white",
              fontSize: 10, letterSpacing: "0.25em",
              transition: "background 0.3s ease",
            }}
            onMouseEnter={e => e.target.style.background = "rgba(255,255,255,0.15)"}
            onMouseLeave={e => e.target.style.background = "rgba(255,255,255,0.08)"}
          >
            OUR STORY
          </button>
        </div>
      </div>
    </section>
  );
}

// ── EXPERIENCES ───────────────────────────────────────────────────────────────
function Experiences() {
  const experiences = [
    { cat: "PRIVATE CHARTER", title: "VESSEL & CREW", desc: "Custom itineraries across the Mediterranean to the Pacific, with a dedicated crew anticipating every need." },
    { cat: "RACING PROGRAM", title: "OFFSHORE & INSHORE", desc: "Join our competitive racing calendar—offshore passages and technical inshore regattas." },
    { cat: "CONCIERGE", title: "24 / 7 ACCESS", desc: "Every detail handled — provisioning, berthing, customs clearance, and shore-side arrangements." },
  ];

  return (
    <section style={{ position: "relative", overflow: "hidden", minHeight: "100vh" }}>
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(135deg, #08111d 0%, #142238 50%, #1c3557 100%)",
      }} />
      <div style={{
        position: "relative", zIndex: 10,
        display: "grid", gridTemplateColumns: "1fr 1fr",
        minHeight: "100vh", padding: "clamp(80px,10vw,140px) clamp(24px,6vw,96px)",
        gap: 80, alignContent: "center",
      }}>
        {/* Left */}
        <div>
          <Eyebrow dark>CURATED FOR MEMBERS</Eyebrow>
          <h2 style={{ fontSize: "clamp(36px,4.5vw,72px)", fontWeight: 400, lineHeight: 0.95, color: "white" }}>
            LIFE BEYOND<br />THE HORIZON
          </h2>
        </div>

        {/* Right */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {experiences.map((exp, i) => (
            <ExperienceCard key={i} {...exp} delay={i * 0.12} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ExperienceCard({ cat, title, desc, delay }) {
  const [vis, setVis] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.2 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="glass-card"
      style={{
        padding: "24px 28px",
        opacity: vis ? 1 : 0,
        transform: vis ? "none" : "translateX(30px)",
        transition: `opacity 0.6s ease ${delay}s, transform 0.6s var(--ease-luxury) ${delay}s`,
      }}
    >
      <div style={{ fontSize: 8, letterSpacing: "0.3em", color: "rgba(147,197,253,0.7)", marginBottom: 8 }}>{cat}</div>
      <div style={{ fontSize: 18, color: "white", letterSpacing: "0.05em", marginBottom: 12 }}>{title}</div>
      <div style={{ fontSize: 10, lineHeight: 1.8, letterSpacing: "0.15em", color: "rgba(255,255,255,0.55)" }}>{desc}</div>
    </div>
  );
}

// ── YACHT SPECS ───────────────────────────────────────────────────────────────
function YachtSpecs({ onFleetOpen }) {
  const [selectedYacht, setSelectedYacht] = useState(null);

  return (
    <section style={{ backgroundColor: "var(--bg-base)", padding: "clamp(80px,10vw,140px) clamp(24px,6vw,96px)" }}>
      {/* Header */}
      <div style={{ marginBottom: 48 }}>
        <Eyebrow>THE FLEET</Eyebrow>
        <h2 style={{ fontSize: "clamp(40px,6vw,80px)", fontWeight: 400, color: "#0c0c0e", lineHeight: 0.95 }}>
          THREE VESSELS.<br />ONE STANDARD.
        </h2>
      </div>

      {/* Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {YACHTS.map((yacht, i) => (
          <YachtCard key={yacht.id} yacht={yacht} delay={i * 0.12} onQuickSpecs={() => setSelectedYacht(yacht.id)} />
        ))}
      </div>

      {/* Compare */}
      <div style={{ textAlign: "center", marginTop: 48 }}>
        <button
          onClick={onFleetOpen}
          style={{
            background: "var(--accent)", color: "white",
            padding: "14px 40px", fontSize: 10, letterSpacing: "0.22em",
            borderRadius: 2, border: "none",
          }}
        >
          COMPARE ALL THREE
        </button>
      </div>

      {/* Spec Drawer */}
      {selectedYacht && (
        <SpecDrawer yachtId={selectedYacht} onClose={() => setSelectedYacht(null)} />
      )}
    </section>
  );
}

function YachtCard({ yacht, delay, onQuickSpecs }) {
  const [vis, setVis] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="yacht-card"
      style={{
        position: "relative", overflow: "hidden",
        borderRadius: 4, border: "1px solid rgba(12,12,14,0.06)",
        background: "white",
        opacity: vis ? 1 : 0,
        transform: vis ? "none" : "translateY(40px)",
        transition: `opacity 0.7s ease ${delay}s, transform 0.7s var(--ease-luxury) ${delay}s, box-shadow 0.5s ease`,
      }}
    >
      {/* Yacht image (portrait 9:16) */}
      <div style={{ aspectRatio: "9/16", overflow: "hidden", position: "relative" }}>
        <img
          className="yacht-card-video"
          src={`/images/${yacht.id}.jpg`}
          alt={yacht.name}
          style={{
            width: "100%", height: "100%", objectFit: "cover", objectPosition: "center",
            transition: "transform 0.8s var(--ease-luxury)",
          }}
        />
        {/* Bottom gradient */}
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(to top, rgba(10,15,26,0.85) 0%, rgba(0,0,0,0.1) 60%, transparent 100%)",
        }} />
        {/* Tag */}
        <div style={{
          position: "absolute", top: 16, right: 16,
          background: "rgba(0,0,0,0.2)", backdropFilter: "blur(8px)",
          borderRadius: 100, padding: "6px 14px",
          fontSize: 8, letterSpacing: "0.3em", color: "white",
          border: "1px solid rgba(255,255,255,0.15)",
        }}>
          {yacht.tag}
        </div>
        {/* Info */}
        <div style={{ position: "absolute", bottom: 20, left: 20 }}>
          <div style={{ fontSize: 8, letterSpacing: "0.25em", color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>
            {yacht.tagline}
          </div>
          <div style={{ fontSize: 17, letterSpacing: "0.08em", color: "white" }}>{yacht.name}</div>
        </div>
      </div>

      {/* Info panel */}
      <div style={{ background: "white", padding: "24px 24px 28px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "8px 4px", marginBottom: 20 }}>
          {yacht.quickSpecs.map(spec => (
            <div key={spec.label}>
              <div style={{ fontSize: 8, letterSpacing: "0.25em", color: "rgba(12,12,14,0.38)", marginBottom: 2 }}>{spec.label}</div>
              <div style={{ fontSize: 12, letterSpacing: "0.1em", color: "var(--accent)" }}>{spec.value}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={onQuickSpecs}
            style={{
              flex: 1, background: "var(--accent)", color: "white",
              padding: "10px 0", fontSize: 9, letterSpacing: "0.2em",
              borderRadius: 2, border: "none",
            }}
          >
            QUICK SPECS
          </button>
          <button style={{
            flex: 1, background: "transparent",
            border: "1px solid rgba(12,12,14,0.5)", color: "rgba(12,12,14,0.5)",
            padding: "10px 0", fontSize: 9, letterSpacing: "0.2em", borderRadius: 2,
          }}>
            FULL SHEET
          </button>
        </div>
      </div>
    </div>
  );
}

function SpecDrawer({ yachtId, onClose }) {
  const yacht = YACHTS.find(y => y.id === yachtId);
  if (!yacht) return null;

  return (
    <>
      {/* Backdrop */}
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 199, background: "rgba(0,0,0,0.4)" }} />
      {/* Panel */}
      <div
        className="spec-drawer"
        style={{
          position: "fixed", top: 0, right: 0, width: 440, height: "100vh",
          zIndex: 200, overflowY: "auto",
          padding: 40,
          animation: "slideIn 0.6s cubic-bezier(0.19,1,0.22,1)",
        }}
      >
        <style>{`@keyframes slideIn { from { transform: translateX(440px); } to { transform: none; } }`}</style>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: "0.3em", color: "var(--accent)", marginBottom: 4 }}>SPECIFICATIONS</div>
            <div style={{ fontSize: 24, letterSpacing: "0.05em" }}>{yacht.name}</div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none", border: "1px solid rgba(12,12,14,0.15)",
              borderRadius: 100, padding: "8px 16px", fontSize: 14, cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>

        {Object.entries(yacht.fullSpecs).map(([cat, specs]) => (
          <div key={cat} style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 8, letterSpacing: "0.35em", color: "var(--accent)", marginBottom: 12 }}>{cat}</div>
            {specs.map(s => (
              <div key={s} style={{
                fontSize: 10, letterSpacing: "0.12em", color: "rgba(12,12,14,0.65)",
                padding: "8px 0", borderBottom: "1px solid rgba(12,12,14,0.06)",
              }}>
                {s}
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

// ── TESTIMONIALS ──────────────────────────────────────────────────────────────
function Testimonials() {
  return (
    <section style={{ background: "var(--bg-base)", padding: "clamp(80px,10vw,140px) 0" }}>
      <div style={{ padding: "0 clamp(24px,6vw,96px)", marginBottom: 48 }}>
        <Eyebrow>MEMBER VOICES</Eyebrow>
        <h2 style={{ fontSize: "clamp(36px,5vw,72px)", fontWeight: 400, color: "#0c0c0e", lineHeight: 0.95 }}>
          THOSE WHO KNOW.
        </h2>
      </div>
      <div
        className="testimonial-rail scrollbar-hide"
        style={{
          display: "flex", overflowX: "auto", scrollSnapType: "x mandatory",
          gap: 20, paddingLeft: "clamp(24px,6vw,96px)", paddingRight: "clamp(24px,6vw,96px)",
        }}
      >
        {TESTIMONIALS.map((t, i) => (
          <TestimonialCard key={i} {...t} delay={i * 0.07} />
        ))}
      </div>
    </section>
  );
}

function TestimonialCard({ name, role, tag, quote, delay }) {
  const [vis, setVis] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="card"
      style={{
        flexShrink: 0, width: "clamp(280px,30vw,380px)", padding: 36,
        opacity: vis ? 1 : 0,
        transform: vis ? "none" : "translateX(40px)",
        transition: `opacity 0.6s ease ${delay}s, transform 0.6s var(--ease-luxury) ${delay}s`,
      }}
    >
      <p style={{ fontStyle: "italic", fontSize: 12, lineHeight: 1.9, color: "rgba(12,12,14,0.7)", marginBottom: 28 }}>
        "{quote}"
      </p>
      <div style={{ width: 24, height: 1, background: "var(--accent)", marginBottom: 20 }} />
      <div style={{ fontSize: 11, letterSpacing: "0.2em", color: "#0c0c0e", marginBottom: 4 }}>{name}</div>
      <div style={{ fontSize: 9, letterSpacing: "0.2em", color: "rgba(12,12,14,0.4)" }}>
        {role} · {tag}
      </div>
    </div>
  );
}

// ── MEMBERSHIP ────────────────────────────────────────────────────────────────
function Membership({ onMembershipOpen }) {
  const tiers = [
    {
      tier: "SIGNATURE", level: "ENTRY LEVEL", price: "$24,000", period: "/ YEAR",
      features: ["DEDICATED BERTH ACCESS", "RACE ENTRY DISCOUNTS", "CONCIERGE HOTLINE", "2 GUEST PASSES / YEAR"],
      cls: "card", accent: false, delay: 0,
    },
    {
      tier: "COMMODORE", level: "MOST POPULAR", price: "$48,000", period: "/ YEAR",
      badge: "MOST POPULAR",
      features: ["UNLIMITED FLEET ACCESS", "FULL RACE PROGRAMME", "CONCIERGE PRIORITY LINE", "6 GUEST PASSES / YEAR"],
      cls: "card-accent", accent: true, delay: 0.08,
    },
    {
      tier: "FOUNDERS' CIRCLE", level: "INVITATION ONLY", price: null, period: "",
      features: ["FLEET RESERVED PRIORITY", "ACADEMY ALL-ACCESS", "PERSONAL CAPTAIN ON CALL", "UNLIMITED GUEST PASSES"],
      cls: "card", accent: false, delay: 0.16,
    },
  ];

  return (
    <section style={{ background: "var(--bg-base)", padding: "clamp(80px,10vw,140px) clamp(24px,6vw,96px)" }}>
      <div style={{ marginBottom: 48 }}>
        <Eyebrow>MEMBERSHIP</Eyebrow>
        <h2 style={{ fontSize: "clamp(40px,6vw,80px)", fontWeight: 400, color: "#0c0c0e", lineHeight: 0.95 }}>
          SELECT YOUR TIER.
        </h2>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "start" }}>
        {/* Left: Tier cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {tiers.map((tier, i) => (
            <MembershipCard key={i} tier={tier} onApply={onMembershipOpen} />
          ))}
        </div>

        {/* Right: Sticky video panel */}
        <div style={{ position: "sticky", top: 120 }}>
          <div style={{
            position: "relative", overflow: "hidden",
            height: 560,
          }}>
            {/* Membership salon image */}
            <img
              src="/images/membership-salon.jpg"
              alt="Ocean Eclipse Main Salon"
              style={{
                position: "absolute", inset: 0, width: "100%", height: "100%",
                objectFit: "cover", objectPosition: "center",
              }}
            />
            <div style={{
              position: "absolute", bottom: 0, left: 0, right: 0, height: "80%",
              background: "linear-gradient(to top, rgba(5,10,20,0.9) 0%, rgba(5,10,20,0.6) 40%, transparent 80%)",
            }} />
            {/* Floating text */}
            <div style={{ position: "absolute", bottom: 0, left: 0, padding: 32 }}>
              <div style={{ fontSize: 8, letterSpacing: "0.3em", color: "rgba(147,197,253,0.85)", marginBottom: 12 }}>
                OCEAN ECLIPSE — MAIN SALON
              </div>
              <p style={{ fontSize: 11, lineHeight: 1.8, color: "rgba(255,255,255,0.7)", maxWidth: 280 }}>
                EVERY CABIN IS A STUDY IN RESTRAINT. EVERY VIEW IS THE OPEN SEA.
              </p>
              <button
                onClick={onMembershipOpen}
                className="glass-mid"
                style={{
                  marginTop: 20, padding: "12px 28px", color: "white",
                  fontSize: 9, letterSpacing: "0.2em", border: "none", borderRadius: 2,
                }}
              >
                APPLY FOR MEMBERSHIP
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MembershipCard({ tier, onApply }) {
  const [vis, setVis] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={tier.cls}
      style={{
        padding: 32,
        opacity: vis ? 1 : 0,
        transform: vis ? "none" : "translateX(-30px)",
        transition: `opacity 0.6s ease ${tier.delay}s, transform 0.6s var(--ease-luxury) ${tier.delay}s`,
      }}
    >
      {tier.badge && (
        <div style={{
          display: "inline-block", background: "var(--accent)", color: "white",
          fontSize: 8, letterSpacing: "0.3em", padding: "4px 12px",
          borderRadius: 2, marginBottom: 16,
        }}>
          {tier.badge}
        </div>
      )}
      <div style={{ fontSize: 8, letterSpacing: "0.3em", color: "rgba(12,12,14,0.4)", marginBottom: 4 }}>{tier.tier}</div>
      <div style={{ fontSize: 9, letterSpacing: "0.25em", color: "var(--accent)", marginBottom: 16 }}>{tier.level}</div>

      {tier.price ? (
        <div style={{ marginBottom: 20 }}>
          <span style={{ fontSize: 40, color: tier.accent ? "var(--accent)" : "#0c0c0e", fontWeight: 400 }}>{tier.price}</span>
          <span style={{ fontSize: 9, color: "rgba(12,12,14,0.4)", marginLeft: 4 }}>{tier.period}</span>
        </div>
      ) : (
        <div style={{ fontSize: 16, letterSpacing: "0.1em", color: "#0c0c0e", marginBottom: 20 }}>
          BY INVITATION
        </div>
      )}

      <div style={{ marginBottom: 24 }}>
        {tier.features.map(f => (
          <div key={f} style={{
            fontSize: 9, letterSpacing: "0.15em", color: "rgba(12,12,14,0.65)",
            padding: "6px 0", borderBottom: "1px solid rgba(12,12,14,0.06)",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <span style={{ color: "var(--accent)", fontSize: 8 }}>—</span> {f}
          </div>
        ))}
      </div>

      <button
        onClick={onApply}
        style={{
          width: "100%", background: "var(--accent)", color: "white",
          padding: 12, fontSize: 9, letterSpacing: "0.2em",
          border: "none", borderRadius: 2,
        }}
      >
        APPLY NOW
      </button>
    </div>
  );
}

// ── ACADEMY ───────────────────────────────────────────────────────────────────
function Academy() {
  return (
    <section style={{ position: "relative", overflow: "hidden", minHeight: "100vh" }}>
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(135deg, #060d16 0%, #112030 50%, #1c3557 100%)",
      }} />

      <div style={{ position: "relative", zIndex: 10, padding: "clamp(80px,10vw,140px) clamp(24px,6vw,96px)" }}>
        <div style={{ marginBottom: 60 }}>
          <div style={{ fontSize: 10, letterSpacing: "0.3em", color: "rgba(147,197,253,0.85)", marginBottom: 16 }}>YORCH ACADEMY</div>
          <h2 style={{ fontSize: "clamp(40px,6vw,80px)", fontWeight: 400, lineHeight: 0.9, color: "white", maxWidth: 600 }}>
            MASTER THE<br />SEA.<br /><em>MASTER<br />YOURSELF.</em>
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginTop: 48 }}>
          {ACADEMY_MODULES.map((mod, i) => (
            <AcademyCard key={i} module={mod} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function AcademyCard({ module: mod, index }) {
  const [vis, setVis] = useState(false);
  const [barAnim, setBarAnim] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVis(true); setTimeout(() => setBarAnim(true), 200 + index * 100); }
    }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="glass-mid"
      style={{
        padding: "28px 28px 24px", borderRadius: 4,
        opacity: vis ? 1 : 0,
        transform: vis ? "none" : "translateY(20px)",
        transition: `opacity 0.6s ease ${index * 0.08}s, transform 0.6s var(--ease-luxury) ${index * 0.08}s`,
      }}
    >
      <div style={{ fontSize: 64, color: "rgba(255,255,255,0.08)", lineHeight: 1, marginBottom: -8 }}>{mod.num}</div>
      <div style={{ fontSize: 8, letterSpacing: "0.35em", color: "rgba(147,197,253,0.6)", marginBottom: 10 }}>MODULE</div>
      <div style={{ fontSize: 13, letterSpacing: "0.12em", color: "white", marginBottom: 8 }}>{mod.title}</div>
      <div style={{ fontSize: 9, lineHeight: 1.8, color: "rgba(255,255,255,0.5)" }}>{mod.desc}</div>
      <div style={{ marginTop: 16 }}>
        <div style={{ height: 2, background: "rgba(255,255,255,0.08)", borderRadius: 1, overflow: "hidden" }}>
          <div style={{
            height: "100%", background: "var(--accent)", borderRadius: 1,
            width: barAnim ? `${mod.pct}%` : "0%",
            transition: `width 1.2s ease ${index * 0.1}s`,
          }} />
        </div>
      </div>
    </div>
  );
}

// ── CONCIERGE FORM ────────────────────────────────────────────────────────────
function ConciergeForm() {
  const [form, setForm] = useState({});
  const inputStyle = {
    width: "100%", background: "rgba(12,12,14,0.04)", border: "1px solid rgba(12,12,14,0.1)",
    color: "#0c0c0e", fontSize: 11, letterSpacing: "0.12em", padding: "14px 16px", borderRadius: 2,
    fontFamily: "var(--font-serif)",
  };
  const labelStyle = { fontSize: 8, letterSpacing: "0.3em", color: "rgba(12,12,14,0.5)", marginBottom: 6, display: "block" };

  return (
    <section style={{ background: "var(--bg-base)", padding: "clamp(80px,10vw,140px) clamp(24px,6vw,96px)" }}>
      <div style={{ textAlign: "center", marginBottom: 56 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 24 }}>
          <div style={{ width: 24, height: 1, background: "var(--accent)" }} />
          <span style={{ fontSize: 10, letterSpacing: "0.3em", color: "rgba(12,12,14,0.45)" }}>PRIVATE CONCIERGE</span>
          <div style={{ width: 24, height: 1, background: "var(--accent)" }} />
        </div>
        <h2 style={{ fontSize: "clamp(40px,6vw,80px)", fontWeight: 400, color: "#0c0c0e", lineHeight: 0.95 }}>
          CHARTER A<br />MOMENT.
        </h2>
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", background: "white", border: "1px solid rgba(12,12,14,0.06)", boxShadow: "0 4px 40px rgba(0,0,0,0.06)", borderRadius: 4, padding: "clamp(32px,5vw,56px)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
          <div><label style={labelStyle}>FULL NAME</label><input style={inputStyle} placeholder="Your name" /></div>
          <div><label style={labelStyle}>EMAIL ADDRESS</label><input style={inputStyle} placeholder="your@email.com" /></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
          <div><label style={labelStyle}>PHONE NUMBER</label><input style={inputStyle} placeholder="+1 000 000 0000" /></div>
          <div>
            <label style={labelStyle}>PREFERRED VESSEL</label>
            <select style={{ ...inputStyle, appearance: "none" }}>
              <option>OCEAN ECLIPSE</option>
              <option>BLACK SOVEREIGN</option>
              <option>AZURE HORIZON</option>
              <option>NO PREFERENCE</option>
            </select>
          </div>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>DESTINATION OR REGION</label>
          <input style={inputStyle} placeholder="Mediterranean, Caribbean..." />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>PREFERRED DATES</label>
          <input style={inputStyle} placeholder="Please specify or note flexibility" />
        </div>
        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>ADDITIONAL REQUESTS</label>
          <textarea style={{ ...inputStyle, resize: "vertical" }} rows={4} placeholder="Share any particular wishes or requirements..." />
        </div>

        <button style={{
          width: "100%", background: "var(--accent)", color: "white",
          padding: 16, fontSize: 10, letterSpacing: "0.25em", borderRadius: 2, border: "none",
          transition: "transform 0.2s ease",
        }}
          onMouseEnter={e => e.target.style.transform = "scale(1.01)"}
          onMouseLeave={e => e.target.style.transform = "none"}
        >
          SUBMIT REQUEST
        </button>

        <p style={{ fontSize: 8, letterSpacing: "0.2em", color: "rgba(12,12,14,0.35)", textAlign: "center", marginTop: 16 }}>
          ALL ENQUIRIES ARE HANDLED WITH THE STRICTEST CONFIDENCE.
        </p>
      </div>
    </section>
  );
}

// ── FAQ ───────────────────────────────────────────────────────────────────────
function Faq() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section style={{ background: "var(--bg-base)", padding: "clamp(80px,10vw,140px) clamp(24px,6vw,96px)" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <Eyebrow>FAQ</Eyebrow>
        <h2 style={{ fontSize: "clamp(36px,5vw,72px)", fontWeight: 400, color: "#0c0c0e", lineHeight: 0.95, marginBottom: 48 }}>
          WHAT YOU NEED TO KNOW.
        </h2>

        {FAQ_ITEMS.map((item, i) => (
          <div key={i} style={{ borderBottom: "1px solid rgba(12,12,14,0.08)" }}>
            <div
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
              style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                cursor: "pointer", paddingTop: 24, paddingBottom: openIndex === i ? 0 : 24,
              }}
            >
              <span style={{ fontSize: 12, letterSpacing: "0.12em", color: openIndex === i ? "#0c0c0e" : "rgba(12,12,14,0.6)" }}>
                {item.q}
              </span>
              <span style={{
                fontSize: 18, color: "var(--accent)",
                transform: openIndex === i ? "rotate(180deg)" : "none",
                transition: "transform 0.4s ease",
                display: "inline-block",
              }}>↓</span>
            </div>
            <div style={{
              overflow: "hidden",
              maxHeight: openIndex === i ? 300 : 0,
              transition: "max-height 0.4s ease",
            }}>
              <p style={{
                fontSize: 10, lineHeight: 1.9, letterSpacing: "0.15em",
                color: "rgba(12,12,14,0.52)", paddingBottom: 24, paddingTop: 12,
                textTransform: "none",
              }}>
                {item.a}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── PRESS STRIP ───────────────────────────────────────────────────────────────
function PressStrip() {
  const outlets = ["CONDÉ NAST TRAVELLER", "ROBB REPORT", "MOTOR YACHT", "OCEAN LIVING", "FINANCIAL TIMES WEEKEND"];
  return (
    <section style={{
      borderTop: "1px solid rgba(12,12,14,0.07)", borderBottom: "1px solid rgba(12,12,14,0.07)",
      padding: "clamp(28px,4vw,40px) clamp(24px,6vw,96px)",
      background: "var(--bg-base)",
    }}>
      <div style={{ fontSize: 8, letterSpacing: "0.35em", color: "rgba(12,12,14,0.3)", marginBottom: 20, textAlign: "center" }}>
        AS FEATURED IN
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "16px 32px" }}>
        {outlets.map((outlet, i) => (
          <span key={i} style={{ fontSize: 9, letterSpacing: "0.28em", color: "rgba(12,12,14,0.32)" }}>
            {outlet}
          </span>
        ))}
      </div>
    </section>
  );
}

// ── FOOTER ────────────────────────────────────────────────────────────────────
function Footer() {
  const navLinks = ["JOURNEYS", "FLEET", "MEMBERSHIP", "ACADEMY", "BLOG"];
  const serviceLinks = ["PRIVATE CHARTER", "CORPORATE EVENTS", "RACE PROGRAMME", "CONCIERGE", "PRESS & MEDIA"];
  const linkStyle = { fontSize: 9, letterSpacing: "0.2em", color: "rgba(255,255,255,0.4)", textDecoration: "none", cursor: "pointer", transition: "color 0.3s ease" };

  return (
    <section style={{ position: "relative", overflow: "hidden", minHeight: 480 }}>
      {/* BG */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #050a14 0%, #0d1f35 50%, #1c3557 100%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(5,10,20,0.75) 0%, rgba(5,10,20,0.82) 100%)" }} />

      {/* Content */}
      <div style={{ position: "relative", zIndex: 10, padding: "clamp(64px,8vw,100px) clamp(24px,6vw,96px)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "auto 1fr 1fr", gap: 80 }}>
          {/* Logo */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <AnchorLogo color="white" size={20} />
              <span style={{ fontSize: 20, letterSpacing: "0.28em", color: "white" }}>YORCH</span>
            </div>
            <p style={{ fontSize: 9, letterSpacing: "0.28em", color: "rgba(255,255,255,0.4)", marginTop: 16 }}>
              SINCE 1975. THE SEA IS YOURS.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <div style={{ fontSize: 8, letterSpacing: "0.35em", color: "rgba(147,197,253,0.7)", marginBottom: 20 }}>NAVIGATION</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {navLinks.map(l => <a key={l} style={linkStyle} onMouseEnter={e => e.target.style.color = "rgba(255,255,255,0.85)"} onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.4)"}>{l}</a>)}
            </div>
          </div>

          {/* Services */}
          <div>
            <div style={{ fontSize: 8, letterSpacing: "0.35em", color: "rgba(147,197,253,0.7)", marginBottom: 20 }}>SERVICES</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {serviceLinks.map(l => <a key={l} style={linkStyle} onMouseEnter={e => e.target.style.color = "rgba(255,255,255,0.85)"} onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.4)"}>{l}</a>)}
            </div>
          </div>
        </div>

        {/* Bottom strip */}
        <div style={{
          marginTop: 64, paddingTop: 24, borderTop: "1px solid rgba(255,255,255,0.08)",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <span style={{ fontSize: 8, color: "rgba(255,255,255,0.25)" }}>© 2025 YORCH PRIVATE YACHT CLUB. ALL RIGHTS RESERVED.</span>
          <div style={{ display: "flex", gap: 24 }}>
            {["PRIVACY POLICY", "TERMS"].map(l => (
              <a key={l} style={{ fontSize: 8, color: "rgba(255,255,255,0.25)", textDecoration: "none" }}>{l}</a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── FLEET OVERLAY ─────────────────────────────────────────────────────────────
function FleetOverlay({ isOpen, onClose }) {
  const fleetItems = [
    { name: "OCEAN ECLIPSE", img: "/images/ocean-eclipse.jpg", delay: 0, specs: [{ label: "LENGTH", value: "162FT" }, { label: "CRUISING SPEED", value: "14 KNOTS" }, { label: "GUESTS", value: "UP TO 12" }, { label: "CABINS", value: "7 STATEROOMS" }] },
    { name: "BLACK SOVEREIGN", img: "/images/black-sovereign.jpg", delay: 0.12, specs: [{ label: "LENGTH", value: "138FT" }, { label: "TOP SPEED", value: "19 KNOTS" }, { label: "HULL", value: "STEEL & ALUMINIUM" }, { label: "ENGINES", value: "2×MTU 12V 4000" }] },
    { name: "AZURE HORIZON", img: "/images/azure-horizon.jpg", delay: 0.24, specs: [{ label: "LENGTH", value: "120FT" }, { label: "RANGE", value: "4100NM" }, { label: "GUESTS", value: "8+12 CREW" }, { label: "DECK", value: "SUN DECK + JACUZZI" }] },
  ];

  if (!isOpen) return null;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 110,
      display: "flex", flexDirection: "row",
      animation: "fadeIn 0.3s ease",
    }}>
      <style>{`@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }`}</style>

      {fleetItems.map((item, i) => (
        <div key={i} style={{ width: "33.333%", height: "100%", position: "relative", overflow: "hidden" }}>
          <img
            src={item.img}
            alt={item.name}
            style={{
              position: "absolute", inset: 0, width: "100%", height: "100%",
              objectFit: "cover", objectPosition: "center",
              animation: `slideUp${i} 0.9s cubic-bezier(0.19,1,0.22,1) both`,
              animationDelay: `${item.delay}s`,
            }}
          />
          <style>{`
            @keyframes slideUp${i} { from { transform: translateY(100%); } to { transform: none; } }
          `}</style>
          <div style={{
            position: "absolute", bottom: 0, left: 0, right: 0,
            background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 55%)",
            padding: 40,
          }}>
            <div style={{ fontSize: "clamp(28px,2.5vw,44px)", color: "white", letterSpacing: "-0.01em", marginBottom: 20 }}>
              {item.name}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 24px" }}>
              {item.specs.map(s => (
                <div key={s.label}>
                  <div style={{ fontSize: 8, color: "rgba(255,255,255,0.4)", letterSpacing: "0.3em", marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontSize: 13, color: "white", letterSpacing: "0.1em" }}>{s.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}

      {/* Close */}
      <button
        onClick={onClose}
        style={{
          position: "fixed", top: 32, right: 32, zIndex: 120,
          border: "1px solid rgba(255,255,255,0.2)", borderRadius: 100, padding: "12px 28px",
          color: "white", background: "transparent", fontSize: 10, letterSpacing: "0.22em",
          cursor: "pointer",
        }}
      >
        × CLOSE
      </button>
    </div>
  );
}

// ── COOKIE CONSENT ────────────────────────────────────────────────────────────
function CookieConsent() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <div
      className="glass-mid"
      style={{
        position: "fixed", bottom: 24, left: 24, zIndex: 999,
        borderRadius: 4, padding: "20px 24px", maxWidth: 320,
        animation: "slideInUp 0.5s ease",
      }}
    >
      <style>{`@keyframes slideInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }`}</style>
      <p style={{ fontSize: 9, letterSpacing: "0.2em", color: "rgba(255,255,255,0.7)", marginBottom: 16 }}>
        THIS SITE USES COOKIES TO IMPROVE YOUR EXPERIENCE.
      </p>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={() => setVisible(false)}
          style={{
            background: "var(--accent)", color: "white",
            fontSize: 8, padding: "8px 16px", borderRadius: 2, border: "none", cursor: "pointer",
            letterSpacing: "0.15em",
          }}
        >
          ACCEPT
        </button>
        <button
          onClick={() => setVisible(false)}
          style={{
            background: "transparent", color: "rgba(255,255,255,0.7)",
            fontSize: 8, padding: "8px 16px", borderRadius: 2,
            border: "1px solid rgba(255,255,255,0.2)", cursor: "pointer",
            letterSpacing: "0.15em",
          }}
        >
          DECLINE
        </button>
      </div>
    </div>
  );
}

// ── PAGE OVERLAY SHELL ────────────────────────────────────────────────────────
function PageOverlay({ isOpen, onClose, breadcrumb, children }) {
  if (!isOpen) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200,
      backgroundColor: "var(--bg-base)", overflowY: "auto",
      animation: "overlayIn 0.5s cubic-bezier(0.19,1,0.22,1)",
    }}>
      <style>{`@keyframes overlayIn { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }`}</style>

      {/* Sticky header */}
      <div style={{
        position: "sticky", top: 0, zIndex: 10,
        height: 72, backgroundColor: "rgba(248,246,242,0.92)",
        backdropFilter: "blur(24px) saturate(180%)",
        borderBottom: "1px solid rgba(12,12,14,0.07)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 clamp(24px,6vw,80px)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <AnchorLogo />
          <span style={{ fontSize: "clamp(14px,1.5vw,16px)", letterSpacing: "0.28em", color: "#0c0c0e" }}>YORCH</span>
          <span style={{ color: "rgba(12,12,14,0.3)", fontSize: 12 }}>/</span>
          <span style={{ fontSize: 10, letterSpacing: "0.2em", color: "rgba(12,12,14,0.5)" }}>{breadcrumb}</span>
        </div>
        <button
          onClick={onClose}
          style={{
            padding: "9px 22px", fontSize: 10, letterSpacing: "0.2em",
            color: "rgba(12,12,14,0.6)", background: "transparent",
            border: "1px solid rgba(12,12,14,0.1)", borderRadius: 100,
            cursor: "pointer", fontFamily: "var(--font-serif)",
          }}
        >
          × CLOSE
        </button>
      </div>

      {children}
    </div>
  );
}

// ── BLOG PAGE ─────────────────────────────────────────────────────────────────
function Blog({ isOpen, onClose }) {
  const articles = [
    { num: "001", cat: "TRAVEL", title: "THE AMALFI CORRIDOR", date: "MARCH 2025", excerpt: "Following the ancient maritime routes between Positano and Capri, aboard Ocean Eclipse.", img: "/images/blog-amalfi.jpg" },
    { num: "002", cat: "SAILING", title: "ON STILL WATER", date: "FEBRUARY 2025", excerpt: "A meditation on the early morning hours at anchor, when the sea belongs to no one.", img: "/images/blog-still-water.jpg" },
    { num: "003", cat: "DESIGN", title: "THE AEGEAN REWRITTEN", date: "JANUARY 2025", excerpt: "How the islands of the Cyclades have been quietly reimagined for the discerning traveller.", img: "/images/blog-aegean.jpg" },
    { num: "004", cat: "ENGINEERING", title: "HULL DESIGN IN THE AGE OF SILENCE", date: "DECEMBER 2024", excerpt: "The naval architects reshaping what speed and silence mean in modern yacht construction.", img: "/images/blog-hull.jpg" },
  ];

  return (
    <PageOverlay isOpen={isOpen} onClose={onClose} breadcrumb="JOURNAL">
      {/* Featured */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", minHeight: 480, marginBottom: 0 }}>
        <div style={{
          position: "relative", overflow: "hidden",
          padding: "clamp(48px,6vw,80px)", display: "flex", flexDirection: "column", justifyContent: "flex-end",
        }}>
          <img src="/images/blog-featured.jpg" alt="Featured" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)" }} />
          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ fontSize: 8, letterSpacing: "0.3em", color: "rgba(147,197,253,0.8)", marginBottom: 12, background: "rgba(255,255,255,0.1)", display: "inline-block", padding: "4px 10px", borderRadius: 2 }}>FEATURED</div>
            <div style={{ fontSize: 9, letterSpacing: "0.2em", color: "rgba(255,255,255,0.5)", marginBottom: 16 }}>FEBRUARY 2025</div>
            <div style={{ width: 40, height: 1, background: "rgba(147,197,253,0.4)", marginBottom: 16 }} />
            <h2 style={{ fontSize: "clamp(28px,3.5vw,48px)", color: "white", fontWeight: 400, lineHeight: 1, marginBottom: 16 }}>THE OCEAN IS A CLASSROOM FOR THOSE WILLING TO LISTEN.</h2>
            <p style={{ fontSize: 10, lineHeight: 1.8, color: "rgba(255,255,255,0.6)", maxWidth: 380 }}>A journey through the Aegean in the company of experts—navigators, chefs, and those who have given their lives to the sea.</p>
          </div>
        </div>
        <div style={{ background: "white", padding: "clamp(48px,6vw,80px)", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
          <p style={{ fontStyle: "italic", fontSize: 18, lineHeight: 1.5, color: "#0c0c0e", marginBottom: 32, maxWidth: 360 }}>
            "The Mediterranean does not give itself easily to those who rush."
          </p>
          <div style={{ width: 40, height: 1, background: "var(--accent)", marginBottom: 24 }} />
          <a style={{ fontSize: 9, letterSpacing: "0.22em", color: "var(--accent)", cursor: "pointer" }}>CONTINUE READING →</a>
        </div>
      </div>

      {/* Articles grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24, padding: "clamp(40px,5vw,64px)" }}>
        {articles.map((art, i) => (
          <div key={i} className="card" style={{ overflow: "hidden" }}>
            <div style={{ height: 180, position: "relative", overflow: "hidden" }}>
              <img src={art.img} alt={art.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)" }} />
              <div style={{ position: "absolute", top: 24, left: 24, fontSize: 8, letterSpacing: "0.3em", color: "rgba(147,197,253,0.9)" }}>{art.cat}</div>
              <div style={{ position: "absolute", bottom: 16, right: 16, fontSize: 32, color: "rgba(255,255,255,0.15)" }}>{art.num}</div>
            </div>
            <div style={{ padding: 24 }}>
              <div style={{ fontSize: 8, letterSpacing: "0.2em", color: "rgba(12,12,14,0.4)", marginBottom: 8 }}>{art.date}</div>
              <h3 style={{ fontSize: 16, fontWeight: 400, color: "#0c0c0e", marginBottom: 12, lineHeight: 1.2 }}>{art.title}</h3>
              <p style={{ fontSize: 10, lineHeight: 1.8, color: "rgba(12,12,14,0.6)", marginBottom: 16, textTransform: "none" }}>{art.excerpt}</p>
              <a style={{ fontSize: 9, letterSpacing: "0.2em", color: "var(--accent)", cursor: "pointer" }}>READ MORE →</a>
            </div>
          </div>
        ))}
      </div>
    </PageOverlay>
  );
}

// ── JOURNEYS PAGE ─────────────────────────────────────────────────────────────
function JourneysPage({ isOpen, onClose }) {
  return (
    <PageOverlay isOpen={isOpen} onClose={onClose} breadcrumb="JOURNEYS">
      <div style={{ padding: "clamp(48px,6vw,80px)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, marginBottom: 0 }}>
        <div>
          <h2 style={{ fontSize: "clamp(36px,5vw,72px)", fontWeight: 400, color: "#0c0c0e", lineHeight: 0.95 }}>
            THE WORLD'S FINEST WATERS.<br />YOUR ITINERARY.
          </h2>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <p style={{ fontSize: 11, lineHeight: 1.9, color: "rgba(12,12,14,0.65)", marginBottom: 24 }}>
            EACH VOYAGE IS COMPOSED WITH THE SAME CARE AS A MUSICAL SCORE — EVERY PASSAGE, PORT, AND PAUSE CHOSEN FOR ITS PARTICULAR QUALITY OF LIGHT AND SILENCE.
          </p>
          <button style={{ alignSelf: "flex-start", background: "var(--accent)", color: "white", padding: "12px 28px", fontSize: 9, letterSpacing: "0.22em", borderRadius: 2, border: "none" }}>
            REQUEST A CUSTOM VOYAGE
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(360px,1fr))", gap: 2 }}>
        {DESTINATIONS.map((dest, i) => (
          <DestinationCard key={i} dest={dest} />
        ))}
      </div>
    </PageOverlay>
  );
}

const DESTINATION_IMAGES = {
  "MEDITERRANEAN": "/images/journey-mediterranean.jpg",
  "CARIBBEAN": "/images/journey-caribbean.jpg",
  "PACIFIC": "/images/journey-pacific.jpg",
  "ATLANTIC": "/images/journey-atlantic.jpg",
  "ADRIATIC": "/images/journey-adriatic.jpg",
  "SCANDINAVIA": "/images/journey-scandinavia.jpg",
};

function DestinationCard({ dest }) {
  const [hover, setHover] = useState(false);
  return (
    <div className="card" style={{ overflow: "hidden" }}>
      <div style={{ height: 200, position: "relative", overflow: "hidden" }}>
        <img src={DESTINATION_IMAGES[dest.region]} alt={dest.name} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 60%, transparent 100%)" }} />
        <div style={{ position: "absolute", top: 20, left: 20 }}>
          <div style={{ fontSize: 8, letterSpacing: "0.35em", color: "rgba(147,197,253,0.85)" }}>{dest.region}</div>
        </div>
        <div style={{ position: "absolute", bottom: 20, left: 20 }}>
          <div style={{ fontSize: "clamp(20px,3vw,32px)", color: "white", fontWeight: 400, lineHeight: 1 }}>{dest.name}</div>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", marginTop: 4 }}>{dest.subtitle}</div>
        </div>
      </div>
      <div style={{ padding: "28px 32px" }}>
        <div style={{ display: "flex", gap: 32, marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 8, letterSpacing: "0.25em", color: "rgba(12,12,14,0.4)", marginBottom: 4 }}>DURATION</div>
            <div style={{ fontSize: 11, letterSpacing: "0.1em", color: "#0c0c0e" }}>{dest.duration}</div>
          </div>
          <div>
            <div style={{ fontSize: 8, letterSpacing: "0.25em", color: "rgba(12,12,14,0.4)", marginBottom: 4 }}>SEASON</div>
            <div style={{ fontSize: 11, letterSpacing: "0.1em", color: "#0c0c0e" }}>{dest.season}</div>
          </div>
        </div>
        <p style={{ fontSize: 11, lineHeight: 1.9, color: "rgba(12,12,14,0.7)", marginBottom: 24, textTransform: "none" }}>{dest.desc}</p>
        <button style={{
          fontSize: 9, letterSpacing: "0.2em", color: "var(--accent)", background: "none", border: "none", cursor: "pointer",
          paddingBottom: 2, borderBottom: hover ? "1px solid var(--accent)" : "1px solid transparent",
          transition: "border-color 0.3s ease",
        }}
          onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
          REQUEST ITINERARY
        </button>
      </div>
    </div>
  );
}

// ── MEMBERSHIP PAGE ───────────────────────────────────────────────────────────
function MembershipPage({ isOpen, onClose }) {
  const tiers = [
    { name: "SIGNATURE", price: "$24,000 / YEAR", features: ["DEDICATED BERTH ACCESS", "RACE ENTRY DISCOUNTS", "CONCIERGE HOTLINE", "2 GUEST PASSES / YEAR"], style: "light" },
    { name: "COMMODORE", price: "$48,000 / YEAR", features: ["UNLIMITED FLEET ACCESS", "FULL RACE PROGRAMME", "CONCIERGE PRIORITY LINE", "6 GUEST PASSES / YEAR"], style: "dark" },
    { name: "FOUNDERS' CIRCLE", price: "BY INVITATION ONLY", features: ["FLEET RESERVED PRIORITY", "ACADEMY ALL-ACCESS", "PERSONAL CAPTAIN ON CALL", "UNLIMITED GUEST PASSES"], style: "light" },
  ];
  const perks = ["PRIVATE BERTHS", "CAPTAIN ON CALL", "RACE ENTRIES", "PROVISIONING"];

  return (
    <PageOverlay isOpen={isOpen} onClose={onClose} breadcrumb="MEMBERSHIP">
      <div style={{ padding: "clamp(48px,6vw,80px) clamp(24px,6vw,80px) clamp(32px,4vw,48px)" }}>
        <h2 style={{ fontSize: "clamp(36px,5vw,72px)", fontWeight: 400, color: "#0c0c0e", lineHeight: 0.95, marginBottom: 24 }}>
          BECOME A MEMBER.
        </h2>
        <p style={{ fontSize: 11, lineHeight: 1.9, color: "rgba(12,12,14,0.6)", maxWidth: 480, marginBottom: 24 }}>
          ACCESS IS BY APPLICATION. MEMBERSHIP IS A COMMITMENT TO A LIFE SHAPED BY THE SEA.
        </p>
        <button style={{ background: "var(--accent)", color: "white", padding: "12px 28px", fontSize: 9, letterSpacing: "0.22em", borderRadius: 2, border: "none" }}>
          APPLY NOW
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 24, padding: "0 clamp(24px,6vw,80px) clamp(32px,4vw,48px)" }}>
        {tiers.map((tier, i) => (
          <div key={i} style={{
            padding: 40, borderRadius: 3,
            background: tier.style === "dark" ? "#1c3557" : "white",
            border: tier.style === "dark" ? "none" : "1px solid rgba(12,12,14,0.06)",
            boxShadow: tier.style === "dark" ? "0 8px 48px rgba(28,53,87,0.3)" : "0 2px 20px rgba(0,0,0,0.05)",
            color: tier.style === "dark" ? "white" : "#0c0c0e",
          }}>
            {tier.style === "dark" && (
              <div style={{ fontSize: 8, letterSpacing: "0.3em", color: "rgba(147,197,253,0.85)", marginBottom: 16, display: "inline-block", border: "1px solid rgba(147,197,253,0.3)", padding: "4px 10px", borderRadius: 2 }}>MOST POPULAR</div>
            )}
            <div style={{ fontSize: 9, letterSpacing: "0.25em", color: tier.style === "dark" ? "rgba(147,197,253,0.7)" : "rgba(12,12,14,0.4)", marginBottom: 12 }}>{tier.name}</div>
            <div style={{ fontSize: 28, fontWeight: 400, marginBottom: 24, color: tier.style === "dark" ? "white" : "var(--accent)" }}>{tier.price}</div>
            {tier.features.map(f => (
              <div key={f} style={{ fontSize: 9, letterSpacing: "0.15em", color: tier.style === "dark" ? "rgba(255,255,255,0.7)" : "rgba(12,12,14,0.65)", padding: "8px 0", borderBottom: `1px solid ${tier.style === "dark" ? "rgba(255,255,255,0.08)" : "rgba(12,12,14,0.06)"}`, display: "flex", gap: 8 }}>
                <span style={{ color: tier.style === "dark" ? "rgba(147,197,253,0.6)" : "var(--accent)" }}>—</span> {f}
              </div>
            ))}
            <button style={{
              width: "100%", marginTop: 24, padding: 12, fontSize: 9, letterSpacing: "0.2em", borderRadius: 2,
              background: tier.style === "dark" ? "transparent" : "var(--accent)",
              color: tier.style === "dark" ? "white" : "white",
              border: tier.style === "dark" ? "1px solid rgba(255,255,255,0.3)" : "none",
              cursor: "pointer",
            }}>
              APPLY
            </button>
          </div>
        ))}
      </div>

      <div style={{ borderTop: "1px solid rgba(12,12,14,0.07)", padding: "clamp(32px,4vw,48px) clamp(24px,6vw,80px)", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 24 }}>
        {perks.map((perk, i) => (
          <div key={i} style={{ borderTop: "2px solid var(--accent)", paddingTop: 20 }}>
            <div style={{ fontSize: 12, letterSpacing: "0.1em", color: "#0c0c0e", marginBottom: 8 }}>{perk}</div>
            <div style={{ fontSize: 10, lineHeight: 1.7, color: "rgba(12,12,14,0.6)" }}>
              {["Dedicated mooring at partner marinas worldwide.", "A captain available by direct line, around the clock.", "Priority entry to regattas and offshore races.", "Full provisioning handled by our concierge team."][i]}
            </div>
          </div>
        ))}
      </div>
    </PageOverlay>
  );
}

// ── ABOUT PAGE ────────────────────────────────────────────────────────────────
function AboutPage({ isOpen, onClose }) {
  const timeline = [
    { year: "1975", event: "Founded in Monaco by Édouard Marchetti with a single vessel and an unwavering standard of service." },
    { year: "1981", event: "Expanded to a three-vessel fleet serving the Mediterranean exclusively; the Commodore tier introduced." },
    { year: "1994", event: "Transatlantic operations launched; inaugural Caribbean season welcomed members from four continents." },
    { year: "2003", event: "Pacific programme introduced; Polynesia and New Zealand routes established with local pilot partnerships." },
    { year: "2012", event: "Academy programme launched, formalising our sailing education offering for members and the broader community." },
    { year: "2025", event: "Celebrating fifty years, YORCH continues to define private maritime excellence at every latitude." },
  ];

  return (
    <PageOverlay isOpen={isOpen} onClose={onClose} breadcrumb="ABOUT">
      {/* Intro */}
      <div style={{ display: "grid", gridTemplateColumns: "0.6fr 1fr", padding: "clamp(48px,6vw,80px)", gap: 80, alignItems: "start" }}>
        <h2 style={{ fontSize: "clamp(40px,6vw,80px)", fontWeight: 400, color: "#0c0c0e", lineHeight: 0.92 }}>FIFTY YEARS<br />AT SEA.</h2>
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 32 }}>
            {[["50+", "YEARS"], ["3", "VESSELS"], ["12", "COUNTRIES"], ["1,400+", "MEMBERS"]].map(([val, label]) => (
              <div key={label}>
                <div style={{ fontSize: 40, fontWeight: 400, color: "var(--accent)", lineHeight: 1 }}>{val}</div>
                <div style={{ fontSize: 9, letterSpacing: "0.25em", color: "rgba(12,12,14,0.45)", marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 11, lineHeight: 1.9, color: "rgba(12,12,14,0.65)", textTransform: "none" }}>
            YORCH was founded on a single conviction: that the ocean, approached with the right vessel and the right people, reveals a quality of experience available nowhere else on earth.
          </p>
        </div>
      </div>

      {/* Values */}
      <div style={{ borderTop: "1px solid rgba(12,12,14,0.07)", padding: "clamp(32px,4vw,48px) clamp(24px,6vw,80px)", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 32 }}>
        {["DISCRETION", "PRECISION", "HERITAGE", "ADVENTURE"].map((val, i) => (
          <div key={val} style={{ borderTop: "2px solid var(--accent)", paddingTop: 20 }}>
            <div style={{ fontSize: 13, letterSpacing: "0.1em", color: "#0c0c0e", marginBottom: 12 }}>{val}</div>
            <div style={{ fontSize: 10, lineHeight: 1.8, color: "rgba(12,12,14,0.6)" }}>
              {["Every member's presence aboard YORCH is a private matter.", "The sea demands exactness. We offer nothing less.", "Five decades of maritime knowledge, distilled into every voyage.", "The unknown horizon is what we exist to help you reach."][i]}
            </div>
          </div>
        ))}
      </div>

      {/* Timeline */}
      <div style={{ maxWidth: 720, padding: "clamp(32px,4vw,48px) clamp(24px,6vw,80px)" }}>
        <div style={{ fontSize: 8, letterSpacing: "0.35em", color: "var(--accent)", marginBottom: 32 }}>OUR HISTORY</div>
        {timeline.map((t, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "100px 1fr", gap: 24, paddingBottom: 20, paddingTop: 20, borderBottom: "1px solid rgba(12,12,14,0.07)" }}>
            <div style={{ fontSize: 13, letterSpacing: "0.1em", color: "var(--accent)" }}>{t.year}</div>
            <div style={{ fontSize: 11, lineHeight: 1.8, color: "rgba(12,12,14,0.7)", textTransform: "none" }}>{t.event}</div>
          </div>
        ))}
      </div>
    </PageOverlay>
  );
}

// ── APP ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [fleetOpen, setFleetOpen] = useState(false);
  const [blogOpen, setBlogOpen] = useState(false);
  const [journeysOpen, setJourneysOpen] = useState(false);
  const [membershipOpen, setMembershipOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <div style={{ fontFamily: "var(--font-serif)" }}>
      <style>{CSS}</style>

      <Header
        menuOpen={menuOpen}
        onBlogOpen={() => setBlogOpen(true)}
        onFleetOpen={() => setFleetOpen(true)}
        onJourneysOpen={() => setJourneysOpen(true)}
        onMembershipOpen={() => setMembershipOpen(true)}
        onAboutOpen={() => setAboutOpen(true)}
      />

      <Hero menuOpen={menuOpen} fleetOpen={fleetOpen} />

      <StaggeredMenu
        isOpen={menuOpen}
        onToggle={() => setMenuOpen(o => !o)}
        onFleetOpen={() => { setFleetOpen(true); setMenuOpen(false); }}
        onMembershipOpen={() => { setMembershipOpen(true); setMenuOpen(false); }}
      />

      <FleetOverlay isOpen={fleetOpen} onClose={() => setFleetOpen(false)} />

      {/* Scrollable content */}
      <div style={{ position: "relative", zIndex: 25 }}>
        <div style={{ height: "100vh" }} />
        <div style={{ backgroundColor: "var(--bg-base)" }}>
          <BrandManifesto onAboutOpen={() => setAboutOpen(true)} />
          <Experiences />
          <YachtSpecs onFleetOpen={() => setFleetOpen(true)} />
          <Testimonials />
          <Membership onMembershipOpen={() => setMembershipOpen(true)} />
          <Academy />
          <ConciergeForm />
          <Faq />
          <PressStrip />
          <Footer />
        </div>
      </div>

      <CookieConsent />
      <Blog isOpen={blogOpen} onClose={() => setBlogOpen(false)} />
      <JourneysPage isOpen={journeysOpen} onClose={() => setJourneysOpen(false)} />
      <MembershipPage isOpen={membershipOpen} onClose={() => setMembershipOpen(false)} />
      <AboutPage isOpen={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}