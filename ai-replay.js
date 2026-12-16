/* ==========================================================================
   OPERATION McALOO — DETERMINISTIC STRATEGY CODE, AI CAUSAL DIAGNOSTIC,
   6+ EXECUTIVE ENDINGS, PROFIT SCORECARD & CORRECT PATH ENGINE
   ========================================================================== */

window.AI_REPLAY = (function () {
  "use strict";

  const LEADERBOARD_KEY = "operation-mcaloo-warroom-leaderboard-v1";

  /* ========================================================================
     1. DETERMINISTIC DAY 1 STRATEGY CODE ENCODER / DECODER
     Format: MC-D1-<TRUST><COLD>-<UNITCOST>-<IFE*100>-<FLAGS>
     ======================================================================== */
  function encodeDay1Code(st) {
    const trust = String(Math.max(10, Math.min(99, Math.round(st.kpi.trust)))).padStart(2, "0");
    const cold = String(Math.max(10, Math.min(99, Math.round(st.kpi.coldChain)))).padStart(2, "0");
    const ucost = String(Math.max(10, Math.min(99, Math.round(st.kpi.unitCost)))).padStart(2, "0");
    const ife = String(Math.round((st.act1.ifeScore || 2.5) * 100)).padStart(3, "0");
    const cash = String(Math.max(0, Math.min(99, Math.round(st.kpi.cash)))).padStart(2, "0");
    const flags =
      (st.act1.culture.grill === "segregated" ? "G" : st.act1.culture.grill === "partial" ? "P" : "S") +
      (st.act1.culture.menu === "mcaloo" ? "M" : "X") +
      (st.act1.vca.inbound >= 40 ? "C" : "N");
    return `MC-D1-${trust}${cold}-${ucost}${cash}-${ife}-${flags}`;
  }

  function decodeDay1Code(rawCode) {
    const code = String(rawCode || "").trim().toUpperCase();
    // Built-in Demo Codes for instant classroom Day 2 testing
    if (code === "MC-D1-GOLD-312" || code === "DEMO") {
      return {
        valid: true, label: "Benchmark Demo (Strong Internal Core)",
        trust: 88, coldChain: 85, unitCost: 14, cash: 14, ifeScore: 3.12,
        grill: "segregated", menu: "mcaloo", hasColdChain: true
      };
    }
    if (code === "MC-D1-WEAK-215") {
      return {
        valid: true, label: "Weak Demo (Skipped Cold Chain & Shared Grills)",
        trust: 34, coldChain: 22, unitCost: 34, cash: 22, ifeScore: 2.15,
        grill: "shared", menu: "global", hasColdChain: false
      };
    }
    const m = code.match(/^MC-D1-(\d{2})(\d{2})-(\d{2})(\d{2})-(\d{3})-([GPS])([MX])([CN])$/);
    if (!m) return { valid: false };
    return {
      valid: true,
      label: "Decoded Day 1 Strategy Code",
      trust: parseInt(m[1], 10),
      coldChain: parseInt(m[2], 10),
      unitCost: parseInt(m[3], 10),
      cash: parseInt(m[4], 10),
      ifeScore: parseInt(m[5], 10) / 100,
      grill: m[6] === "G" ? "segregated" : m[6] === "P" ? "partial" : "shared",
      menu: m[7] === "M" ? "mcaloo" : "global",
      hasColdChain: m[8] === "C"
    };
  }

  /* ========================================================================
     2. CUSTOM AI CAUSAL CRITIQUE ENGINE (Cross-Day Contradictions & Synergies)
     ======================================================================== */
  function generateCausalCritique(st) {
    const notes = [];
    const grill = st.act1.culture.grill;
    const menu = st.act1.culture.menu;
    const cold = st.kpi.coldChain;
    const ucost = st.kpi.unitCost;
    const q = st.act2.quarters;

    // 1. Q1 ₹20 Happy Price Menu vs Day 1 Cold Chain / Unit Cost
    if (q.q1 === "happy20") {
      if (cold < 55 || ucost > 22) {
        notes.push({
          type: "flaw",
          tag: "CRITICAL FLAW (Day 1 Phase 3 → Day 2 Q1)",
          text: `You launched the ₹20 Happy Price Menu in Q1, which solved Economic PESTEL pressure—but because you under-invested in the Gujarat/Maharashtra -18°C cold chain on Day 1, your unit cost stayed at ₹${ucost}/burger. You lost ₹${Math.max(4, ucost - 20)} on every single sale and burned massive cash!`
        });
      } else {
        notes.push({
          type: "synergy",
          tag: "TEXTBOOK SYNERGY (Day 1 Phase 3 → Day 2 Q1)",
          text: `Masterstroke! Your Day 1 Gujarat farm & -18°C cold chain drove unit cost down to ₹${ucost}, allowing the ₹20 Happy Price Menu in Q1 to steal ₹15 Vada Pav traffic while earning healthy net profit on every order.`
        });
      }
    } else if (q.q1 === "hold65") {
      notes.push({
        type: "flaw",
        tag: "MARKET SHARE MISS (Day 2 Phase 1 → Q1)",
        text: "Holding ₹65 premium pricing ignored your External Audit clue (72% of Indian snackers spend under ₹25). You preserved per-unit margin but surrendered mass Indian footfall to street stalls and rivals."
      });
    }

    // 2. Matrix Inconsistency: Rated Kitchen Localization 4 in IFE while using Shared Grills
    const kitchenIfeRating = (st.act1.ifeRatings && st.act1.ifeRatings.ife2) || 3;
    if (grill === "shared" && kitchenIfeRating >= 3) {
      notes.push({
        type: "flaw",
        tag: "MATRIX INCONSISTENCY (Day 1 Phase 2 → Phase 4 IFE)",
        text: `You rated '100% Segregated Veg/Non-Veg Kitchens' as a ${kitchenIfeRating} (Strength) in your IFE Matrix, yet in Phase 2 you kept Shared Global Grills! When vegetarian contamination leaked to the press, Brand Trust collapsed.`
      });
    } else if (grill === "segregated" && menu === "mcaloo") {
      notes.push({
        type: "synergy",
        tag: "CULTURAL MOAT UNLOCKED (Day 1 Phase 2)",
        text: "Pairing 100% isolated Green/Purple kitchens with the spiced McAloo Tikki & eggless mayo turned India's toughest cultural barrier into an unbreakable family trust advantage."
      });
    }

    // 3. Q2 Inflation Spike vs Day 1 Farm Contracts
    if (q.q2 === "mccafe") {
      if (cold >= 55) {
        notes.push({
          type: "synergy",
          tag: "INFLATION SHIELD (Day 1 Phase 3 → Day 2 Q2)",
          text: "When 35% potato & dairy inflation hit in Q2, your Day 1 contract farming kept Supplier Power LOW while high-margin McCafé beverages supercharged net profit!"
        });
      } else {
        notes.push({
          type: "flaw",
          tag: "SUPPLY EXPOSURE (Day 1 Phase 3 → Day 2 Q2)",
          text: "You tried to rely on farm contracts in Q2, but without strong Day 1 Inbound Logistics investment, spot-market inflation still squeezed your Q2 operating margins."
        });
      }
    } else if (q.q2 === "shrink") {
      notes.push({
        type: "flaw",
        tag: "TRUST EROSION (Day 2 Q2)",
        text: "Shrinkflation (cutting patty weight by 20%) saved short-term rupees but triggered customer backlash and damaged repeat family visits."
      });
    }

    // 4. Q3 Domino's Delivery Blitz
    if (q.q3 === "mcdelivery") {
      notes.push({
        type: "synergy",
        tag: "OMNICHANNEL COUNTER-STRIKE (Day 2 Q3)",
        text: "Launching 66000666 McDelivery & Highway Drive-Thrus directly closed Domino's biggest CPM lead and opened a high-ticket family convenience channel."
      });
    } else if (q.q3 === "malls") {
      notes.push({
        type: "flaw",
        tag: "DELIVERY SURRENDER (Day 2 Q3)",
        text: "Staying mall-only handed India's booming weekend home-delivery market to Domino's uncontested."
      });
    }

    // 5. Q4 Tier-2 Expansion vs Cold Chain
    if (q.q4 === "tier2") {
      if (cold >= 60) {
        notes.push({
          type: "synergy",
          tag: "NATIONAL SCALE VICTORY (Day 1 Cold Chain → Day 2 Q4)",
          text: "Expanding into Pune, Ahmedabad, Jaipur & Lucknow backed by your -18°C cold-chain hubs scaled McDonald's India past 200+ profitable stores!"
        });
      } else {
        notes.push({
          type: "flaw",
          tag: "LOGISTICS OVEREXTENSION (Day 1 Phase 3 → Day 2 Q4)",
          text: "You expanded into Tier-2 cities in Q4 without a mature -18°C cold chain, causing 30%+ transit spoilage and heavy distribution losses."
        });
      }
    } else if (q.q4 === "blitz") {
      notes.push({
        type: "flaw",
        tag: "FSSAI COMPLIANCE CRISIS (Day 2 Q4)",
        text: "Uncontrolled 200-store franchising without Hamburger University & FSSAI audits led to hygiene penalties and profit bleed."
      });
    }

    // 6. VRIO & Industry Redefinition check
    if (st.act2.arena === "mass") {
      notes.push({
        type: "synergy",
        tag: "SHARP INDUSTRY ANALYSIS (Day 2 Phase 1)",
        text: "Redefining competition from 'Western Burger Chains' to 'Mass Indian QSR & ₹15 Street Snacks' was the single most important strategic lens of the entire turnaround."
      });
    } else {
      notes.push({
        type: "flaw",
        tag: "MYOPIC INDUSTRY DEFINITION (Day 2 Phase 1)",
        text: "Keeping a narrow/premium industry lens blinded your strategy to 90% of India's actual informal eating-out market."
      });
    }

    return notes;
  }

  /* ========================================================================
     3. 6+ DISTINCT EXECUTIVE ENDINGS (Based on Profit ₹ Cr, Trust & Share)
     ======================================================================== */
  function determineEnding(st) {
    const profit = st.kpi.profit;
    const trust = st.kpi.trust;
    const share = st.kpi.share;

    if (profit >= 180 && trust >= 80 && share >= 32) {
      return {
        id: "monarch",
        rank: "S-TIER · LEGENDARY TURNAROUND CEO",
        title: "🏆 ENDING 1: The Golden Arches Monarch",
        tone: "emerald",
        summary: "History made! You mirrored and even outperformed McDonald's India's legendary 1996–2010 turnaround—combining 100% Veg/Non-Veg cultural trust, an inimitable -18°C cold chain, the ₹20 Happy Price Menu, McCafé, McDelivery, and Tier-2 dominance."
      };
    }
    if (trust < 45) {
      return {
        id: "backlash",
        rank: "D-TIER · CULTURAL CRISIS",
        title: "💔 ENDING 2: The Cultural Backlash Collapse",
        tone: "crimson",
        summary: "Skipping strict Veg/Non-Veg kitchen segregation or abusing customer trust triggered a nationwide Indian boycott. In India, culture always eats strategy for breakfast."
      };
    }
    if (profit < 0) {
      return {
        id: "terminated",
        rank: "F-TIER · BOARDROOM TERMINATION",
        title: "💀 ENDING 3: ₹100 Cr Cash Burnout & India Exit",
        tone: "crimson",
        summary: "Chicago HQ pulled the plug! Mismatched pricing, high import unit costs, or reckless expansion drained cash reserves into deep losses."
      };
    }
    if (share >= 26 && profit < 55) {
      return {
        id: "volumetrap",
        rank: "C-TIER · PROFITLESS VOLUME",
        title: "🔥 ENDING 4: The Volume Trap (Crowded Stores, Empty Pockets)",
        tone: "gold",
        summary: "Your stores were packed with students eating ₹20 burgers, but weak Day 1 cold-chain & cost discipline meant you barely broke even on every tray served!"
      };
    }
    if (profit >= 60 && share < 20) {
      return {
        id: "niche",
        rank: "B-TIER · METRO NICHE SURVIVOR",
        title: "🧊 ENDING 5: The Premium Metro Boutique",
        tone: "sky",
        summary: "You stayed profitable in upscale Mumbai & Delhi malls, but holding high prices and skipping Tier-2 cities let Domino's and street food own mass India."
      };
    }
    return {
      id: "leader",
      rank: "A-TIER · DISCIPLINED MARKET LEADER",
      title: "📈 ENDING 6: The Disciplined Turnaround Leader",
      tone: "gold",
      summary: "Strong executive execution! You achieved solid multi-crore net profit and healthy brand trust, with just one or two strategic tweaks needed to reach Monarch status."
    };
  }

  /* ========================================================================
     4. CLASSROOM EXECUTIVE LEADERBOARD (LocalStorage + Live Top 60 Server Sync)
     ======================================================================== */
  function saveToLeaderboard(st, ending, statusLabel) {
    const entry = {
      studentId: (st.teamName || "Team Alpha").trim(),
      team: (st.teamName || "Team Alpha").trim(),
      status: statusLabel || (ending ? "Completed" : `Act ${st.act} · P${st.phase}`),
      profit: Number(st.kpi.profit.toFixed(1)),
      revenue: Number(st.kpi.revenue.toFixed(1)),
      share: Math.round(st.kpi.share),
      trust: Math.round(st.kpi.trust),
      ife: Number((st.act1.ifeScore || 0).toFixed(2)),
      efe: Number((st.act2.efeScore || 0).toFixed(2)),
      cpm: Number((st.act2.cpmMcd || 0).toFixed(2)),
      endingTitle: ending ? ending.title : "In Progress",
      ts: Date.now()
    };
    let board = getLeaderboard().filter((e) => e.team !== entry.team);
    board.push(entry);
    board.sort((a, b) => b.profit - a.profit);
    board = board.slice(0, 60);
    try { localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(board)); } catch (e) {}

    // Auto-push to classroom-server.py if running over Wi-Fi / Hotspot
    if (window.location.protocol.startsWith("http")) {
      try {
        fetch("/api/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry)
        }).catch(() => {});
      } catch (e) {}
    }
    return board;
  }

  function getLeaderboard() {
    try {
      const raw = localStorage.getItem(LEADERBOARD_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  return {
    encodeDay1Code,
    decodeDay1Code,
    generateCausalCritique,
    determineEnding,
    saveToLeaderboard,
    getLeaderboard
  };
})();
