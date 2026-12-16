/* ==========================================================================
   OPERATION McALOO: 30-MINUTE EXECUTIVE WAR ROOM & AI REPLAY
   Complete Act I (Internal Audit) & Act II (External Battlefield) Data
   ========================================================================== */

window.WARROOM_DATA = {
  rationales: [
    "Reduce structural unit cost via local backward integration",
    "Protect vegetarian cultural trust & eliminate cross-contamination risk",
    "Build an inimitable VRIO supply-chain moat before scaling",
    "Capture mass-market youth & family volume against ₹15 street food",
    "Defend operating margins against agricultural inflation shocks",
    "Expand omnichannel reach via McDelivery & highway/Tier-2 growth",
    "Preserve short-term CapEx liquidity & protect cash runway",
    "Align matrix scoring objectively with verified audit evidence"
  ],

  /* ========================================================================
     ACT I — PHASE 1: 4 RAW 1998 DEPARTMENTAL DOSSIERS (2 Strengths + 2 Weaknesses each)
     ======================================================================== */
  dossiers: [
    {
      id: "finance",
      name: "Finance & Unit Economics",
      code: "DOSSIER 01 · CFO DESK",
      summary: "FY 1997–98 Indian JV P&L Snapshot (Hardcastle & Connaught Plaza). Food cost is 64% of net sales; store payback is 9.2 years.",
      items: [
        { id: "f1", text: "₹148/kg landed cost on air-freighted imported French fries & patties due to 45% customs tariffs.", truth: "W", note: "Fatal Weakness: Destroys unit economics and forces ₹90+ burger pricing." },
        { id: "f2", text: "Strong ₹25 Cr committed JV turnaround credit line from global & local partners.", truth: "S", note: "Real Strength: Gives runway to invest in localization before scaling." },
        { id: "f3", text: "Global standardized POS & daily food-cost variance tracking already installed in every outlet.", truth: "S", note: "Real Strength: Tight financial visibility down to per-gram wastage." },
        { id: "f4", text: "₹95 average burger ticket price is 6x higher than Mumbai's ₹15 Vada Pav street benchmark.", truth: "W", note: "Fatal Weakness: Locks out 85% of India's mass-market consumers." }
      ]
    },
    {
      id: "ops",
      name: "Kitchen Operations",
      code: "DOSSIER 02 · COO DESK",
      summary: "Back-of-house engineering & throughput audit across initial Delhi & Mumbai outlets.",
      items: [
        { id: "o1", text: "45-second 'Made-For-You' assembly SOP delivers consistent speed & global hygiene standards.", truth: "S", note: "Real Strength: Unmatched QSR operational speed and cleanliness." },
        { id: "o2", text: "Single shared grill & oil vat setup triggers severe vegetarian cross-contamination distrust.", truth: "W", note: "Fatal Weakness: Alienates ~40%+ vegetarian households immediately." },
        { id: "o3", text: "Hamburger University certified Indian store managers maintaining 99.2% food-safety audit scores.", truth: "S", note: "Real Strength: High-discipline human capital & training system." },
        { id: "o4", text: "High kitchen energy waste from poorly insulated US-spec fryers in 42°C Indian summers.", truth: "W", note: "Fatal Weakness: Inflates utility overhead per store by 28%." }
      ]
    },
    {
      id: "supply",
      name: "Supply Chain & Procurement",
      code: "DOSSIER 03 · CSCO DESK",
      summary: "Cold-chain telemetry & vendor sourcing audit from farm gate to Mumbai distribution hub.",
      items: [
        { id: "s1", text: "Zero domestic multi-temperature (-18°C to +4°C) highway cold chain—35% fresh produce spoils in transit.", truth: "W", note: "Fatal Weakness: Massive spoilage makes fresh scale impossible." },
        { id: "s2", text: "Global supplier partnerships (OSI/Vista, McCain, Cremica) willing to co-invest in Indian plants.", truth: "S", note: "Real Strength: World-class partner ecosystem ready to localize." },
        { id: "s3", text: "Strict farm-to-fork quality & traceability protocols transferable to Indian contract farmers.", truth: "S", note: "Real Strength: Proven agricultural agronomy playbook." },
        { id: "s4", text: "70%+ raw materials (iceberg lettuce, process potatoes, cheese) still imported in USD.", truth: "W", note: "Fatal Weakness: Exposes margins to FX devaluation & port delays." }
      ]
    },
    {
      id: "marketing",
      name: "Marketing & R&D",
      code: "DOSSIER 04 · CMO DESK",
      summary: "Consumer sentiment & brand perception survey across 2,400 Mumbai & Delhi households.",
      items: [
        { id: "m1", text: "94% aided brand awareness of the Golden Arches among urban Indian youth & families.", truth: "S", note: "Real Strength: Iconic global aspirational pull." },
        { id: "m2", text: "Zero dedicated Indian vegetarian signature burger; global beef/pork heritage causes religious backlash.", truth: "W", note: "Fatal Weakness: Core product-market mismatch with India." },
        { id: "m3", text: "Egg-based mayonnaise in global sauces rejected by strict Indian lacto-vegetarians.", truth: "W", note: "Fatal Weakness: Silent trust killer in Indian vegetarian dining." },
        { id: "m4", text: "High family aspiration for clean, air-conditioned weekend dining with kids.", truth: "S", note: "Real Strength: Huge opportunity to own joyful family celebrations." }
      ]
    }
  ],

  /* ========================================================================
     ACT I — PHASE 2: CULTURE & KITCHEN ARCHITECTURE (₹25 Cr CapEx Budget)
     ======================================================================== */
  cultureDecisions: [
    {
      id: "grill",
      title: "1. Grill, Fryer & Oil Segregation",
      desc: "How will you architect Indian restaurant kitchens for Veg & Non-Veg prep?",
      options: [
        { id: "shared", label: "Shared Global Line", cost: 2, trustDelta: -25, costDelta: 0, tag: "HIGH RISK", detail: "Keep US single-line kitchen. Saves CapEx, but any veg/non-veg leak triggers national outrage." },
        { id: "partial", label: "Partial Counter Divider", cost: 5, trustDelta: +5, costDelta: 1, tag: "COMPROMISE", detail: "Separate prep boards, but shared fryer oil zone. Moderate savings, lingering vegetarian skepticism." },
        { id: "segregated", label: "100% Isolated Green (Veg) / Purple (Non-Veg) Kitchens", cost: 10, trustDelta: +32, costDelta: 2, tag: "BENCHMARK", detail: "₹40L extra/store: twin oil vats, separate cold rooms, zero cross-contact. Unbreakable Indian trust." }
      ]
    },
    {
      id: "menu",
      title: "2. Menu & Ingredient Localization",
      desc: "Select your flagship Indian menu & sauce R&D strategy.",
      options: [
        { id: "global", label: "Chicken Big Mac Only", cost: 2, trustDelta: -12, costDelta: 4, tag: "GLOBAL TEMPLATE", detail: "Swap beef for chicken, keep global sauces with egg mayo. Misses vegetarian majority." },
        { id: "hybrid", label: "Basic Veg Burger + Global Sauces", cost: 5, trustDelta: +10, costDelta: 1, tag: "PARTIAL LOCAL", detail: "Add a basic veggie patty, but retain standard Western flavor profile." },
        { id: "mcaloo", label: "Full Indian R&D: McAloo Tikki, Paneer Wrap & 100% Eggless Mayo", cost: 7, trustDelta: +26, costDelta: -4, tag: "BENCHMARK", detail: "Zero beef/pork, spiced potato-pea McAloo Tikki, 100% eggless mayo. Instant Indian icon." }
      ]
    },
    {
      id: "sop",
      title: "3. Staff SOP & Uniform Protocol",
      desc: "Define crew workflow discipline across Veg & Non-Veg zones.",
      options: [
        { id: "std", label: "Standard Cross-Trained Crew", cost: 1, trustDelta: -8, costDelta: 0, tag: "LOW COST", detail: "Any crew member handles any station. Faster scheduling, high contamination risk." },
        { id: "color", label: "Color-Coded Green/Purple Aprons & Zero Cross-Utensil SOP", cost: 4, trustDelta: +16, costDelta: 0, tag: "BENCHMARK", detail: "Dedicated Green-apron Veg crew & Purple-apron Non-Veg crew visible to customers." }
      ]
    },
    {
      id: "ambiance",
      title: "4. Store Ambiance & Positioning",
      desc: "Choose the physical dining format for Indian outlets.",
      options: [
        { id: "grab", label: "Fast Solo Grab-and-Go Counter", cost: 1, trustDelta: -4, costDelta: 0, tag: "US FORMAT", detail: "Minimal seating designed for quick solo US commuters." },
        { id: "family", label: "Indian Family Celebration Seating & Birthday Zones", cost: 4, trustDelta: +14, costDelta: 0, tag: "BENCHMARK", detail: "Warm group booths for joint families, kids' birthdays & college hangouts." }
      ]
    }
  ],

  /* ========================================================================
     ACT I — PHASE 3: VALUE CHAIN (100% Alloc) & VRIO STRESS TEST
     ======================================================================== */
  vcaBuckets: [
    { id: "inbound", name: "Inbound Logistics (-18°C Cold Chain & Gujarat Farms)", min: 10, max: 70, idealMin: 40, desc: "Contract potato farming (McCain), Vista Foods, Cremica, Radhakrishna Foodland & Snowman -18°C trucks." },
    { id: "ops", name: "Operations (Localized Kitchen & 45s SOPs)", min: 10, max: 50, idealMin: 20, desc: "Energy-efficient Indian fryers, standardized Made-For-You throughput & quality audits." },
    { id: "outbound", name: "Outbound Logistics (Hub-to-Store Distribution)", min: 5, max: 40, idealMin: 15, desc: "Multi-temperature refrigerated delivery from regional distribution centers to city outlets." },
    { id: "marketing", name: "Marketing & Sales ('I'm Lovin' It' Family Brand)", min: 5, max: 50, idealMin: 15, desc: "Family celebration campaigns, value-menu awareness & in-store hospitality." }
  ],

  vrioAssets: [
    {
      id: "logo",
      name: "Golden Arches Brand Logo",
      desc: "Globally famous trademark with 94% urban awareness.",
      truth: { v: true, r: true, i: false, o: true },
      verdict: "Temporary Advantage (Awareness alone doesn't stop local taste/price failure)."
    },
    {
      id: "recipe",
      name: "Spiced Potato Patty Recipe",
      desc: "Mashed potato, green peas, and Indian masala spices.",
      truth: { v: true, r: false, i: false, o: true },
      verdict: "Competitive Parity (Any street vendor or rival QSR can copy a potato patty in a week)."
    },
    {
      id: "coldchain",
      name: "6-Year ₹400 Cr Farm-to-Fork -18°C Cold Chain",
      desc: "Dedicated Gujarat/Maharashtra contract farms + Vista/Cremica + Snowman -18°C highways.",
      truth: { v: true, r: true, i: true, o: true },
      verdict: "SUSTAINED COMPETITIVE ADVANTAGE! Passes all 4 VRIO hurdles (V+R+I+O)."
    },
    {
      id: "leases",
      name: "Metro Shopping Mall Leases",
      desc: "High-footfall retail spaces in Mumbai & Delhi malls.",
      truth: { v: true, r: false, i: false, o: true },
      verdict: "Competitive Parity (Domino's, KFC, and Pizza Hut rent right next door)."
    }
  ],

  /* ========================================================================
     ACT I — PHASE 4: 10-FACTOR IFE MATRIX (5 Strengths + 5 Weaknesses)
     ======================================================================== */
  ifeFactors: [
    { id: "ife1", type: "S", label: "Unbroken -18°C Cold Chain & Gujarat/Maharashtra Farm Network", defaultW: 0.16, defaultR: 4 },
    { id: "ife2", type: "S", label: "100% Segregated Green (Veg) / Purple (Non-Veg) Kitchens", defaultW: 0.14, defaultR: 4 },
    { id: "ife3", type: "S", label: "McAloo Tikki, Paneer Wrap & Eggless Mayo Localization IP", defaultW: 0.13, defaultR: 4 },
    { id: "ife4", type: "S", label: "45-Second Made-For-You SOPs & Global Brand Equity", defaultW: 0.09, defaultR: 3 },
    { id: "ife5", type: "S", label: "60% Supply Chain Cost Reduction via Vista & Cremica", defaultW: 0.10, defaultR: 3 },
    { id: "ife6", type: "W", label: "High Store CapEx (+₹40L/store for dual-line kitchens)", defaultW: 0.10, defaultR: 2 },
    { id: "ife7", type: "W", label: "Limited Store Footprint Outside Tier-1 Metros (1998–2003)", defaultW: 0.08, defaultR: 2 },
    { id: "ife8", type: "W", label: "Heavy Margin Dependence on Entry-Level Value SKUs", defaultW: 0.08, defaultR: 2 },
    { id: "ife9", type: "W", label: "No Dedicated Home-Delivery Fleet Yet vs. Domino's", defaultW: 0.07, defaultR: 1 },
    { id: "ife10", type: "W", label: "Residual Consumer Perception of Western Fast-Food Calories", defaultW: 0.05, defaultR: 1 }
  ],

  /* ========================================================================
     ACT II — PHASE 1: EXTERNAL INTELLIGENCE BUDGET (₹100L) & INDUSTRY REDEF
     ======================================================================== */
  intelReports: [
    { id: "p1", kind: "PRIMARY (Unpublished)", name: "Mumbai & Delhi Blind Street Taste Panels (10,000 samples)", cost: 25, clue: "CLUE: 78% of Indian youth prefer tangy Indian masala spice & crispy potato textures over bland Western patties." },
    { id: "p2", kind: "PRIMARY (Unpublished)", name: "Commuter Street-Vendor Price & Footfall Audit", cost: 20, clue: "CLUE: 72% of Indian snackers spend UNDER ₹25 per occasion—₹15 Vada Pav & ₹12 Samosa dominate daily volume!" },
    { id: "p3", kind: "PRIMARY (Unpublished)", name: "Joint-Family Weekend Dining Focus Groups", cost: 15, clue: "CLUE: Parents pay a ₹5–₹10 hygiene premium over street food ONLY if 100% pure-veg separation is guaranteed." },
    { id: "s1", kind: "SECONDARY (Published)", name: "NSSO Household Consumption & Urbanization Dataset", cost: 15, clue: "CLUE: India's urban middle class is growing 14% YoY; eating-out spend is shifting from metros to Tier-2 hubs." },
    { id: "s2", kind: "SECONDARY (Published)", name: "NRAI India Food Services & QSR Industry Report", cost: 15, clue: "CLUE: Organized Western burger chains are <3% of eating-out spend; Informal Street Snacks + QSR hold 90%+." },
    { id: "s3", kind: "SECONDARY (Published)", name: "FSSAI Food Safety & Labeling Regulatory Gazettes", cost: 10, clue: "CLUE: Mandatory Green/Brown Veg–Non-Veg dot labeling & cold-chain hygiene audits are strictly enforced." }
  ],

  arenaOptions: [
    { id: "western", label: "Narrow Arena: 'Western Burger Chains Only'", correct: false, note: "Trap! Ignores 90%+ of real Indian Share-of-Stomach competitors." },
    { id: "luxury", label: "Premium Arena: 'Upscale Fine-Dining & 5-Star Cafes'", correct: false, note: "Trap! Kills QSR scale and leaves mass youth untouched." },
    { id: "mass", label: "Broad Arena: 'Mass Indian QSR & ₹15–₹30 Street-Snack Economy'", correct: true, note: "EXACT STRATEGIC INSIGHT! Redefining the arena unlocks the ₹20 Happy Price Menu." }
  ],

  /* ========================================================================
     ACT II — PHASE 2: PESTEL RADAR (6 EVENTS) & PORTER'S 5 FORCES
     ======================================================================== */
  pestelEvents: [
    {
      id: "pe1",
      event: "Government opens 100% FDI in food processing & cold-chain infrastructure.",
      correctCat: "P",
      responses: [
        { id: "r1", text: "Co-invest with global partners (Vista/McCain) in local processing plants", optimal: true },
        { id: "r2", text: "Ignore FDI policy and keep importing frozen food", optimal: false }
      ]
    },
    {
      id: "pe2",
      event: "Booming IT/BPO youth workforce with high price elasticity around ₹20–₹25 snacks.",
      correctCat: "E",
      responses: [
        { id: "r1", text: "Engineer a ₹20 Happy Price Menu backed by 60% local sourcing savings", optimal: true },
        { id: "r2", text: "Hold ₹75 premium US pricing for prestige", optimal: false }
      ]
    },
    {
      id: "pe3",
      event: "40%+ vegetarian population & joint-family celebration dining norms.",
      correctCat: "S",
      responses: [
        { id: "r1", text: "Market 100% Green/Purple kitchen segregation & family celebration meals", optimal: true },
        { id: "r2", text: "Promote solo late-night meat burgers only", optimal: false }
      ]
    },
    {
      id: "pe4",
      event: "Rapid rise of landline/mobile ordering & Domino's 30-minute delivery expectation.",
      correctCat: "T",
      responses: [
        { id: "r1", text: "Launch centralized 66000666 McDelivery call-center & POS routing", optimal: true },
        { id: "r2", text: "Refuse home delivery to avoid rider costs", optimal: false }
      ]
    },
    {
      id: "pe5",
      event: "Erratic monsoon & groundwater stress threatening Indian potato crop yields.",
      correctCat: "En",
      responses: [
        { id: "r1", text: "Train Gujarat/Maharashtra farmers in drip irrigation & multi-region sourcing", optimal: true },
        { id: "r2", text: "Buy potatoes daily from volatile open spot markets", optimal: false }
      ]
    },
    {
      id: "pe6",
      event: "Strict FSSAI food-safety standards & mandatory Green/Brown Veg–Non-Veg dots.",
      correctCat: "L",
      responses: [
        { id: "r1", text: "Exceed FSSAI standards with transparent packaging & open kitchen tours", optimal: true },
        { id: "r2", text: "Treat compliance as bare-minimum paperwork", optimal: false }
      ]
    }
  ],

  fiveForcesConfig: [
    { id: "rivalry", name: "1. Competitive Rivalry (Domino's, KFC, Pizza Hut, Haldiram's)", truth: "High", note: "Intense QSR store expansion & promotional wars." },
    { id: "substitutes", name: "2. Threat of Substitutes (₹15 Vada Pav, Samosa, Chaat, Tiffins)", truth: "Extreme", note: "Every street corner offers hot ₹10–₹15 snacks." },
    { id: "buyers", name: "3. Bargaining Power of Buyers (Price-Sensitive Youth & Families)", truth: "High", note: "Zero switching costs; customers switch for ₹5." },
    { id: "suppliers", name: "4. Bargaining Power of Suppliers (Farms, Dairy, Buns, Patties)", truth: "Low", dynamic: true, note: "LOW if you built Day 1 Gujarat farm & Vista contracts; HIGH if you skipped them!" },
    { id: "entrants", name: "5. Threat of New Entrants (Local Cafes vs. National QSRs)", truth: "Moderate", note: "Easy to open a local cafe, very hard to build a national -18°C cold chain." }
  ],

  /* ========================================================================
     ACT II — PHASE 3: 8-FACTOR EFE MATRIX & 3-COMPETITOR CPM SHOWDOWN
     ======================================================================== */
  efeFactors: [
    { id: "efe1", type: "O", label: "Booming Urban Youth & Middle-Class Disposable Income", defaultW: 0.16, defaultR: 4 },
    { id: "efe2", type: "O", label: "Huge Demand for Hygienic ₹20 Value Snacks Over Street Stalls", defaultW: 0.16, defaultR: 4 },
    { id: "efe3", type: "O", label: "Rapid Mall, Highway & Tier-2 City Expansion (Pune, Jaipur, etc.)", defaultW: 0.12, defaultR: 3 },
    { id: "efe4", type: "O", label: "Growing Home-Delivery & Convenience Ordering Culture", defaultW: 0.10, defaultR: 3 },
    { id: "efe5", type: "T", label: "Extreme ₹15 Street Vada Pav, Samosa & Tiffin Substitutes", defaultW: 0.16, defaultR: 3 },
    { id: "efe6", type: "T", label: "35% Agricultural & Dairy Inflation Spikes", defaultW: 0.12, defaultR: 3 },
    { id: "efe7", type: "T", label: "Aggressive Domino's 30-Min Delivery & KFC Store Blitz", defaultW: 0.10, defaultR: 2 },
    { id: "efe8", type: "T", label: "Strict FSSAI Audits & Media Scrutiny on Fast-Food Health", defaultW: 0.08, defaultR: 2 }
  ],

  cpmCSFs: [
    { id: "c1", name: "Menu Localization & 100% Veg Trust", defaultW: 0.25, mcd: 4, dom: 3, kfc: 1 },
    { id: "c2", name: "₹20 Price Competitiveness", defaultW: 0.25, mcd: 4, dom: 3, kfc: 2 },
    { id: "c3", name: "Supply Chain & -18°C Cold-Link", defaultW: 0.20, mcd: 4, dom: 3, kfc: 3 },
    { id: "c4", name: "Family Brand Trust & Store Experience", defaultW: 0.15, mcd: 4, dom: 3, kfc: 3 },
    { id: "c5", name: "30-Min Home Delivery Speed", defaultW: 0.15, mcd: 2, dom: 4, kfc: 2 }
  ],

  /* ========================================================================
     ACT II — PHASE 4: 4-QUARTER "CEO LIFE SIMULATOR" (2004–2010)
     ======================================================================== */
  quarters: [
    {
      id: "q1",
      code: "Q1 · 2004",
      title: "The ₹15 Street-Food Price War",
      shock: "Mumbai commuters & college students walk past your glass doors straight to ₹15 Vada Pav stalls. Store footfall is stalling at 42% capacity.",
      options: [
        { id: "happy20", label: "Launch the ₹20 Happy Price Menu (McAloo Tikki + Soft Serve)", tag: "MASS VOLUME PLAY", desc: "Slash entry price to ₹20 to steal street-snack footfall. MASSIVE profit if Day 1 Unit Cost ≤ ₹16; catastrophic cash burn if Unit Cost is still ₹30+!" },
        { id: "mid35", label: "Launch ₹35 Mid-Tier Combo Meals Only", tag: "CAUTIOUS MIDDLE", desc: "Modest footfall lift with safer per-unit margin, but leaves ₹15–₹20 street crowd untouched." },
        { id: "hold65", label: "Hold ₹65 Premium Western Pricing", tag: "MARGIN DEFENSE", desc: "Protects gross margin per burger, but cedes mass market share to street stalls & rivals." }
      ]
    },
    {
      id: "q2",
      code: "Q2 · 2006",
      title: "35% Potato & Dairy Inflation Spike",
      shock: "Unseasonal rains trigger a brutal 35% spike in open-market potato, cheese, and vegetable oil prices across India!",
      options: [
        { id: "mccafe", label: "Absorb via Day 1 Farm Contracts + Launch High-Margin McCafé", tag: "BENCHMARK", desc: "Lock stable input costs via Gujarat contracts & boost average ticket with 65%-margin specialty coffees & shakes." },
        { id: "hike25", label: "Raise All Menu Prices by 25% Immediately", tag: "PRICE HIKE", desc: "Protects short-term unit margin, but triggers severe student & family backlash." },
        { id: "shrink", label: "Shrink Patty Weight by 20% (Shrinkflation)", tag: "TRUST RISK", desc: "Hides cost pressure temporarily, but social media & word-of-mouth erode Brand Trust." }
      ]
    },
    {
      id: "q3",
      code: "Q3 · 2008",
      title: "Domino's 30-Minute Delivery Blitz",
      shock: "Domino's India is exploding with its '30 Minutes or Free' home-delivery promise, capturing weekend family dinner orders.",
      options: [
        { id: "mcdelivery", label: "Launch McDelivery (66000666) + Highway Drive-Thrus", tag: "BENCHMARK", desc: "Invest ₹8 Cr to build centralized call-center delivery & high-margin national highway Drive-Thrus." },
        { id: "malls", label: "Stay Mall-Only Flagships (Skip Delivery)", tag: "CONSERVATIVE", desc: "Saves logistics CapEx, but surrenders the booming home-delivery category to Domino's." },
        { id: "coupons", label: "Run Heavy 50%-Off Discount Coupons", tag: "PRICE WAR", desc: "Temporary store spikes, but destroys net profit margin and cheapens brand equity." }
      ]
    },
    {
      id: "q4",
      code: "Q4 · 2010",
      title: "Tier-2 City Expansion Decision",
      shock: "Rising incomes in Pune, Ahmedabad, Jaipur, Indore, and Lucknow create a once-in-a-decade land grab for India's next 150 QSR outlets.",
      options: [
        { id: "tier2", label: "Scale Strategically into Pune, Ahmedabad, Jaipur & Lucknow", tag: "BENCHMARK", desc: "Leverage your -18°C cold-chain hubs to dominate Tier-2 family dining. Massive profit if Cold-Chain ≥ 70%; supply collapse if < 50%!" },
        { id: "metro", label: "Stay Metro-Only (Mumbai, Delhi, Bengaluru)", tag: "SAFE / SLOW", desc: "Low logistics risk, but caps national market share as rivals lock up Tier-2 malls." },
        { id: "blitz", label: "Uncontrolled 200-Store Franchise Blitz Without Audits", tag: "OVEREXTENSION", desc: "Fast top-line revenue, but hygiene failures and FSSAI fines crush trust & profit." }
      ]
    }
  ],

  /* ========================================================================
     THE CORRECT STRATEGIC PATH (1996–2010 REAL-WORLD BENCHMARK)
     ======================================================================== */
  correctPath: [
    { phase: "Day 1 · Phase 1 (Internal Audit)", best: "Flag all 8 real Strengths & 8 fatal Weaknesses accurately (70% import drag, ₹95 price, 0% cold chain, shared grills vs. 45s SOPs & partner network)." },
    { phase: "Day 1 · Phase 2 (Strategy & Culture)", best: "Spend ₹25 Cr wisely: 100% Isolated Green/Purple Kitchens (₹10 Cr) + Full McAloo Tikki & Eggless Mayo R&D (₹7 Cr) + Color-Coded Crew SOPs (₹4 Cr) + Family Seating (₹4 Cr)." },
    { phase: "Day 1 · Phase 3 (VCA & VRIO)", best: "Allocate ≥40% of Value Chain spend to Inbound Logistics (-18°C Cold Chain & Gujarat farms) and identify the 6-Year Cold Chain as the ONLY true V+R+I+O moat." },
    { phase: "Day 1 · Phase 4 (IFE Matrix)", best: "Balance 10 Weights to exact 1.00 and rate Strengths/Weaknesses honestly in line with your Phase 1–3 choices (Target IFE ≈ 3.05–3.15)." },
    { phase: "Day 2 · Phase 1 (External Info & Industry)", best: "Combine Primary (Taste Panels + Street Price Audit) & Secondary (NSSO + NRAI + FSSAI) reports and redefine the arena to 'Mass Indian QSR & ₹15–₹30 Street Snacks'." },
    { phase: "Day 2 · Phase 2 (PESTEL & 5 Forces)", best: "Map all 6 Indian macro events accurately (P, E, S, T, En, L) and recognize Extreme Substitutes, High Rivalry/Buyers, and LOW Supplier Power (thanks to Day 1 farm contracts)." },
    { phase: "Day 2 · Phase 3 (EFE & CPM)", best: "Build a balanced 1.00-weight EFE Matrix (≈3.15) & CPM Showdown proving McDonald's leads on Localization, ₹20 Price, and Cold-Link (≈3.75 vs Domino's 3.25 vs KFC 2.20)." },
    { phase: "Day 2 · Phase 4 (4-Quarter CEO Sim)", best: "Q1: ₹20 Happy Price Menu (profitable ONLY with Day 1 Cold Chain!) → Q2: Gujarat Contracts + McCafé → Q3: McDelivery (66000666) + Highway Drive-Thrus → Q4: Disciplined Tier-2 Expansion." }
  ]
};
