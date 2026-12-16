/* ==========================================================================
   OPERATION McALOO: 30-MINUTE EXECUTIVE WAR ROOM — CORE SIMULATION ENGINE
   8 Timed Phases · Anti-Spam Pacing Guards · PC Host Control · Dual-Screen Sync
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.WARROOM_DATA;
  const AI = window.AI_REPLAY;
  const CHANNEL_NAME = "operation-mcaloo-warroom-v1";
  const STORAGE_KEY = "operation-mcaloo-warroom-state-v1";
  const URL_MODE = new URLSearchParams(window.location.search).get("mode");
  const IS_PROJECTOR = URL_MODE === "projector";
  const IS_DASHBOARD = URL_MODE === "dashboard";

  function createFreshState() {
    const ifeWeights = {};
    const ifeRatings = {};
    DATA.ifeFactors.forEach((f) => {
      ifeWeights[f.id] = f.defaultW;
      ifeRatings[f.id] = f.defaultR;
    });

    const efeWeights = {};
    const efeRatings = {};
    DATA.efeFactors.forEach((f) => {
      efeWeights[f.id] = f.defaultW;
      efeRatings[f.id] = f.defaultR;
    });

    const cpmWeights = {};
    const cpmScores = {};
    DATA.cpmCSFs.forEach((c) => {
      cpmWeights[c.id] = c.defaultW;
      cpmScores[c.id] = { mcd: c.mcd, dom: c.dom, kfc: c.kfc };
    });

    const vrio = {};
    DATA.vrioAssets.forEach((a) => {
      vrio[a.id] = { v: false, r: false, i: false, o: false };
    });

    return {
      teamName: "Team Alpha",
      act: 1,       // 1 = Act I, 2 = Act II, 3 = AI Replay
      phase: 1,     // 1..4 inside Act I / Act II
      hostUnlock: false,
      timerSec: 1800,
      timerRunning: true,
      replayScrubIdx: 0,
      replayTab: "critique", // critique | scrubber | correct | leaderboard

      kpi: {
        cash: 25.0,       // ₹ Cr
        profit: 0.0,      // Cumulative Net Profit ₹ Cr
        revenue: 45.0,    // Annualized Revenue ₹ Cr
        unitCost: 36,     // ₹ per burger
        trust: 38,        // %
        coldChain: 15,    // %
        share: 8,         // %
        auditAccuracy: 100
      },

      act1: {
        activeDossier: "finance",
        flags: {}, // itemId -> 'S' | 'W'
        culture: { grill: null, menu: null, sop: null, ambiance: null },
        vca: { inbound: 30, ops: 25, outbound: 20, marketing: 25 },
        vrio,
        ifeWeights,
        ifeRatings,
        ifeScore: 2.86,
        strategyCode: "",
        rationales: {}, // phaseKey -> { p, s }
        completedPhases: []
      },

      act2: {
        unlocked: false,
        codeInput: "",
        codeBanner: "",
        intelBought: [],
        arena: null,
        pestel: {}, // eventId -> { cat, resp }
        forces: {}, // forceId -> 'Low'|'Moderate'|'High'|'Extreme'
        efeWeights,
        efeRatings,
        efeScore: 3.10,
        cpmWeights,
        cpmScores,
        cpmMcd: 3.70,
        cpmDom: 3.15,
        cpmKfc: 2.05,
        currentQuarterIdx: 0,
        quarters: {}, // q1..q4 -> optionId
        quarterLogs: [],
        rationales: {},
        completedPhases: []
      }
    };
  }

  let state = createFreshState();
  let channel = null;
  try {
    if ("BroadcastChannel" in window) channel = new BroadcastChannel(CHANNEL_NAME);
  } catch (e) {}

  function saveAndSync() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    if (channel) {
      try { channel.postMessage({ type: "WARROOM_SYNC", state }); } catch (e) {}
    }
  }

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.kpi && parsed.act1 && parsed.act2) state = parsed;
      }
    } catch (e) {}
  }

  if (channel) {
    channel.onmessage = (e) => {
      if (e.data && e.data.type === "WARROOM_SYNC" && e.data.state) {
        state = e.data.state;
        renderAll();
      }
    };
  }
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try { state = JSON.parse(e.newValue); renderAll(); } catch (err) {}
    }
  });

  function showToast(msg) {
    const box = document.getElementById("toast-box");
    if (!box) return;
    box.textContent = msg;
    box.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { box.hidden = true; }, 2600);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ========================================================================
     1. HUD & PACING RENDERER
     ======================================================================== */
  const PACING_META = {
    "1-1": "ACT I · PHASE 1 OF 4 • EST. 7 MINS (TOPICS 1 & 2)",
    "1-2": "ACT I · PHASE 2 OF 4 • EST. 7 MINS (TOPIC 4)",
    "1-3": "ACT I · PHASE 3 OF 4 • EST. 8 MINS (TOPICS 3 & 5)",
    "1-4": "ACT I · PHASE 4 OF 4 • EST. 8 MINS (TOPIC 6)",
    "2-1": "ACT II · PHASE 1 OF 4 • EST. 7 MINS (TOPICS 7, 8 & 11)",
    "2-2": "ACT II · PHASE 2 OF 4 • EST. 8 MINS (TOPICS 9 & 10)",
    "2-3": "ACT II · PHASE 3 OF 4 • EST. 7 MINS (TOPICS 12 & 13)",
    "2-4": "ACT II · PHASE 4 OF 4 • EST. 8 MINS (4-QTR CEO SIM)",
    "3-1": "AI CONSULTANT CAUSAL REPLAY & EXECUTIVE LEADERBOARD"
  };

  function renderHUD() {
    const badge = document.getElementById("pacing-badge");
    badge.textContent = PACING_META[`${state.act}-${state.act === 3 ? 1 : state.phase}`] || "";

    document.getElementById("kpi-cash").textContent = `₹${state.kpi.cash.toFixed(1)} Cr`;
    const profEl = document.getElementById("kpi-profit");
    profEl.textContent = `${state.kpi.profit >= 0 ? "+" : ""}₹${state.kpi.profit.toFixed(1)} Cr`;
    profEl.className = `kpi-val ${state.kpi.profit >= 0 ? "text-emerald" : "text-crimson"}`;

    const ucEl = document.getElementById("kpi-unitcost");
    ucEl.textContent = `₹${Math.round(state.kpi.unitCost)}`;
    ucEl.className = `kpi-val ${state.kpi.unitCost <= 18 ? "text-emerald" : state.kpi.unitCost <= 24 ? "text-gold" : "text-crimson"}`;

    document.getElementById("kpi-trust").textContent = `${Math.round(state.kpi.trust)}%`;
    document.getElementById("kpi-coldchain").textContent = `${Math.round(state.kpi.coldChain)}%`;
    document.getElementById("kpi-share").textContent = `${Math.round(state.kpi.share)}%`;

    // Stepper
    const stepper = document.getElementById("phase-stepper");
    if (state.act === 3) {
      stepper.innerHTML = `<span class="step-chip active">ALL 8 PHASES COMPLETE</span>`;
    } else {
      const doneArr = state.act === 1 ? state.act1.completedPhases : state.act2.completedPhases;
      stepper.innerHTML = [1, 2, 3, 4]
        .map((p) => {
          const cls = p === state.phase ? "active" : doneArr.includes(p) ? "done" : "";
          return `<button class="step-chip ${cls}" data-jump-phase="${p}">P${p}</button>`;
        })
        .join("");
    }

    // Host bar active buttons
    if (!IS_PROJECTOR) {
      document.getElementById("nav-act1").classList.toggle("active", state.act === 1);
      document.getElementById("nav-act2").classList.toggle("active", state.act === 2);
      document.getElementById("nav-replay").classList.toggle("active", state.act === 3);
      const uBtn = document.getElementById("btn-host-unlock");
      uBtn.classList.toggle("active", state.hostUnlock);
      uBtn.textContent = state.hostUnlock ? "🔓 Host Unlock: ON" : "🔓 Host Unlock: OFF";
      document.getElementById("team-name-input").value = state.teamName;
    }
  }

  function renderRationaleBlock(phaseKey, validationText, isReady, btnLabel, actionName) {
    const saved = (state.act === 1 ? state.act1.rationales[phaseKey] : state.act2.rationales[phaseKey]) || { p: "", s: "" };
    const opts = DATA.rationales
      .map((r) => `<option value="${esc(r)}">${esc(r)}</option>`)
      .join("");
    const rationalesOk = state.hostUnlock || (saved.p && saved.s && saved.p !== saved.s);
    const canLock = state.hostUnlock || (isReady && rationalesOk);
    const msg = !isReady
      ? validationText
      : !rationalesOk
      ? "ANTI-SPAM GUARD: Select two distinct strategic rationales (Primary + Secondary) before locking."
      : "READY TO LOCK: All quantitative & strategic rationale checks passed.";

    return `
      <div class="rationale-guard">
        <div class="panel-tag">BOARDROOM DECISION RATIONALE (ANTI-SPAM PACING GUARD)</div>
        <div class="rationale-grid">
          <div>
            <label class="kpi-lbl" style="margin-bottom:4px;">PRIMARY STRATEGIC RATIONALE</label>
            <select class="rationale-select" data-rationale-key="${phaseKey}" data-rationale-slot="p">
              <option value="">-- Select Primary Rationale --</option>
              ${DATA.rationales.map((r) => `<option value="${esc(r)}" ${saved.p === r ? "selected" : ""}>${esc(r)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="kpi-lbl" style="margin-bottom:4px;">SECONDARY STRATEGIC RATIONALE</label>
            <select class="rationale-select" data-rationale-key="${phaseKey}" data-rationale-slot="s">
              <option value="">-- Select Secondary Rationale --</option>
              ${DATA.rationales.map((r) => `<option value="${esc(r)}" ${saved.s === r ? "selected" : ""}>${esc(r)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="lock-bar">
          <span class="validation-msg ${canLock ? "ok" : ""}">${canLock ? "✓ " : "⚠ "}${esc(msg)}</span>
          <button class="btn-gold" ${canLock ? "" : "disabled"} data-lock-action="${actionName}">${esc(btnLabel)}</button>
        </div>
      </div>`;
  }

  /* ========================================================================
     2. ACT I PHASES (1–4)
     ======================================================================== */
  function renderAct1Phase1() {
    const activeD = DATA.dossiers.find((d) => d.id === state.act1.activeDossier) || DATA.dossiers[0];
    let totalFlagged = 0;
    const dossierDone = {};
    DATA.dossiers.forEach((d) => {
      const sCount = d.items.filter((it) => state.act1.flags[it.id] === "S").length;
      const wCount = d.items.filter((it) => state.act1.flags[it.id] === "W").length;
      dossierDone[d.id] = sCount === 2 && wCount === 2;
      totalFlagged += sCount + wCount;
    });
    const all4Done = Object.values(dossierDone).every(Boolean);

    return `
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">ACT I · PHASE 1 OF 4 · TOPICS 1 &amp; 2: INTERNAL ASSESSMENT &amp; INTERNAL AUDIT</div>
          <h2 class="phase-title">1998 Functional Department Audit</h2>
          <p class="phase-desc">Inspect all 4 raw 1998 McDonald's India dossiers. Inside EACH dossier, flag exactly <strong>2 Real Strengths (S)</strong> and <strong>2 Fatal Weaknesses (W)</strong>. Misclassifications penalize your Audit Accuracy.</p>
        </div>
        <div class="kpi-cell"><span class="kpi-lbl">AUDIT PROGRESS</span><span class="kpi-val text-gold">${totalFlagged} / 16</span></div>
      </div>

      <div class="glass-panel">
        <div class="dossier-tabs">
          ${DATA.dossiers
            .map(
              (d) => `<button class="dossier-tab ${d.id === activeD.id ? "active" : ""} ${dossierDone[d.id] ? "complete" : ""}" data-select-dossier="${d.id}">
                ${dossierDone[d.id] ? "✓" : "○"} ${esc(d.name)}
              </button>`
            )
            .join("")}
        </div>
        <div class="panel-head">
          <div>
            <div class="panel-tag">${esc(activeD.code)}</div>
            <h3 class="panel-title">${esc(activeD.name)}</h3>
          </div>
          <span class="pill-tag">FLAG EXACTLY 2 STRENGTHS &amp; 2 WEAKNESSES</span>
        </div>
        <p style="font-size:12.5px; color:var(--muted); margin-bottom:14px;">${esc(activeD.summary)}</p>
        ${activeD.items
          .map((it) => {
            const cur = state.act1.flags[it.id];
            return `
              <div class="audit-row">
                <div class="audit-text">${esc(it.text)}</div>
                <div class="audit-actions">
                  <button class="flag-btn ${cur === "S" ? "sel-S" : ""}" data-flag-item="${it.id}" data-flag-val="S">STRENGTH (S)</button>
                  <button class="flag-btn ${cur === "W" ? "sel-W" : ""}" data-flag-item="${it.id}" data-flag-val="W">WEAKNESS (W)</button>
                </div>
              </div>`;
          })
          .join("")}
      </div>

      ${renderRationaleBlock(
        "a1p1",
        "Complete all 4 dossiers (2 Strengths + 2 Weaknesses in each) to unlock Phase 2.",
        all4Done,
        "Lock Internal Audit & Enter Phase 2 →",
        "lock-a1p1"
      )}`;
  }

  function renderAct1Phase2() {
    let spent = 0;
    let allPicked = true;
    DATA.cultureDecisions.forEach((dec) => {
      const pick = state.act1.culture[dec.id];
      if (!pick) allPicked = false;
      else {
        const o = dec.options.find((x) => x.id === pick);
        if (o) spent += o.cost;
      }
    });
    const overBudget = spent > 25;

    return `
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">ACT I · PHASE 2 OF 4 · TOPIC 4: INTEGRATING STRATEGY AND CULTURE</div>
          <h2 class="phase-title">Culture &amp; Kitchen Architecture Simulator</h2>
          <p class="phase-desc">You have a strict <strong>₹25.0 Crore turnaround CapEx budget</strong>. Redesign McDonald's India across 4 cultural friction points—every rupee spent trades off Cash Reserve against Indian Brand Trust.</p>
        </div>
        <div class="kpi-cell">
          <span class="kpi-lbl">CAPEX ALLOCATED</span>
          <span class="kpi-val ${overBudget ? "text-crimson" : "text-gold"}">₹${spent} Cr / ₹25 Cr</span>
        </div>
      </div>

      ${DATA.cultureDecisions
        .map(
          (dec) => `
          <div class="glass-panel">
            <div class="panel-head">
              <div>
                <h3 class="panel-title">${esc(dec.title)}</h3>
                <p style="font-size:12.5px; color:var(--muted);">${esc(dec.desc)}</p>
              </div>
            </div>
            <div class="grid-${dec.options.length}">
              ${dec.options
                .map((opt) => {
                  const sel = state.act1.culture[dec.id] === opt.id;
                  return `
                    <button class="opt-card ${sel ? "selected" : ""}" data-culture-dec="${dec.id}" data-culture-opt="${opt.id}">
                      <div class="opt-card-head">
                        <span class="opt-title">${esc(opt.label)}</span>
                        <span class="opt-cost">₹${opt.cost} Cr</span>
                      </div>
                      <span class="pill-tag">${esc(opt.tag)}</span>
                      <p class="opt-desc">${esc(opt.detail)}</p>
                    </button>`;
                })
                .join("")}
            </div>
          </div>`
        )
        .join("")}

      ${renderRationaleBlock(
        "a1p2",
        overBudget ? "CapEx exceeds ₹25 Cr! Rebalance your blueprint." : "Select an option for all 4 cultural architecture decisions.",
        allPicked && !overBudget,
        "Lock Kitchen Blueprint & Enter Phase 3 →",
        "lock-a1p2"
      )}`;
  }

  function renderAct1Phase3() {
    const vca = state.act1.vca;
    const totalPct = vca.inbound + vca.ops + vca.outbound + vca.marketing;
    const estCold = Math.min(95, Math.round(15 + vca.inbound * 1.55 + vca.outbound * 0.4));
    const estUnit = Math.max(12, Math.round(38 - vca.inbound * 0.46 - vca.ops * 0.14));

    return `
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">ACT I · PHASE 3 OF 4 · TOPICS 3 &amp; 5: VALUE CHAIN ANALYSIS &amp; RBV (VRIO)</div>
          <h2 class="phase-title">Value Chain Re-Engineering &amp; VRIO Stress-Test</h2>
          <p class="phase-desc">Allocate <strong>exactly 100%</strong> of your operational budget across the 4 Value Chain pillars, then test 4 company assets against <strong>Valuable, Rare, Inimitable, Organized (VRIO)</strong>.</p>
        </div>
        <div class="kpi-cell">
          <span class="kpi-lbl">VCA TOTAL</span>
          <span class="kpi-val ${totalPct === 100 ? "text-emerald" : "text-crimson"}">${totalPct}% / 100%</span>
        </div>
      </div>

      <div class="grid-2">
        <div class="glass-panel">
          <div class="panel-head">
            <h3 class="panel-title">1. Value Chain Budget Allocator</h3>
            <span class="mono ${totalPct === 100 ? "text-emerald" : "text-crimson"}">Est. Unit Cost: ₹${estUnit} · Cold Chain: ${estCold}%</span>
          </div>
          ${DATA.vcaBuckets
            .map(
              (b) => `
              <div class="slider-row">
                <div class="slider-top">
                  <span>${esc(b.name)}</span>
                  <span class="mono text-gold">${vca[b.id]}%</span>
                </div>
                <input type="range" min="${b.min}" max="${b.max}" step="5" value="${vca[b.id]}" data-vca-slider="${b.id}" />
                <div style="font-size:11.5px; color:var(--muted); margin-top:4px;">${esc(b.desc)}</div>
              </div>`
            )
            .join("")}
        </div>

        <div class="glass-panel">
          <div class="panel-head">
            <h3 class="panel-title">2. RBV / VRIO Moat Stress-Test</h3>
            <span class="pill-tag">TOGGLE V · R · I · O FOR EACH ASSET</span>
          </div>
          ${DATA.vrioAssets
            .map((a) => {
              const cur = state.act1.vrio[a.id];
              const isMoat = cur.v && cur.r && cur.i && cur.o;
              return `
                <div class="vrio-grid-row">
                  <div>
                    <div style="font-size:13px; font-weight:700;">${esc(a.name)}</div>
                    <div style="font-size:11px; color:var(--muted);">${esc(a.desc)}</div>
                  </div>
                  ${["v", "r", "i", "o"]
                    .map(
                      (k) => `<button class="vrio-toggle ${cur[k] ? "on" : ""}" data-vrio-asset="${a.id}" data-vrio-key="${k}">${k.toUpperCase()}: ${cur[k] ? "YES" : "NO"}</button>`
                    )
                    .join("")}
                  <div class="mono" style="font-size:10.5px; color:${isMoat ? "#34d399" : "var(--muted)"};">
                    ${isMoat ? "★ SUSTAINED MOAT" : cur.v && cur.r ? "TEMP ADVANTAGE" : cur.v ? "PARITY" : "UNSCORED"}
                  </div>
                </div>`;
            })
            .join("")}
        </div>
      </div>

      ${renderRationaleBlock(
        "a1p3",
        "Value Chain allocation must sum to EXACTLY 100% (currently " + totalPct + "%).",
        totalPct === 100,
        "Lock Value Chain & VRIO → Enter Phase 4 (IFE Matrix) →",
        "lock-a1p3"
      )}`;
  }

  function renderAct1Phase4() {
    let sumW = 0;
    let totalScore = 0;
    DATA.ifeFactors.forEach((f) => {
      const w = Number(state.act1.ifeWeights[f.id] || 0);
      const r = Number(state.act1.ifeRatings[f.id] || 1);
      sumW += w;
      totalScore += w * r;
    });
    const wOk = Math.abs(sumW - 1.0) < 0.005;

    return `
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">ACT I · PHASE 4 OF 4 · TOPIC 6: INTERNAL FACTOR EVALUATION (IFE) MATRIX</div>
          <h2 class="phase-title">10-Factor IFE Matrix &amp; Day 1 Strategy Code</h2>
          <p class="phase-desc">Balance all 10 Weights to sum to <strong>exact 1.00</strong> and assign honest Ratings (1–4) matching your Phase 1–3 choices. Warning: The Day 2 AI Consultant will expose matrix contradictions!</p>
        </div>
        <div class="kpi-cell">
          <span class="kpi-lbl">IFE WEIGHTED SCORE</span>
          <span class="kpi-val ${totalScore >= 2.5 ? "text-emerald" : "text-crimson"}">${totalScore.toFixed(2)} / 4.00</span>
        </div>
      </div>

      <div class="glass-panel">
        <table class="matrix-tbl">
          <thead><tr><th>Key Internal Factor (5 Strengths + 5 Weaknesses)</th><th>Weight (Sum = 1.00)</th><th>Rating (1–4)</th><th>Weighted Score</th></tr></thead>
          <tbody>
            ${DATA.ifeFactors
              .map((f) => {
                const w = Number(state.act1.ifeWeights[f.id] || 0);
                const r = Number(state.act1.ifeRatings[f.id] || 1);
                return `
                  <tr>
                    <td><span class="badge-type badge-${f.type}">${f.type}</span>${esc(f.label)}</td>
                    <td><input class="num-input" type="number" step="0.01" min="0.01" max="0.50" value="${w.toFixed(2)}" data-ife-w="${f.id}" /></td>
                    <td>
                      <select class="sel-input" data-ife-r="${f.id}">
                        ${[1, 2, 3, 4].map((n) => `<option value="${n}" ${r === n ? "selected" : ""}>${n} (${n === 1 ? "Major W" : n === 2 ? "Minor W" : n === 3 ? "Minor S" : "Major S"})</option>`).join("")}
                      </select>
                    </td>
                    <td class="mono text-gold">${(w * r).toFixed(2)}</td>
                  </tr>`;
              })
              .join("")}
          </tbody>
          <tfoot>
            <tr>
              <td>TOTAL (Strategic Benchmark: 2.50)</td>
              <td class="mono ${wOk ? "text-emerald" : "text-crimson"}">${sumW.toFixed(2)} ${wOk ? "✓" : "(MUST BE 1.00)"}</td>
              <td>—</td>
              <td class="mono text-gold">${totalScore.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      ${
        state.act1.strategyCode
          ? `
        <div class="glass-panel" style="border-color:var(--gold);">
          <div class="panel-tag">ACT I COMPLETE · DETERMINISTIC DAY 1 STRATEGY CODE GENERATED</div>
          <div class="code-box" style="margin:12px 0;">${esc(state.act1.strategyCode)}</div>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <span style="font-size:12.5px; color:var(--muted);">Encodes Cash (₹${state.kpi.cash.toFixed(0)} Cr), Trust (${Math.round(state.kpi.trust)}%), Cold-Chain (${Math.round(state.kpi.coldChain)}%), Unit Cost (₹${Math.round(state.kpi.unitCost)}), &amp; IFE (${state.act1.ifeScore.toFixed(2)}).</span>
            <div style="display:flex; gap:10px;">
              <button class="btn-outline" data-copy-code="${esc(state.act1.strategyCode)}">📋 Copy Code</button>
              <button class="btn-gold" data-enter-act2="1">Proceed to ACT II (Day 2 External Battlefield) →</button>
            </div>
          </div>
        </div>`
          : renderRationaleBlock(
              "a1p4",
              `IFE Weights must sum to EXACTLY 1.00 (currently ${sumW.toFixed(2)}).`,
              wOk,
              "Generate Day 1 Strategy Code & Complete Act I →",
              "lock-a1p4"
            )
      }`;
  }

  /* ========================================================================
     3. ACT II UNLOCK GATE & PHASES (1–4)
     ======================================================================== */
  function renderAct2Gate() {
    const prefill = state.act2.codeInput || state.act1.strategyCode || "";
    return `
      <div class="glass-panel" style="max-width:740px; margin:24px auto; text-align:center;">
        <div class="phase-kicker">ACT II · DAY 2 · THE EXTERNAL MARKET BATTLEFIELD</div>
        <h2 class="phase-title" style="margin-bottom:10px;">Enter Your Day 1 Strategy Code</h2>
        <p style="font-size:13.5px; color:var(--muted); margin-bottom:18px;">Your Day 1 internal stats (Cash, Unit Cost, Brand Trust, Cold-Chain Maturity &amp; IFE) directly determine whether you survive Day 2's external market shocks.</p>
        <div style="display:flex; gap:10px; justify-content:center; margin-bottom:14px;">
          <input id="day1-code-input" class="team-input" style="width:320px; font-size:15px; text-align:center;" value="${esc(prefill)}" placeholder="MC-D1-8885-1414-312-GMC" />
          <button class="btn-gold" data-unlock-act2="1">Unlock Act II →</button>
        </div>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button class="btn-outline" data-demo-code="MC-D1-GOLD-312">Use Strong Demo Code (MC-D1-GOLD-312)</button>
          <button class="btn-outline" data-demo-code="MC-D1-WEAK-215">Use Weak Demo Code (MC-D1-WEAK-215)</button>
        </div>
      </div>`;
  }

  function renderAct2Phase1() {
    const spent = state.act2.intelBought.reduce((acc, id) => {
      const r = DATA.intelReports.find((x) => x.id === id);
      return acc + (r ? r.cost : 0);
    }, 0);
    const hasPrimary = state.act2.intelBought.some((id) => id.startsWith("p"));
    const hasSecondary = state.act2.intelBought.some((id) => id.startsWith("s"));
    const ready = state.act2.intelBought.length >= 4 && hasPrimary && hasSecondary && Boolean(state.act2.arena);

    return `
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">ACT II · PHASE 1 OF 4 · TOPICS 7, 8 &amp; 11: EXTERNAL AUDIT, INDUSTRY ANALYSIS &amp; INFO SOURCES</div>
          <h2 class="phase-title">Intelligence Gathering &amp; Industry Redefinition</h2>
          <p class="phase-desc">Spend your <strong>₹100 Lakh research budget</strong> across Primary &amp; Secondary sources (unlock at least 4 reports, mixing both types) to reveal hidden market clues, then redefine your competitive arena.</p>
        </div>
        <div class="kpi-cell"><span class="kpi-lbl">INTEL BUDGET</span><span class="kpi-val text-gold">₹${100 - spent}L Left</span></div>
      </div>

      <div class="grid-3">
        ${DATA.intelReports
          .map((r) => {
            const bought = state.act2.intelBought.includes(r.id);
            const canBuy = !bought && spent + r.cost <= 100;
            return `
              <div class="glass-panel" style="border-color:${bought ? "var(--emerald)" : "var(--border)"}; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
                <div>
                  <div class="panel-tag">${esc(r.kind)}</div>
                  <h3 style="font-size:14.5px; font-weight:800; margin:4px 0 8px;">${esc(r.name)}</h3>
                  ${bought ? `<div style="font-size:12px; color:#a7f3d0; background:rgba(16,185,129,0.14); padding:8px 10px; border-radius:8px; border:1px solid rgba(16,185,129,0.35);">${esc(r.clue)}</div>` : `<div style="font-size:12px; color:var(--dim);">[LOCKED INTELLIGENCE REPORT]</div>`}
                </div>
                <button class="${bought ? "btn-outline" : "btn-gold-sm"}" ${bought || !canBuy ? "disabled" : ""} data-buy-intel="${r.id}">
                  ${bought ? "✓ UNLOCKED" : `Purchase Report (₹${r.cost}L)`}
                </button>
              </div>`;
          })
          .join("")}
      </div>

      <div class="glass-panel">
        <div class="panel-tag">INDUSTRY ANALYSIS · REDEFINE YOUR COMPETITIVE ARENA</div>
        <div class="grid-3" style="margin-top:10px;">
          ${DATA.arenaOptions
            .map(
              (a) => `<button class="opt-card ${state.act2.arena === a.id ? "selected" : ""}" data-select-arena="${a.id}">
                <span class="opt-title">${esc(a.label)}</span>
              </button>`
            )
            .join("")}
        </div>
      </div>

      ${renderRationaleBlock(
        "a2p1",
        "Unlock at least 4 reports (mix of Primary & Secondary) and select your Competitive Arena.",
        ready,
        "Lock Intelligence & Enter Phase 2 (PESTEL & 5 Forces) →",
        "lock-a2p1"
      )}`;
  }

  function renderAct2Phase2() {
    const pestelDone = DATA.pestelEvents.every((e) => state.act2.pestel[e.id] && state.act2.pestel[e.id].cat && state.act2.pestel[e.id].resp);
    const forcesDone = DATA.fiveForcesConfig.every((f) => Boolean(state.act2.forces[f.id]));

    return `
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">ACT II · PHASE 2 OF 4 · TOPICS 9 &amp; 10: PESTEL &amp; PORTER'S FIVE FORCES</div>
          <h2 class="phase-title">PESTEL Radar &amp; Porter’s Five Forces Analyzer</h2>
          <p class="phase-desc">Map all 6 Indian macro-events to their exact PESTEL pillar + strategic response, then rate all 5 competitive forces (notice how your Day 1 Cold Chain alters Supplier Power!).</p>
        </div>
      </div>

      <div class="glass-panel">
        <div class="panel-head"><h3 class="panel-title">1. PESTEL Macro-Event Response Console</h3><span class="pill-tag">MAP ALL 6 EVENTS</span></div>
        ${DATA.pestelEvents
          .map((ev) => {
            const cur = state.act2.pestel[ev.id] || {};
            return `
              <div class="audit-row" style="flex-wrap:wrap;">
                <div class="audit-text" style="min-width:260px;">${esc(ev.event)}</div>
                <select class="sel-input" data-pestel-cat="${ev.id}">
                  <option value="">PESTEL Category...</option>
                  <option value="P" ${cur.cat === "P" ? "selected" : ""}>P — Political</option>
                  <option value="E" ${cur.cat === "E" ? "selected" : ""}>E — Economic</option>
                  <option value="S" ${cur.cat === "S" ? "selected" : ""}>S — Social</option>
                  <option value="T" ${cur.cat === "T" ? "selected" : ""}>T — Technological</option>
                  <option value="En" ${cur.cat === "En" ? "selected" : ""}>E — Environmental</option>
                  <option value="L" ${cur.cat === "L" ? "selected" : ""}>L — Legal</option>
                </select>
                <select class="sel-input" style="max-width:320px;" data-pestel-resp="${ev.id}">
                  <option value="">Strategic Response...</option>
                  ${ev.responses.map((r) => `<option value="${r.id}" ${cur.resp === r.id ? "selected" : ""}>${esc(r.text)}</option>`).join("")}
                </select>
              </div>`;
          })
          .join("")}
      </div>

      <div class="glass-panel">
        <div class="panel-head">
          <h3 class="panel-title">2. Porter’s Five Forces Intensity Simulator</h3>
          <span class="mono text-gold">Day 1 Cold-Chain: ${Math.round(state.kpi.coldChain)}% → Actual Supplier Power: ${state.kpi.coldChain >= 60 ? "LOW (Locked Farms!)" : "HIGH (Spot Exposure!)"}</span>
        </div>
        ${DATA.fiveForcesConfig
          .map((f) => {
            const cur = state.act2.forces[f.id] || "";
            return `
              <div class="audit-row">
                <div class="audit-text"><strong>${esc(f.name)}</strong></div>
                <div class="audit-actions">
                  ${["Low", "Moderate", "High", "Extreme"]
                    .map(
                      (lvl) => `<button class="flag-btn ${cur === lvl ? "sel-S" : ""}" data-force-id="${f.id}" data-force-val="${lvl}">${lvl}</button>`
                    )
                    .join("")}
                </div>
              </div>`;
          })
          .join("")}
      </div>

      ${renderRationaleBlock(
        "a2p2",
        "Complete all 6 PESTEL mappings/responses and rate all 5 Porter Forces.",
        pestelDone && forcesDone,
        "Lock Macro & Industry Forces → Enter Phase 3 (EFE & CPM) →",
        "lock-a2p2"
      )}`;
  }

  function renderAct2Phase3() {
    let efeW = 0, efeS = 0;
    DATA.efeFactors.forEach((f) => {
      const w = Number(state.act2.efeWeights[f.id] || 0);
      const r = Number(state.act2.efeRatings[f.id] || 1);
      efeW += w;
      efeS += w * r;
    });
    let cpmW = 0, mcdT = 0, domT = 0, kfcT = 0;
    DATA.cpmCSFs.forEach((c) => {
      const w = Number(state.act2.cpmWeights[c.id] || 0);
      const sc = state.act2.cpmScores[c.id];
      cpmW += w;
      mcdT += w * sc.mcd;
      domT += w * sc.dom;
      kfcT += w * sc.kfc;
    });
    const ok = Math.abs(efeW - 1.0) < 0.005 && Math.abs(cpmW - 1.0) < 0.005;

    return `
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">ACT II · PHASE 3 OF 4 · TOPICS 12 &amp; 13: EFE MATRIX &amp; 3-COMPETITOR CPM</div>
          <h2 class="phase-title">EFE Matrix &amp; Competitive Profile Matrix Showdown</h2>
          <p class="phase-desc">Balance both the <strong>8-Factor EFE Matrix</strong> and the <strong>3-Competitor CPM (McDonald's vs Domino's vs KFC)</strong> so each Weight column sums to exact <strong>1.00</strong>.</p>
        </div>
      </div>

      <div class="grid-2">
        <div class="glass-panel">
          <div class="panel-head"><h3 class="panel-title">8-Factor EFE Matrix</h3><span class="mono text-gold">Score: ${efeS.toFixed(2)}</span></div>
          <table class="matrix-tbl">
            <thead><tr><th>External Factor</th><th>Wt</th><th>Rtg</th><th>Score</th></tr></thead>
            <tbody>
              ${DATA.efeFactors
                .map((f) => {
                  const w = Number(state.act2.efeWeights[f.id] || 0);
                  const r = Number(state.act2.efeRatings[f.id] || 1);
                  return `
                    <tr>
                      <td><span class="badge-type badge-${f.type}">${f.type}</span>${esc(f.label)}</td>
                      <td><input class="num-input" style="width:62px;" type="number" step="0.01" min="0.01" max="0.50" value="${w.toFixed(2)}" data-efe-w="${f.id}" /></td>
                      <td><select class="sel-input" data-efe-r="${f.id}">${[1, 2, 3, 4].map((n) => `<option value="${n}" ${r === n ? "selected" : ""}>${n}</option>`).join("")}</select></td>
                      <td class="mono text-gold">${(w * r).toFixed(2)}</td>
                    </tr>`;
                })
                .join("")}
            </tbody>
            <tfoot><tr><td>TOTAL</td><td class="mono ${Math.abs(efeW - 1) < 0.005 ? "text-emerald" : "text-crimson"}">${efeW.toFixed(2)}</td><td>—</td><td class="mono text-gold">${efeS.toFixed(2)}</td></tr></tfoot>
          </table>
        </div>

        <div class="glass-panel">
          <div class="panel-head"><h3 class="panel-title">3-Competitor CPM Showdown</h3><span class="mono text-emerald">McD ${mcdT.toFixed(2)} vs Dom ${domT.toFixed(2)} vs KFC ${kfcT.toFixed(2)}</span></div>
          <table class="matrix-tbl">
            <thead><tr><th>Critical Success Factor</th><th>Wt</th><th>McD</th><th>Dom</th><th>KFC</th></tr></thead>
            <tbody>
              ${DATA.cpmCSFs
                .map((c) => {
                  const w = Number(state.act2.cpmWeights[c.id] || 0);
                  const sc = state.act2.cpmScores[c.id];
                  return `
                    <tr>
                      <td>${esc(c.name)}</td>
                      <td><input class="num-input" style="width:60px;" type="number" step="0.05" min="0.05" max="0.50" value="${w.toFixed(2)}" data-cpm-w="${c.id}" /></td>
                      <td><select class="sel-input" data-cpm-s="${c.id}" data-cpm-c="mcd">${[1,2,3,4].map((n) => `<option value="${n}" ${sc.mcd === n ? "selected" : ""}>${n}</option>`).join("")}</select></td>
                      <td><select class="sel-input" data-cpm-s="${c.id}" data-cpm-c="dom">${[1,2,3,4].map((n) => `<option value="${n}" ${sc.dom === n ? "selected" : ""}>${n}</option>`).join("")}</select></td>
                      <td><select class="sel-input" data-cpm-s="${c.id}" data-cpm-c="kfc">${[1,2,3,4].map((n) => `<option value="${n}" ${sc.kfc === n ? "selected" : ""}>${n}</option>`).join("")}</select></td>
                    </tr>`;
                })
                .join("")}
            </tbody>
            <tfoot><tr><td>WEIGHTED SCORE</td><td class="mono ${Math.abs(cpmW - 1) < 0.005 ? "text-emerald" : "text-crimson"}">${cpmW.toFixed(2)}</td><td class="mono text-gold">${mcdT.toFixed(2)}</td><td class="mono">${domT.toFixed(2)}</td><td class="mono">${kfcT.toFixed(2)}</td></tr></tfoot>
          </table>
        </div>
      </div>

      ${renderRationaleBlock(
        "a2p3",
        `Both EFE (${efeW.toFixed(2)}) and CPM (${cpmW.toFixed(2)}) weights must sum to exact 1.00.`,
        ok,
        "Lock Scorecards → Enter Phase 4 (4-Quarter CEO Simulator) →",
        "lock-a2p3"
      )}`;
  }

  function renderAct2Phase4() {
    const qIdx = state.act2.currentQuarterIdx;
    const q = DATA.quarters[qIdx];
    const picked = state.act2.quarters[q.id];

    return `
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">ACT II · PHASE 4 OF 4 · 4-QUARTER "CEO LIFE SIMULATOR" (2004–2010)</div>
          <h2 class="phase-title">${esc(q.code)} — ${esc(q.title)}</h2>
          <p class="phase-desc"><strong>MARKET SHOCK:</strong> ${esc(q.shock)}</p>
        </div>
        <div class="kpi-cell"><span class="kpi-lbl">QUARTER</span><span class="kpi-val text-gold">Q${qIdx + 1} / 4</span></div>
      </div>

      <div class="grid-3">
        ${q.options
          .map(
            (opt) => `
            <button class="opt-card ${picked === opt.id ? "selected" : ""}" data-q-id="${q.id}" data-q-opt="${opt.id}">
              <div class="opt-card-head"><span class="opt-title">${esc(opt.label)}</span></div>
              <span class="pill-tag">${esc(opt.tag)}</span>
              <p class="opt-desc">${esc(opt.desc)}</p>
            </button>`
          )
          .join("")}
      </div>

      ${
        state.act2.quarterLogs.length
          ? `<div class="glass-panel">
               <div class="panel-tag">PREVIOUS QUARTER FINANCIAL LEDGER</div>
               ${state.act2.quarterLogs
                 .map((l) => `<div style="font-size:12.5px; padding:7px 0; border-bottom:1px solid var(--border); color:#e2e8f0;"><strong class="mono text-gold">${esc(l.code)}:</strong> ${esc(l.summary)} <span class="mono ${l.profitDelta >= 0 ? "text-emerald" : "text-crimson"}">(${l.profitDelta >= 0 ? "+" : ""}₹${l.profitDelta.toFixed(1)} Cr Profit)</span></div>`)
                 .join("")}
             </div>`
          : ""
      }

      ${renderRationaleBlock(
        `a2q${qIdx + 1}`,
        `Select a strategic decision for ${q.code} to execute the quarter.`,
        Boolean(picked),
        qIdx < 3 ? `Execute ${q.code} & Advance to Q${qIdx + 2} →` : "Execute Q4 & Launch AI Causal Replay →",
        "lock-quarter"
      )}`;
  }

  /* ========================================================================
     4. AI CONSULTANT CAUSAL REPLAY, 6 ENDINGS, PROFIT ₹ & CORRECT PATH
     ======================================================================== */
  function renderAIReplay() {
    const ending = AI.determineEnding(state);
    const critiques = AI.generateCausalCritique(state);
    const leaderboard = AI.saveToLeaderboard(state, ending);

    const timeline = [
      { label: "D1·P1 Audit", detail: `Flagged 4 functional dossiers. Starting Audit Accuracy: ${state.kpi.auditAccuracy}%.` },
      { label: "D1·P2 Culture", detail: `Kitchen: ${state.act1.culture.grill || "N/A"} · Menu: ${state.act1.culture.menu || "N/A"} · SOP: ${state.act1.culture.sop || "N/A"}.` },
      { label: "D1·P3 VCA/VRIO", detail: `Inbound Cold-Chain Spend: ${state.act1.vca.inbound}% · Cold-Chain Maturity: ${Math.round(state.kpi.coldChain)}% · Unit Cost: ₹${Math.round(state.kpi.unitCost)}.` },
      { label: "D1·P4 IFE", detail: `10-Factor IFE Score: ${(state.act1.ifeScore || 0).toFixed(2)} · Code: ${state.act1.strategyCode || "Demo"}.` },
      { label: "D2·P1 Intel", detail: `Unlocked ${state.act2.intelBought.length} intel reports · Arena: ${state.act2.arena || "N/A"}.` },
      { label: "D2·P2 PESTEL", detail: `Mapped 6 PESTEL events & 5 Porter Forces.` },
      { label: "D2·P3 EFE/CPM", detail: `EFE: ${(state.act2.efeScore || 0).toFixed(2)} · CPM: McD ${(state.act2.cpmMcd || 0).toFixed(2)} vs Dom ${(state.act2.cpmDom || 0).toFixed(2)} vs KFC ${(state.act2.cpmKfc || 0).toFixed(2)}.` },
      { label: "D2·P4 4 Qtrs", detail: state.act2.quarterLogs.map((l) => `${l.code} (${l.profitDelta >= 0 ? "+" : ""}₹${l.profitDelta.toFixed(1)} Cr)`).join(" · ") || "Completed 4 Quarters." }
    ];

    const activeScrub = timeline[state.replayScrubIdx] || timeline[0];

    return `
      <div class="ending-banner">
        <div>
          <div class="phase-kicker">${esc(ending.rank)} · TEAM: ${esc(state.teamName)}</div>
          <h2 class="phase-title" style="margin-bottom:8px;">${esc(ending.title)}</h2>
          <p style="font-size:14px; color:#e2e8f0; line-height:1.55;">${esc(ending.summary)}</p>
        </div>
        <div class="ending-profit-hero">
          <div class="kpi-lbl">FINAL CUMULATIVE NET PROFIT SCORE</div>
          <div class="profit-big ${state.kpi.profit >= 0 ? "text-emerald" : "text-crimson"}">${state.kpi.profit >= 0 ? "+" : ""}₹${state.kpi.profit.toFixed(1)} Cr</div>
          <div class="mono" style="font-size:11.5px; color:var(--muted); margin-top:6px;">
            Rev ₹${state.kpi.revenue.toFixed(0)} Cr · Share ${Math.round(state.kpi.share)}% · Trust ${Math.round(state.kpi.trust)}%
          </div>
          <div class="mono" style="font-size:11px; color:var(--gold); margin-top:4px;">
            IFE ${(state.act1.ifeScore || 0).toFixed(2)} · EFE ${(state.act2.efeScore || 0).toFixed(2)} · CPM ${(state.act2.cpmMcd || 0).toFixed(2)}
          </div>
          <button class="btn-gold-sm" style="margin-top:10px;" data-copy-score-code="${esc(`MC-SCORE|${state.teamName}|${state.kpi.profit.toFixed(1)}|${state.kpi.revenue.toFixed(0)}|${Math.round(state.kpi.share)}|${Math.round(state.kpi.trust)}|${(state.act1.ifeScore || 0).toFixed(2)}|${(state.act2.efeScore || 0).toFixed(2)}|${(state.act2.cpmMcd || 0).toFixed(2)}|${ending.title}`)}">📋 Copy Score for Teacher Top-60</button>
        </div>
      </div>

      <div class="dossier-tabs">
        <button class="dossier-tab ${state.replayTab === "critique" ? "active" : ""}" data-replay-tab="critique">🤖 Custom AI Causal Feedback (${critiques.length})</button>
        <button class="dossier-tab ${state.replayTab === "scrubber" ? "active" : ""}" data-replay-tab="scrubber">⏱ 8-Phase Interactive Replay</button>
        <button class="dossier-tab ${state.replayTab === "correct" ? "active" : ""}" data-replay-tab="correct">✅ The Correct Strategic Path (1996–2010)</button>
        <button class="dossier-tab ${state.replayTab === "leaderboard" ? "active" : ""}" data-replay-tab="leaderboard">🏆 Classroom Leaderboard (${leaderboard.length})</button>
      </div>

      ${
        state.replayTab === "critique"
          ? `<div class="glass-panel">
               <div class="panel-head"><h3 class="panel-title">Custom AI Consultant Causal Diagnostic</h3><span class="pill-tag">BASED ON YOUR EXACT DAY 1 + DAY 2 DECISIONS</span></div>
               ${critiques
                 .map(
                   (c) => `<div class="critique-card ${c.type}">
                     <div class="panel-tag" style="color:${c.type === "flaw" ? "#ff6b60" : "#34d399"};">${esc(c.tag)}</div>
                     <div style="font-size:13.5px; line-height:1.5; margin-top:4px;">${esc(c.text)}</div>
                   </div>`
                 )
                 .join("")}
             </div>`
          : ""
      }

      ${
        state.replayTab === "scrubber"
          ? `<div class="glass-panel">
               <div class="panel-head"><h3 class="panel-title">Interactive 8-Phase Timeline Scrubber</h3><span class="pill-tag">CLICK ANY PHASE TO INSPECT</span></div>
               <div class="scrubber-bar">
                 ${timeline.map((t, i) => `<button class="scrub-btn ${i === state.replayScrubIdx ? "active" : ""}" data-scrub-idx="${i}">${esc(t.label)}</button>`).join("")}
               </div>
               <div style="padding:16px; border-radius:12px; background:rgba(255,255,255,0.03); border:1px solid var(--border-hi);">
                 <div class="panel-tag">${esc(activeScrub.label)}</div>
                 <div style="font-size:14.5px; margin-top:6px; line-height:1.5;">${esc(activeScrub.detail)}</div>
               </div>
             </div>`
          : ""
      }

      ${
        state.replayTab === "correct"
          ? `<div class="glass-panel">
               <div class="panel-head"><h3 class="panel-title">The Correct Strategic Path — McDonald's India (1996–2010 Benchmark)</h3><span class="pill-tag">HOW TO ACHIEVE ₹200+ CR MONARCH ENDING</span></div>
               ${DATA.correctPath
                 .map(
                   (cp, i) => `<div class="critique-card synergy">
                     <div class="panel-tag" style="color:#34d399;">STEP ${i + 1} · ${esc(cp.phase)}</div>
                     <div style="font-size:13.2px; margin-top:4px; line-height:1.45;">${esc(cp.best)}</div>
                   </div>`
                 )
                 .join("")}
             </div>`
          : ""
      }

      ${
        state.replayTab === "leaderboard"
          ? `<div class="glass-panel">
               <div class="panel-head"><h3 class="panel-title">Classroom Executive Leaderboard (Ranked by Net Profit ₹ Cr)</h3></div>
               <table class="matrix-tbl">
                 <thead><tr><th>Rank</th><th>Team</th><th>Net Profit (₹ Cr)</th><th>Revenue</th><th>Share</th><th>Trust</th><th>IFE / EFE / CPM</th><th>Ending</th></tr></thead>
                 <tbody>
                   ${leaderboard
                     .map(
                       (e, idx) => `<tr>
                         <td class="mono text-gold">#${idx + 1}</td>
                         <td><strong>${esc(e.team)}</strong></td>
                         <td class="mono ${e.profit >= 0 ? "text-emerald" : "text-crimson"}">${e.profit >= 0 ? "+" : ""}₹${e.profit.toFixed(1)} Cr</td>
                         <td class="mono">₹${e.revenue.toFixed(0)} Cr</td>
                         <td class="mono">${e.share}%</td>
                         <td class="mono">${e.trust}%</td>
                         <td class="mono">${e.ife} / ${e.efe} / ${e.cpm}</td>
                         <td>${esc(e.endingTitle)}</td>
                       </tr>`
                     )
                     .join("")}
                 </tbody>
               </table>
             </div>`
          : ""
      }`;
  }

  /* ========================================================================
     5. MAIN RENDER & LOCK HANDLERS
     ======================================================================== */
  function renderAll() {
    renderHUD();
    const stage = document.getElementById("warroom-stage");
    if (state.act === 1) {
      if (state.phase === 1) stage.innerHTML = renderAct1Phase1();
      else if (state.phase === 2) stage.innerHTML = renderAct1Phase2();
      else if (state.phase === 3) stage.innerHTML = renderAct1Phase3();
      else stage.innerHTML = renderAct1Phase4();
    } else if (state.act === 2) {
      if (!state.act2.unlocked) stage.innerHTML = renderAct2Gate();
      else if (state.phase === 1) stage.innerHTML = renderAct2Phase1();
      else if (state.phase === 2) stage.innerHTML = renderAct2Phase2();
      else if (state.phase === 3) stage.innerHTML = renderAct2Phase3();
      else stage.innerHTML = renderAct2Phase4();
    } else {
      stage.innerHTML = renderAIReplay();
    }
  }

  function executeQuarter() {
    const qIdx = state.act2.currentQuarterIdx;
    const q = DATA.quarters[qIdx];
    const choice = state.act2.quarters[q.id];
    let pDelta = 0, rDelta = 0, sDelta = 0, tDelta = 0, cDelta = 0, summary = "";

    if (q.id === "q1") {
      if (choice === "happy20") {
        if (state.kpi.unitCost <= 20 && state.kpi.coldChain >= 55) {
          pDelta = +58; rDelta = +95; sDelta = +11; tDelta = +6; cDelta = +24;
          summary = "₹20 Happy Price Menu exploded volume WITH profitable unit economics!";
        } else {
          pDelta = -32; rDelta = +70; sDelta = +9; tDelta = +2; cDelta = -18;
          summary = "₹20 Menu packed stores, but high Day 1 Unit Cost caused heavy loss per burger!";
        }
      } else if (choice === "mid35") {
        pDelta = +22; rDelta = +35; sDelta = +4; tDelta = +1; cDelta = +10;
        summary = "₹35 Combo earned steady profit with modest share gain.";
      } else {
        pDelta = +10; rDelta = +10; sDelta = -2; tDelta = -4; cDelta = +5;
        summary = "Holding ₹65 preserved per-unit margin but lost mass youth share.";
      }
    } else if (q.id === "q2") {
      if (choice === "mccafe") {
        if (state.kpi.coldChain >= 55) {
          pDelta = +64; rDelta = +60; sDelta = +4; tDelta = +5; cDelta = +28;
          summary = "Gujarat farm contracts neutralized 35% inflation & McCafé surged margins!";
        } else {
          pDelta = +12; rDelta = +30; sDelta = +2; tDelta = +2; cDelta = +4;
          summary = "McCafé helped, but weak Day 1 farm contracts exposed food costs to inflation.";
        }
      } else if (choice === "hike25") {
        pDelta = +8; rDelta = -15; sDelta = -4; tDelta = -9; cDelta = +4;
        summary = "25% price hike angered students & slowed footfall.";
      } else {
        pDelta = +14; rDelta = -10; sDelta = -3; tDelta = -18; cDelta = +6;
        summary = "Shrinkflation damaged Indian family trust.";
      }
    } else if (q.id === "q3") {
      if (choice === "mcdelivery") {
        pDelta = +46; rDelta = +75; sDelta = +7; tDelta = +4; cDelta = +14;
        summary = "66000666 McDelivery & Highway Drive-Thrus matched Domino's convenience!";
      } else if (choice === "malls") {
        pDelta = +16; rDelta = +15; sDelta = -3; tDelta = 0; cDelta = +8;
        summary = "Mall-only strategy saved CapEx but ceded home delivery to Domino's.";
      } else {
        pDelta = -18; rDelta = +40; sDelta = +2; tDelta = -5; cDelta = -10;
        summary = "50%-off coupons eroded margins and cheapened brand equity.";
      }
    } else if (q.id === "q4") {
      if (choice === "tier2") {
        if (state.kpi.coldChain >= 60 && state.kpi.trust >= 55) {
          pDelta = +72; rDelta = +110; sDelta = +9; tDelta = +5; cDelta = +30;
          summary = "Tier-2 expansion (Pune, Ahmedabad, Jaipur, Lucknow) scaled profitably!";
        } else {
          pDelta = -28; rDelta = +45; sDelta = +3; tDelta = -10; cDelta = -14;
          summary = "Tier-2 expansion suffered severe spoilage & trust friction without cold chain.";
        }
      } else if (choice === "metro") {
        pDelta = +24; rDelta = +20; sDelta = -2; tDelta = +1; cDelta = +12;
        summary = "Metro-only kept operations safe but capped national share.";
      } else {
        pDelta = -35; rDelta = +65; sDelta = +4; tDelta = -24; cDelta = -18;
        summary = "Uncontrolled franchising triggered FSSAI fines & hygiene backlash.";
      }
    }

    // Cultural leak penalty if shared grills were kept
    if (q.id === "q2" && state.act1.culture.grill === "shared") {
      tDelta -= 22;
      pDelta -= 25;
      summary += " [CULTURAL LEAK: Shared grill news slashed Brand Trust!]";
    }

    state.kpi.profit += pDelta;
    state.kpi.revenue += rDelta;
    state.kpi.share = Math.max(2, Math.min(55, state.kpi.share + sDelta));
    state.kpi.trust = Math.max(10, Math.min(99, state.kpi.trust + tDelta));
    state.kpi.cash += cDelta;
    state.act2.quarterLogs.push({ code: q.code, choice, profitDelta: pDelta, summary });

    if (qIdx < 3) {
      state.act2.currentQuarterIdx += 1;
      showToast(`${q.code} Executed! Net Profit ${pDelta >= 0 ? "+" : ""}₹${pDelta.toFixed(1)} Cr`);
    } else {
      state.act2.completedPhases.push(4);
      state.act = 3;
      showToast("All 4 Quarters Complete! Launching AI Consultant Causal Replay...");
    }
  }

  /* ========================================================================
     6. EVENT DELEGATION & TIMER
     ======================================================================== */
  document.addEventListener("click", (e) => {
    const t = e.target;

    // Nav act pills
    const navAct = t.closest("[data-nav-act]");
    if (navAct) {
      const targetAct = parseInt(navAct.dataset.navAct, 10);
      if (targetAct === 3 && !state.hostUnlock && state.act2.quarterLogs.length < 4) {
        showToast("Complete Day 2 Q4 first (or toggle Host Unlock ON from PC).");
        return;
      }
      state.act = targetAct;
      state.phase = 1;
      saveAndSync();
      renderAll();
      return;
    }

    // Phase stepper jump
    const jp = t.closest("[data-jump-phase]");
    if (jp) {
      const p = parseInt(jp.dataset.jumpPhase, 10);
      const done = state.act === 1 ? state.act1.completedPhases : state.act2.completedPhases;
      if (state.hostUnlock || done.includes(p) || p <= state.phase) {
        state.phase = p;
        saveAndSync();
        renderAll();
      } else {
        showToast("Complete current phase first (or enable PC Host Unlock).");
      }
      return;
    }

    // Dossier tab
    const dt = t.closest("[data-select-dossier]");
    if (dt) { state.act1.activeDossier = dt.dataset.selectDossier; saveAndSync(); renderAll(); return; }

    // Flag S/W
    const fb = t.closest("[data-flag-item]");
    if (fb) { state.act1.flags[fb.dataset.flagItem] = fb.dataset.flagVal; saveAndSync(); renderAll(); return; }

    // Culture option
    const co = t.closest("[data-culture-dec]");
    if (co) { state.act1.culture[co.dataset.cultureDec] = co.dataset.cultureOpt; saveAndSync(); renderAll(); return; }

    // VRIO toggle
    const vt = t.closest("[data-vrio-asset]");
    if (vt) {
      const a = vt.dataset.vrioAsset, k = vt.dataset.vrioKey;
      state.act1.vrio[a][k] = !state.act1.vrio[a][k];
      saveAndSync();
      renderAll();
      return;
    }

    // Copy score code for GitHub Pages Top-60 Dashboard
    const csc = t.closest("[data-copy-score-code]");
    if (csc) {
      navigator.clipboard && navigator.clipboard.writeText(csc.dataset.copyScoreCode);
      showToast("Score Code copied! Send it to your teacher for the Top 60 Dashboard.");
      return;
    }

    // Copy strategy code
    const cc = t.closest("[data-copy-code]");
    if (cc) {
      navigator.clipboard && navigator.clipboard.writeText(cc.dataset.copyCode);
      showToast("Strategy Code copied to clipboard!");
      return;
    }

    // Enter Act 2 directly
    if (t.closest("[data-enter-act2]")) {
      state.act = 2; state.phase = 1;
      state.act2.codeInput = state.act1.strategyCode;
      saveAndSync(); renderAll(); return;
    }

    // Demo code buttons
    const dc = t.closest("[data-demo-code]");
    if (dc) {
      const res = AI.decodeDay1Code(dc.dataset.demoCode);
      if (res.valid) {
        applyDecodedAct1(res, dc.dataset.demoCode);
        saveAndSync(); renderAll();
      }
      return;
    }

    // Unlock Act 2 via input
    if (t.closest("[data-unlock-act2]")) {
      const inp = document.getElementById("day1-code-input");
      const val = inp ? inp.value : "";
      const res = AI.decodeDay1Code(val);
      if (!res.valid) { showToast("Invalid Strategy Code! Use your Day 1 code or a Demo Code."); return; }
      applyDecodedAct1(res, val);
      saveAndSync(); renderAll(); return;
    }

    // Buy Intel
    const bi = t.closest("[data-buy-intel]");
    if (bi) {
      const id = bi.dataset.buyIntel;
      if (!state.act2.intelBought.includes(id)) {
        state.act2.intelBought.push(id);
        saveAndSync(); renderAll();
      }
      return;
    }

    // Arena select
    const ar = t.closest("[data-select-arena]");
    if (ar) { state.act2.arena = ar.dataset.selectArena; saveAndSync(); renderAll(); return; }

    // Five Forces select
    const ff = t.closest("[data-force-id]");
    if (ff) { state.act2.forces[ff.dataset.forceId] = ff.dataset.forceVal; saveAndSync(); renderAll(); return; }

    // Quarter choice
    const qc = t.closest("[data-q-id]");
    if (qc) { state.act2.quarters[qc.dataset.qId] = qc.dataset.qOpt; saveAndSync(); renderAll(); return; }

    // Replay tabs & scrubber
    const rt = t.closest("[data-replay-tab]");
    if (rt) { state.replayTab = rt.dataset.replayTab; saveAndSync(); renderAll(); return; }
    const sc = t.closest("[data-scrub-idx]");
    if (sc) { state.replayScrubIdx = parseInt(sc.dataset.scrubIdx, 10); saveAndSync(); renderAll(); return; }

    // LOCK ACTIONS
    const la = t.closest("[data-lock-action]");
    if (la) {
      const actName = la.dataset.lockAction;
      if (actName === "lock-a1p1") {
        let correct = 0;
        DATA.dossiers.forEach((d) => d.items.forEach((it) => { if (state.act1.flags[it.id] === it.truth) correct++; }));
        state.kpi.auditAccuracy = Math.round((correct / 16) * 100);
        state.act1.completedPhases.push(1);
        state.phase = 2;
        showToast(`Audit Locked! Accuracy: ${state.kpi.auditAccuracy}% (${correct}/16)`);
      } else if (actName === "lock-a1p2") {
        let spent = 0, tDelta = 0, cDelta = 0;
        DATA.cultureDecisions.forEach((dec) => {
          const o = dec.options.find((x) => x.id === state.act1.culture[dec.id]);
          if (o) { spent += o.cost; tDelta += o.trustDelta; cDelta += o.costDelta; }
        });
        state.kpi.cash = Math.max(0, 25 - spent);
        state.kpi.trust = Math.max(12, Math.min(96, 38 + tDelta));
        state.kpi.unitCost = Math.max(14, state.kpi.unitCost + cDelta);
        state.act1.completedPhases.push(2);
        state.phase = 3;
        showToast(`Kitchen Blueprint Locked! Brand Trust: ${Math.round(state.kpi.trust)}%`);
      } else if (actName === "lock-a1p3") {
        const vca = state.act1.vca;
        state.kpi.coldChain = Math.min(95, Math.round(15 + vca.inbound * 1.55 + vca.outbound * 0.4));
        state.kpi.unitCost = Math.max(12, Math.round(38 - vca.inbound * 0.46 - vca.ops * 0.14));
        state.act1.completedPhases.push(3);
        state.phase = 4;
        showToast(`Value Chain Locked! Unit Cost: ₹${state.kpi.unitCost} · Cold Chain: ${state.kpi.coldChain}%`);
      } else if (actName === "lock-a1p4") {
        let sc = 0;
        DATA.ifeFactors.forEach((f) => { sc += Number(state.act1.ifeWeights[f.id] || 0) * Number(state.act1.ifeRatings[f.id] || 1); });
        state.act1.ifeScore = sc;
        state.act1.strategyCode = AI.encodeDay1Code(state);
        state.act1.completedPhases.push(4);
        showToast(`Day 1 Strategy Code Generated: ${state.act1.strategyCode}`);
      } else if (actName === "lock-a2p1") {
        state.act2.completedPhases.push(1);
        state.phase = 2;
        showToast("External Intelligence Locked! Entering PESTEL & 5 Forces.");
      } else if (actName === "lock-a2p2") {
        state.act2.completedPhases.push(2);
        state.phase = 3;
        showToast("PESTEL & 5 Forces Locked! Entering EFE & CPM Showdown.");
      } else if (actName === "lock-a2p3") {
        let efeS = 0, mT = 0, dT = 0, kT = 0;
        DATA.efeFactors.forEach((f) => { efeS += Number(state.act2.efeWeights[f.id] || 0) * Number(state.act2.efeRatings[f.id] || 1); });
        DATA.cpmCSFs.forEach((c) => {
          const w = Number(state.act2.cpmWeights[c.id] || 0);
          mT += w * state.act2.cpmScores[c.id].mcd;
          dT += w * state.act2.cpmScores[c.id].dom;
          kT += w * state.act2.cpmScores[c.id].kfc;
        });
        state.act2.efeScore = efeS;
        state.act2.cpmMcd = mT; state.act2.cpmDom = dT; state.act2.cpmKfc = kT;
        state.act2.completedPhases.push(3);
        state.phase = 4;
        showToast(`Scorecards Locked! EFE ${efeS.toFixed(2)} · CPM ${mT.toFixed(2)}`);
      } else if (actName === "lock-quarter") {
        executeQuarter();
      }
      if (state.act !== 3) {
        AI.saveToLeaderboard(state, null, `Act ${state.act} · Phase ${state.phase}`);
      }
      saveAndSync();
      renderAll();
    }
  });

  function applyDecodedAct1(res, rawCode) {
    state.kpi.trust = res.trust;
    state.kpi.coldChain = res.coldChain;
    state.kpi.unitCost = res.unitCost;
    state.kpi.cash = res.cash;
    state.act1.ifeScore = res.ifeScore;
    state.act1.culture.grill = res.grill;
    state.act1.culture.menu = res.menu;
    state.act1.strategyCode = rawCode.toUpperCase();
    state.act2.unlocked = true;
    state.timerSec = 1800;
    showToast(`Act II Unlocked (${res.label})!`);
  }

  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.vcaSlider) {
      state.act1.vca[t.dataset.vcaSlider] = parseInt(t.value, 10);
      saveAndSync(); renderAll();
    } else if (t.dataset.ifeW) {
      state.act1.ifeWeights[t.dataset.ifeW] = parseFloat(t.value) || 0;
      saveAndSync(); renderAll();
    } else if (t.dataset.efeW) {
      state.act2.efeWeights[t.dataset.efeW] = parseFloat(t.value) || 0;
      saveAndSync(); renderAll();
    } else if (t.dataset.cpmW) {
      state.act2.cpmWeights[t.dataset.cpmW] = parseFloat(t.value) || 0;
      saveAndSync(); renderAll();
    } else if (t.id === "team-name-input") {
      state.teamName = t.value || "Team Alpha";
      saveAndSync();
    }
  });

  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.rationaleKey) {
      const bucket = state.act === 1 ? state.act1.rationales : state.act2.rationales;
      if (!bucket[t.dataset.rationaleKey]) bucket[t.dataset.rationaleKey] = { p: "", s: "" };
      bucket[t.dataset.rationaleKey][t.dataset.rationaleSlot] = t.value;
      saveAndSync(); renderAll();
    } else if (t.dataset.ifeR) {
      state.act1.ifeRatings[t.dataset.ifeR] = parseInt(t.value, 10);
      saveAndSync(); renderAll();
    } else if (t.dataset.efeR) {
      state.act2.efeRatings[t.dataset.efeR] = parseInt(t.value, 10);
      saveAndSync(); renderAll();
    } else if (t.dataset.cpmS) {
      state.act2.cpmScores[t.dataset.cpmS][t.dataset.cpmC] = parseInt(t.value, 10);
      saveAndSync(); renderAll();
    } else if (t.dataset.pestelCat) {
      if (!state.act2.pestel[t.dataset.pestelCat]) state.act2.pestel[t.dataset.pestelCat] = {};
      state.act2.pestel[t.dataset.pestelCat].cat = t.value;
      saveAndSync(); renderAll();
    } else if (t.dataset.pestelResp) {
      if (!state.act2.pestel[t.dataset.pestelResp]) state.act2.pestel[t.dataset.pestelResp] = {};
      state.act2.pestel[t.dataset.pestelResp].resp = t.value;
      saveAndSync(); renderAll();
    }
  });

  function initHostBar() {
    if (IS_PROJECTOR) {
      document.body.classList.remove("mode-pc");
      document.body.classList.add("mode-projector");
      document.title = "Big Screen · Operation McAloo Executive War Room";
      return;
    }

    document.getElementById("btn-timer-toggle").addEventListener("click", () => {
      state.timerRunning = !state.timerRunning;
      document.getElementById("btn-timer-toggle").textContent = state.timerRunning ? "⏸" : "▶";
    });
    document.getElementById("btn-timer-add").addEventListener("click", () => {
      state.timerSec += 120;
      updateTimerDisplay();
    });
    document.getElementById("btn-host-unlock").addEventListener("click", () => {
      state.hostUnlock = !state.hostUnlock;
      saveAndSync(); renderAll();
      showToast(state.hostUnlock ? "PC Host Unlock ON — Jump to any phase freely." : "PC Host Unlock OFF — Strict pacing restored.");
    });
    document.getElementById("btn-reset-sim").addEventListener("click", () => {
      state = createFreshState();
      saveAndSync(); renderAll();
      showToast("Simulation reset to 1998 Day 1 Phase 1.");
    });
    document.getElementById("btn-top60-dash").addEventListener("click", () => {
      const u = new URL(window.location.href);
      u.searchParams.set("mode", "dashboard");
      window.open(u.toString(), "McAlooTop60Dashboard", "width=1360,height=850");
    });
    document.getElementById("btn-launch-screen").addEventListener("click", () => {
      const u = new URL(window.location.href);
      u.searchParams.set("mode", "projector");
      window.open(u.toString(), "McAlooWarRoomBigScreen", "width=1360,height=800");
      saveAndSync();
    });
  }

  function updateTimerDisplay() {
    const el = document.getElementById("timer-display");
    if (!el) return;
    const m = Math.floor(state.timerSec / 60);
    const s = state.timerSec % 60;
    el.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  setInterval(() => {
    if (!IS_PROJECTOR && state.timerRunning && state.timerSec > 0) {
      state.timerSec -= 1;
      updateTimerDisplay();
    }
  }, 1000);

  /* ========================================================================
     7. LIVE TOP 60 CLASSROOM DASHBOARD (?mode=dashboard)
     ======================================================================== */
  let dashJoinUrl = window.location.origin + "/";
  let dashRows = [];

  async function refreshTop60Dashboard() {
    if (window.location.protocol.startsWith("http")) {
      try {
        const infoRes = await fetch("/api/info");
        if (infoRes.ok) {
          const info = await infoRes.json();
          if (info.joinUrl) dashJoinUrl = info.joinUrl;
        }
      } catch (e) {}
      try {
        const res = await fetch("/api/leaderboard");
        if (res.ok) {
          const data = await res.json();
          dashRows = data.top60 || [];
        }
      } catch (e) {
        dashRows = AI.getLeaderboard();
      }
    } else {
      dashRows = AI.getLeaderboard();
    }
    renderTop60Dashboard();
  }

  function exportTop60CSV() {
    const header = "Rank,Student/Team,Status,Net Profit (Rs Cr),Revenue (Rs Cr),Market Share %,Brand Trust %,IFE,EFE,CPM,Ending\n";
    const body = dashRows
      .map((r, i) => `${i + 1},"${String(r.team).replace(/"/g, '""')}","${r.status || ""}",${r.profit},${r.revenue},${r.share},${r.trust},${r.ife},${r.efe},${r.cpm},"${String(r.endingTitle || "").replace(/"/g, '""')}"`)
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "Operation_McAloo_Top60_Scores.csv";
    a.click();
  }

  function renderTop60Dashboard() {
    const stage = document.getElementById("warroom-stage");
    const top3 = dashRows.slice(0, 3);
    stage.innerHTML = `
      <div class="ending-banner" style="grid-template-columns:1.25fr 0.75fr;">
        <div>
          <div class="phase-kicker">LIVE CLASSROOM COMMAND CENTER · AUTO-REFRESHES EVERY 2.5 SEC</div>
          <h2 class="phase-title" style="margin-bottom:8px;">🏆 Top 60 Executive Leaderboard</h2>
          <p style="font-size:13.5px; color:#cbd5e1;">Tell all 60 students to connect to your Hotspot / Classroom Wi-Fi and open this link on their phone or laptop:</p>
          <div class="code-box" style="margin-top:10px; font-size:20px; padding:10px 14px;">${esc(dashJoinUrl)}</div>
        </div>
        <div class="ending-profit-hero" style="text-align:center;">
          <div class="kpi-lbl">STUDENTS LIVE IN ARENA</div>
          <div class="profit-big text-gold">${dashRows.length} <span style="font-size:18px; color:var(--muted);">/ 60</span></div>
          <div style="display:flex; gap:8px; justify-content:center; margin-top:12px; flex-wrap:wrap;">
            <button class="btn-gold-sm" id="dash-export-csv">⬇ Export CSV</button>
            <button class="host-pill-btn" id="dash-bulk-import">📥 Paste Student Codes</button>
            <button class="host-pill-btn danger" id="dash-clear-all">🗑 Clear Class</button>
          </div>
        </div>
      </div>

      ${
        top3.length
          ? `<div class="grid-3">
               ${top3
                 .map(
                   (r, i) => `
                   <div class="glass-panel" style="border-color:${i === 0 ? "var(--gold)" : i === 1 ? "#cbd5e1" : "#f59e0b"};">
                     <div class="panel-tag">${i === 0 ? "🥇 RANK #1 · CEO CHAMPION" : i === 1 ? "🥈 RANK #2 · RUNNER-UP" : "🥉 RANK #3 · PODIUM"}</div>
                     <h3 class="panel-title" style="margin:4px 0;">${esc(r.team)}</h3>
                     <div class="mono ${r.profit >= 0 ? "text-emerald" : "text-crimson"}" style="font-size:26px; font-weight:800;">${r.profit >= 0 ? "+" : ""}₹${Number(r.profit).toFixed(1)} Cr</div>
                     <div class="mono" style="font-size:11px; color:var(--muted); margin-top:4px;">Share ${r.share}% · Trust ${r.trust}% · ${esc(r.status || "Done")}</div>
                     <div style="font-size:11.5px; color:var(--gold); margin-top:4px;">${esc(r.endingTitle)}</div>
                   </div>`
                 )
                 .join("")}
             </div>`
          : ""
      }

      <div class="glass-panel">
        <div class="panel-head">
          <h3 class="panel-title">Live Ranked Top 60 Students (Sorted by Net Profit ₹ Cr)</h3>
          <span class="pill-tag">LIVE SYNC ACTIVE</span>
        </div>
        <table class="matrix-tbl">
          <thead>
            <tr><th>Rank</th><th>Student / Team</th><th>Progress</th><th>Net Profit (₹ Cr)</th><th>Revenue</th><th>Share</th><th>Trust</th><th>IFE / EFE / CPM</th><th>Ending</th></tr>
          </thead>
          <tbody>
            ${
              dashRows.length
                ? dashRows
                    .map(
                      (r, i) => `
                      <tr>
                        <td class="mono text-gold">#${i + 1}</td>
                        <td><strong>${esc(r.team)}</strong></td>
                        <td class="mono" style="font-size:11px; color:var(--muted);">${esc(r.status || "Playing")}</td>
                        <td class="mono ${r.profit >= 0 ? "text-emerald" : "text-crimson"}" style="font-weight:800;">${r.profit >= 0 ? "+" : ""}₹${Number(r.profit).toFixed(1)} Cr</td>
                        <td class="mono">₹${Number(r.revenue).toFixed(0)} Cr</td>
                        <td class="mono">${r.share}%</td>
                        <td class="mono">${r.trust}%</td>
                        <td class="mono">${r.ife} / ${r.efe} / ${r.cpm}</td>
                        <td style="font-size:11.5px;">${esc(r.endingTitle)}</td>
                      </tr>`
                    )
                    .join("")
                : `<tr><td colspan="9" style="text-align:center; padding:26px; color:var(--muted);">Waiting for students to join at <strong>${esc(dashJoinUrl)}</strong> and lock their first phase...</td></tr>`
            }
          </tbody>
        </table>
      </div>`;

    const expBtn = document.getElementById("dash-export-csv");
    if (expBtn) expBtn.onclick = exportTop60CSV;
    const impBtn = document.getElementById("dash-bulk-import");
    if (impBtn) {
      impBtn.onclick = () => {
        const raw = window.prompt("Paste one or more student MC-SCORE|... lines (from WhatsApp / Class Chat) to add them to Top 60:");
        if (!raw) return;
        let board = AI.getLeaderboard();
        const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.startsWith("MC-SCORE|"));
        lines.forEach((line) => {
          const p = line.split("|");
          if (p.length >= 10) {
            const entry = {
              studentId: p[1], team: p[1], status: "Completed",
              profit: parseFloat(p[2]) || 0, revenue: parseFloat(p[3]) || 0,
              share: parseInt(p[4], 10) || 0, trust: parseInt(p[5], 10) || 0,
              ife: parseFloat(p[6]) || 0, efe: parseFloat(p[7]) || 0, cpm: parseFloat(p[8]) || 0,
              endingTitle: p[9], ts: Date.now()
            };
            board = board.filter((b) => b.team !== entry.team);
            board.push(entry);
          }
        });
        board.sort((a, b) => b.profit - a.profit);
        board = board.slice(0, 60);
        try { localStorage.setItem("operation-mcaloo-warroom-leaderboard-v1", JSON.stringify(board)); } catch (e) {}
        dashRows = board;
        renderTop60Dashboard();
        showToast(`Imported ${lines.length} student score(s) into Top 60!`);
      };
    }
    const clrBtn = document.getElementById("dash-clear-all");
    if (clrBtn) {
      clrBtn.onclick = async () => {
        if (window.location.protocol.startsWith("http")) {
          try { await fetch("/api/clear", { method: "POST" }); } catch (e) {}
        }
        try { localStorage.removeItem("operation-mcaloo-warroom-leaderboard-v1"); } catch (e) {}
        dashRows = [];
        renderTop60Dashboard();
        showToast("Classroom leaderboard cleared!");
      };
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (IS_DASHBOARD) {
      document.body.classList.remove("mode-pc");
      document.body.classList.add("mode-projector");
      document.title = "Live Top 60 Classroom Dashboard · Operation McAloo";
      const hud = document.querySelector(".hud-strip");
      if (hud) hud.style.display = "none";
      refreshTop60Dashboard();
      setInterval(refreshTop60Dashboard, 2500);
      return;
    }
    loadSaved();
    initHostBar();
    updateTimerDisplay();
    renderAll();
  });
})();
