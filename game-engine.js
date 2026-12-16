/* ==========================================================================
   OPERATION McALOO: 30-MINUTE EXECUTIVE WAR ROOM — STABILITY & SYNC EDITION
   Zero-Crash DOM · Reliable ntfy.sh HTTPS Relay (No Re-Render Thrashing)
   Admin Passcode (2523921) · Device-Binding Anti-Cheat · Live Admin Timer
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.WARROOM_DATA;
  const AI = window.AI_REPLAY;

  const params = new URLSearchParams(window.location.search);
  const IS_ADMIN = params.get("mode") === "admin" || params.get("mode") === "dashboard";
  const URL_ROOM = (params.get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

  const STUDENT_STATE_KEY = "mcaloo-student-state-v5";
  const STUDENT_DEVICE_KEY = "mcaloo-device-fingerprint-v1";
  const ADMIN_ROOM_KEY = "mcaloo-admin-room-v5";
  const ADMIN_SCORES_KEY = "mcaloo-admin-top60-v5";
  const ADMIN_AUTH_KEY = "mcaloo-admin-unlocked-v1";
  const ADMIN_PASSCODE = "2523921";

  const NTFY_BASE = "https://ntfy.sh";
  const LOCAL_BC = "BroadcastChannel" in window ? new BroadcastChannel("mcaloo-local-sync-v5") : null;

  function generateRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "MC";
    for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function getOrCreateDeviceId() {
    let saved = "";
    try { saved = localStorage.getItem(STUDENT_DEVICE_KEY) || ""; } catch (e) {}
    if (saved) return saved;
    const raw = [
      navigator.userAgent || "",
      navigator.language || "",
      screen.width + "x" + screen.height,
      Intl.DateTimeFormat().resolvedOptions().timeZone || "",
      Math.random().toString(36).slice(2, 10)
    ].join("|");
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const id = "DEV-" + (h >>> 0).toString(16).toUpperCase().padStart(8, "0");
    try { localStorage.setItem(STUDENT_DEVICE_KEY, id); } catch (e) {}
    return id;
  }

  function signPayload(p, room) {
    const rm = String(room || "").toUpperCase().trim();
    const raw = `${p.studentId}|${p.deviceId}|${p.tasksDone}|${Number(p.profit).toFixed(1)}|${Math.round(p.trust)}|${rm}|MCALOO-SEC-2523921`;
    let h = 5381;
    for (let i = 0; i < raw.length; i++) h = ((h << 5) + h) ^ raw.charCodeAt(i);
    return (h >>> 0).toString(36).toUpperCase();
  }

  const MY_DEVICE_ID = getOrCreateDeviceId();
  let adminAuthenticated = false;
  try { adminAuthenticated = sessionStorage.getItem(ADMIN_AUTH_KEY) === "1"; } catch (e) {}
  let securityAlerts = [];

  function createFreshState() {
    const ifeWeights = {}, ifeRatings = {}, efeWeights = {}, efeRatings = {}, cpmWeights = {}, cpmScores = {}, vrio = {};
    DATA.ifeFactors.forEach((f) => { ifeWeights[f.id] = f.defaultW; ifeRatings[f.id] = f.defaultR; });
    DATA.efeFactors.forEach((f) => { efeWeights[f.id] = f.defaultW; efeRatings[f.id] = f.defaultR; });
    DATA.cpmCSFs.forEach((c) => { cpmWeights[c.id] = c.defaultW; cpmScores[c.id] = { mcd: c.mcd, dom: c.dom, kfc: c.kfc }; });
    DATA.vrioAssets.forEach((a) => { vrio[a.id] = { v: false, r: false, i: false, o: false }; });

    return {
      signedIn: IS_ADMIN,
      studentName: IS_ADMIN ? "Admin Demo" : "",
      rollNo: IS_ADMIN ? "HOST" : "",
      deviceId: MY_DEVICE_ID,
      tasksDone: 0,
      securityBlocked: "",
      roomCode: URL_ROOM || "",
      act: 1,
      phase: 1,
      hostUnlock: false,
      adminView: "dashboard",
      timerSec: 1800,
      timerRunning: false,
      replayScrubIdx: 0,
      replayTab: "critique",

      kpi: { cash: 25.0, profit: 0.0, revenue: 45.0, unitCost: 36, trust: 38, coldChain: 15, share: 8, auditAccuracy: 100 },

      act1: {
        activeDossier: "finance",
        flags: {},
        culture: { grill: null, menu: null, sop: null, ambiance: null },
        vca: { inbound: 30, ops: 25, outbound: 20, marketing: 25 },
        vrio,
        ifeWeights,
        ifeRatings,
        ifeScore: 2.86,
        strategyCode: "",
        rationales: {},
        completedPhases: []
      },

      act2: {
        unlocked: false,
        codeInput: "",
        intelBought: [],
        arena: null,
        pestel: {},
        forces: {},
        efeWeights,
        efeRatings,
        efeScore: 3.10,
        cpmWeights,
        cpmScores,
        cpmMcd: 3.70,
        cpmDom: 3.15,
        cpmKfc: 2.05,
        currentQuarterIdx: 0,
        quarters: {},
        quarterLogs: [],
        rationales: {},
        completedPhases: []
      }
    };
  }

  let state = createFreshState();
  let adminRoomCode = "";
  try { adminRoomCode = (localStorage.getItem(ADMIN_ROOM_KEY) || "").toUpperCase(); } catch (e) {}
  if (!adminRoomCode) {
    adminRoomCode = generateRoomCode();
    try { localStorage.setItem(ADMIN_ROOM_KEY, adminRoomCode); } catch (e) {}
  }

  let adminScoresMap = {};
  try {
    const saved = JSON.parse(localStorage.getItem(ADMIN_SCORES_KEY) || "{}");
    if (saved && typeof saved === "object") adminScoresMap = saved;
  } catch (e) {}

  let adminEventSource = null;
  let adminPollTimer = null;
  let lastAdminMsgTime = 0;
  let studentCmdSource = null;
  let studentPollTimer = null;
  let lastCmdTime = 0;

  /* ========================================================================
     1. RELIABLE HTTPS CLOUD RELAY (ZERO DOM THRASHING, ZERO RATE-LIMITS)
     ======================================================================== */
  function scoreTopic(code) {
    return `mcaloo26-s-${String(code || "").toLowerCase().replace(/[^a-z0-9]/g, "")}`;
  }
  function cmdTopic(code) {
    return `mcaloo26-c-${String(code || "").toLowerCase().replace(/[^a-z0-9]/g, "")}`;
  }

  function getStudentJoinUrl() {
    const u = new URL(window.location.href);
    u.search = "";
    u.searchParams.set("room", adminRoomCode);
    return u.toString();
  }

  function broadcastAdminCommand(cmdObj) {
    const payload = { ...cmdObj, room: adminRoomCode, ts: Date.now() };
    const body = JSON.stringify(payload);
    if (LOCAL_BC) {
      try { LOCAL_BC.postMessage({ type: "ADMIN_CMD", payload }); } catch (e) {}
    }
    fetch(`${NTFY_BASE}/${cmdTopic(adminRoomCode)}`, { method: "POST", body }).catch(() => {});
  }

  async function pollAdminScoresOnce() {
    if (!IS_ADMIN || !adminAuthenticated) return;
    const statusEl = document.getElementById("admin-peer-status");
    const sinceParam = lastAdminMsgTime > 0 ? String(lastAdminMsgTime) : "12h";
    try {
      const res = await fetch(`${NTFY_BASE}/${scoreTopic(adminRoomCode)}/json?poll=1&since=${sinceParam}`, { cache: "no-store" });
      if (!res.ok) return;
      if (statusEl) statusEl.textContent = "🟢 LIVE CONNECTED";
      const text = await res.text();
      if (!text.trim()) return;
      let anyChanged = false;
      text.trim().split("\n").forEach((line) => {
        try {
          const outer = JSON.parse(line);
          if (outer && typeof outer.time === "number" && outer.time >= lastAdminMsgTime) {
            lastAdminMsgTime = outer.time + 1;
          }
          if (outer && outer.event === "message" && outer.message) {
            const payload = JSON.parse(outer.message);
            const verdict = ingestStudentScore(payload, true);
            if (verdict.changed) anyChanged = true;
            if (!verdict.ok && payload.deviceId) {
              broadcastAdminCommand({ action: "REJECT_DEVICE", targetDevice: payload.deviceId, reason: verdict.reason });
            }
          }
        } catch (e) {}
      });
      if (anyChanged && state.adminView === "dashboard") {
        updateAdminTableOnly();
      }
    } catch (e) {
      if (statusEl) statusEl.textContent = "🟡 RETRYING";
    }
  }

  function startAdminListener() {
    const codeEl = document.getElementById("admin-room-code");
    const statusEl = document.getElementById("admin-peer-status");
    if (codeEl) codeEl.textContent = adminRoomCode;
    if (statusEl) statusEl.textContent = "CONNECTING...";

    if (adminEventSource) { try { adminEventSource.close(); } catch (e) {} adminEventSource = null; }
    if (adminPollTimer) { clearInterval(adminPollTimer); adminPollTimer = null; }
    lastAdminMsgTime = 0;

    // 1) Immediate catch-up + gentle 6-second incremental poll (never rate-limited, never wipes DOM)
    pollAdminScoresOnce();
    adminPollTimer = setInterval(pollAdminScoresOnce, 6000);

    // 2) Live SSE push stream for instant sub-second arrivals
    try {
      adminEventSource = new EventSource(`${NTFY_BASE}/${scoreTopic(adminRoomCode)}/sse`);
      adminEventSource.onopen = () => { if (statusEl) statusEl.textContent = "🟢 LIVE CONNECTED"; };
      adminEventSource.onmessage = (ev) => {
        try {
          const outer = JSON.parse(ev.data);
          if (outer && typeof outer.time === "number" && outer.time >= lastAdminMsgTime) {
            lastAdminMsgTime = outer.time + 1;
          }
          if (outer && outer.event === "message" && outer.message) {
            const payload = JSON.parse(outer.message);
            const verdict = ingestStudentScore(payload, true);
            if (verdict.changed && state.adminView === "dashboard") updateAdminTableOnly();
            if (!verdict.ok && payload.deviceId) {
              broadcastAdminCommand({ action: "REJECT_DEVICE", targetDevice: payload.deviceId, reason: verdict.reason });
            }
          }
        } catch (e) {}
      };
    } catch (e) {}
  }

  async function pollStudentCmdOnce() {
    if (IS_ADMIN || !state.roomCode) return;
    const sinceParam = lastCmdTime > 0 ? String(lastCmdTime) : "1h";
    try {
      const res = await fetch(`${NTFY_BASE}/${cmdTopic(state.roomCode)}/json?poll=1&since=${sinceParam}`, { cache: "no-store" });
      if (!res.ok) return;
      setStudentSyncBadge(`🟢 CONNECTED (${state.roomCode})`, true);
      const text = await res.text();
      if (!text.trim()) return;
      text.trim().split("\n").forEach((line) => {
        try {
          const outer = JSON.parse(line);
          if (outer && typeof outer.time === "number" && outer.time >= lastCmdTime) lastCmdTime = outer.time + 1;
          if (outer && outer.event === "message" && outer.message) {
            handleAdminCommandOnStudent(JSON.parse(outer.message));
          }
        } catch (e) {}
      });
    } catch (e) {}
  }

  function startStudentCmdListener() {
    if (IS_ADMIN || !state.roomCode) return;
    if (studentCmdSource) { try { studentCmdSource.close(); } catch (e) {} studentCmdSource = null; }
    if (studentPollTimer) { clearInterval(studentPollTimer); studentPollTimer = null; }
    lastCmdTime = 0;

    pollStudentCmdOnce();
    studentPollTimer = setInterval(pollStudentCmdOnce, 7000);

    try {
      studentCmdSource = new EventSource(`${NTFY_BASE}/${cmdTopic(state.roomCode)}/sse`);
      studentCmdSource.onopen = () => setStudentSyncBadge(`🟢 CONNECTED (${state.roomCode})`, true);
      studentCmdSource.onmessage = (ev) => {
        try {
          const outer = JSON.parse(ev.data);
          if (outer && typeof outer.time === "number" && outer.time >= lastCmdTime) lastCmdTime = outer.time + 1;
          if (outer && outer.event === "message" && outer.message) {
            handleAdminCommandOnStudent(JSON.parse(outer.message));
          }
        } catch (e) {}
      };
    } catch (e) {}
  }

  function handleAdminCommandOnStudent(cmd) {
    if (!cmd) return;
    if (cmd.action === "TIMER_SYNC") {
      if (typeof cmd.timerSec === "number") state.timerSec = Math.max(0, cmd.timerSec);
      if (typeof cmd.timerRunning === "boolean") state.timerRunning = cmd.timerRunning;
      updateTimerUI();
      saveStudentLocal();
    } else if (cmd.action === "REJECT_DEVICE" && cmd.targetDevice === MY_DEVICE_ID) {
      state.securityBlocked = cmd.reason === "DEVICE_MISMATCH"
        ? "ACCESS BLOCKED: This Roll Number is already locked to another device! You cannot play on someone else's phone."
        : "ACCESS BLOCKED: One device can only play for ONE student Roll Number.";
      saveStudentLocal();
      renderAll();
    }
  }

  if (LOCAL_BC) {
    LOCAL_BC.onmessage = (e) => {
      if (!e.data) return;
      if (IS_ADMIN && adminAuthenticated && e.data.type === "STUDENT_SCORE" && e.data.payload) {
        if (String(e.data.room || "").toUpperCase() === adminRoomCode) {
          const v = ingestStudentScore(e.data.payload, true);
          if (v.changed && state.adminView === "dashboard") updateAdminTableOnly();
        }
      } else if (!IS_ADMIN && e.data.type === "ADMIN_CMD" && e.data.payload) {
        if (String(e.data.payload.room || "").toUpperCase() === state.roomCode) handleAdminCommandOnStudent(e.data.payload);
      }
    };
  }

  function ingestStudentScore(p, silent) {
    if (!p || typeof p !== "object") return { ok: false, changed: false, reason: "BAD_DATA" };
    const expectedSig = signPayload(p, adminRoomCode);
    if (p.sig && p.sig !== expectedSig) {
      const alertText = `🛡 TAMPER BLOCKED: Forged packet rejected for ${p.team || "Unknown"}`;
      if (!securityAlerts.includes(alertText)) {
        securityAlerts.unshift(alertText);
        securityAlerts = securityAlerts.slice(0, 10);
        if (!silent && IS_ADMIN && state.adminView === "dashboard") updateAdminTableOnly();
        return { ok: false, changed: true, reason: "TAMPER_DETECTED" };
      }
      return { ok: false, changed: false, reason: "TAMPER_DETECTED" };
    }

    const rollKey = String(p.rollNo || p.studentId || p.team || "student").toLowerCase().trim();
    if (!rollKey) return { ok: false, changed: false, reason: "MISSING_ID" };

    const existing = adminScoresMap[rollKey];
    if (existing && existing.deviceId && p.deviceId && existing.deviceId !== p.deviceId) {
      const alertText = `🚨 DEVICE HIJACK BLOCKED: Roll "${p.rollNo || p.team}" tried playing on another device (${p.deviceId} ≠ ${existing.deviceId})!`;
      if (!securityAlerts.includes(alertText)) {
        securityAlerts.unshift(alertText);
        securityAlerts = securityAlerts.slice(0, 10);
        return { ok: false, changed: true, reason: "DEVICE_MISMATCH" };
      }
      return { ok: false, changed: false, reason: "DEVICE_MISMATCH" };
    }

    if (p.deviceId) {
      const otherOwner = Object.values(adminScoresMap).find(
        (row) => row.deviceId === p.deviceId && String(row.rollNo || row.studentId).toLowerCase().trim() !== rollKey
      );
      if (otherOwner) {
        const alertText = `🚨 MULTI-ACCOUNT BLOCKED: Device ${p.deviceId} (${otherOwner.team}) tried submitting as "${p.team}"!`;
        if (!securityAlerts.includes(alertText)) {
          securityAlerts.unshift(alertText);
          securityAlerts = securityAlerts.slice(0, 10);
          return { ok: false, changed: true, reason: "ONE_DEVICE_ONE_STUDENT" };
        }
        return { ok: false, changed: false, reason: "ONE_DEVICE_ONE_STUDENT" };
      }
    }

    // Deduplicate: do NOT re-render if we already have this exact or newer timestamp!
    if (existing && (existing.ts || 0) >= (p.ts || 0)) {
      return { ok: true, changed: false };
    }

    adminScoresMap[rollKey] = {
      studentId: p.studentId || p.team,
      team: p.team || p.studentId,
      rollNo: p.rollNo || "",
      deviceId: p.deviceId || "",
      tasksDone: Number(p.tasksDone || 0),
      status: p.status || "Playing",
      profit: Number(p.profit || 0),
      revenue: Number(p.revenue || 45),
      share: Math.round(Number(p.share || 8)),
      trust: Math.round(Number(p.trust || 38)),
      ife: Number(p.ife || 0),
      efe: Number(p.efe || 0),
      cpm: Number(p.cpm || 0),
      endingTitle: p.endingTitle || "In Progress",
      ts: p.ts || Date.now()
    };
    try { localStorage.setItem(ADMIN_SCORES_KEY, JSON.stringify(adminScoresMap)); } catch (e) {}
    return { ok: true, changed: true };
  }

  function getSortedTop60() {
    const arr = Object.values(adminScoresMap);
    arr.sort((a, b) => (b.profit - a.profit) || (b.tasksDone - a.tasksDone) || (b.trust - a.trust));
    return arr.slice(0, 60);
  }

  function setStudentSyncBadge(text, ok) {
    const badge = document.getElementById("student-sync-badge");
    const txt = document.getElementById("student-sync-text");
    if (txt) txt.textContent = text;
    if (badge) badge.classList.toggle("offline", !ok);
  }

  function buildStudentPacket(ending, statusLabel) {
    const label = state.rollNo ? `${state.studentName} (${state.rollNo})` : (state.studentName || "Student");
    const packet = {
      studentId: `${state.studentName}-${state.rollNo}`.trim(),
      team: label,
      rollNo: state.rollNo,
      deviceId: MY_DEVICE_ID,
      tasksDone: state.tasksDone || 0,
      status: statusLabel || (ending ? "✅ Finished (8/8)" : `Task ${state.tasksDone}/8`),
      profit: Number(state.kpi.profit.toFixed(1)),
      revenue: Number(state.kpi.revenue.toFixed(1)),
      share: Math.round(state.kpi.share),
      trust: Math.round(state.kpi.trust),
      ife: Number((state.act1.ifeScore || 0).toFixed(2)),
      efe: Number((state.act2.efeScore || 0).toFixed(2)),
      cpm: Number((state.act2.cpmMcd || 0).toFixed(2)),
      endingTitle: ending ? ending.title : "In Progress",
      ts: Date.now()
    };
    packet.sig = signPayload(packet, state.roomCode || "");
    return packet;
  }

  function autoSendToAdmin(ending, statusLabel) {
    if (IS_ADMIN || !state.signedIn) return;
    const payload = buildStudentPacket(ending, statusLabel);
    if (LOCAL_BC && state.roomCode) {
      try { LOCAL_BC.postMessage({ type: "STUDENT_SCORE", room: state.roomCode, payload }); } catch (e) {}
    }
    if (!state.roomCode) {
      setStudentSyncBadge("ENTER ROOM CODE", false);
      return;
    }
    setStudentSyncBadge("SYNCING...", false);
    fetch(`${NTFY_BASE}/${scoreTopic(state.roomCode)}`, {
      method: "POST",
      body: JSON.stringify(payload)
    })
      .then((res) => {
        if (res.ok) setStudentSyncBadge(`🟢 SYNCED (${state.roomCode})`, true);
        else setStudentSyncBadge("SYNC RETRYING", false);
      })
      .catch(() => setStudentSyncBadge("OFFLINE · SAVED", false));
  }

  function saveStudentLocal() {
    if (IS_ADMIN) return;
    try { localStorage.setItem(STUDENT_STATE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function loadStudentLocal() {
    if (IS_ADMIN) return;
    try {
      const raw = localStorage.getItem(STUDENT_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.kpi && parsed.act1 && parsed.act2) {
          state = parsed;
          if (URL_ROOM) state.roomCode = URL_ROOM;
        }
      }
    } catch (e) {}
  }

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
     2. TIMER & HUD
     ======================================================================== */
  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function updateTimerUI() {
    const txt = formatTime(state.timerSec);
    const sEl = document.getElementById("student-timer-display");
    if (sEl) sEl.textContent = txt;
    const aEl = document.getElementById("admin-timer-display");
    if (aEl) aEl.textContent = txt;
    const tBtn = document.getElementById("btn-adm-timer-toggle");
    if (tBtn) {
      tBtn.textContent = state.timerRunning ? "⏸ Pause" : "▶ Start";
      tBtn.className = `btn-ui ${state.timerRunning ? "btn-gold" : "btn-emerald"}`;
      tBtn.style.padding = "4px 9px";
      tBtn.style.fontSize = "11px";
    }
  }

  const PACING_META = {
    "1-1": "ACT I · PHASE 1 OF 4 • EST. 7 MINS (TOPICS 1 & 2)",
    "1-2": "ACT I · PHASE 2 OF 4 • EST. 7 MINS (TOPIC 4)",
    "1-3": "ACT I · PHASE 3 OF 4 • EST. 8 MINS (TOPICS 3 & 5)",
    "1-4": "ACT I · PHASE 4 OF 4 • EST. 8 MINS (TOPIC 6)",
    "2-1": "ACT II · PHASE 1 OF 4 • EST. 7 MINS (TOPICS 7, 8 & 11)",
    "2-2": "ACT II · PHASE 2 OF 4 • EST. 8 MINS (TOPICS 9 & 10)",
    "2-3": "ACT II · PHASE 3 OF 4 • EST. 7 MINS (TOPICS 12 & 13)",
    "2-4": "ACT II · PHASE 4 OF 4 • EST. 8 MINS (4-QTR CEO SIM)",
    "3-1": "AI CONSULTANT CAUSAL REPLAY & FINAL PROFIT SCORE"
  };

  function renderAdminLoginGate() {
    return `
      <div class="join-card" style="max-width:460px; border-color:var(--crimson);">
        <div class="phase-kicker" style="color:#ff6b6b;">🔒 CYBERSECURITY PROTECTED ADMIN VAULT</div>
        <h2 class="phase-title" style="margin:6px 0 10px;">Admin Passcode Required</h2>
        <p style="font-size:13px; color:var(--muted); margin-bottom:18px;">Enter the Professor Admin Passcode to unlock the Live Top 60 Classroom Dashboard, Timer Controls, and Security Monitor.</p>
        <div style="display:flex; flex-direction:column; gap:12px;">
          <input id="inp-admin-pass" class="text-input" type="password" inputmode="numeric" style="width:100%; text-align:center; font-size:22px; letter-spacing:0.25em;" placeholder="•••••••" maxlength="12" autofocus />
          <button class="btn-ui btn-gold" style="width:100%; padding:13px; font-size:14.5px;" data-admin-login="1">🔓 UNLOCK ADMIN DASHBOARD</button>
        </div>
      </div>`;
  }

  function renderSecurityBlockedScreen() {
    return `
      <div class="join-card" style="max-width:540px; border-color:var(--crimson);">
        <div class="phase-kicker" style="color:#ff6b6b;">🚨 CYBERSECURITY LOCK TRIGGERED</div>
        <h2 class="phase-title" style="margin:8px 0 12px;">Unauthorized Device Detected</h2>
        <p style="font-size:14px; color:#fecaca; line-height:1.55; margin-bottom:16px;">${esc(state.securityBlocked)}</p>
        <div class="mono" style="font-size:11.5px; color:var(--muted);">Device Fingerprint: ${esc(MY_DEVICE_ID)} · Logged on Admin Console</div>
      </div>`;
  }

  function renderHUD() {
    const hud = document.getElementById("hud-strip");
    const hideHud = (IS_ADMIN && (!adminAuthenticated || state.adminView === "dashboard")) || (!IS_ADMIN && (!state.signedIn || state.securityBlocked));
    if (hud) hud.style.display = hideHud ? "none" : "flex";

    if (!IS_ADMIN) {
      const disp = document.getElementById("student-name-display");
      if (disp) disp.textContent = state.signedIn ? `${state.studentName} (${state.rollNo})` : "Not Signed In";
      const rLbl = document.getElementById("student-room-label");
      if (rLbl) rLbl.textContent = state.roomCode || "ENTER CODE";
    } else if (adminAuthenticated) {
      const td = document.getElementById("adm-tab-dash"); if (td) td.classList.toggle("active", state.adminView === "dashboard");
      const ts = document.getElementById("adm-tab-sim"); if (ts) ts.classList.toggle("active", state.adminView === "demo");
      const showDemoNav = state.adminView === "demo";
      ["btn-adm-act1", "btn-adm-act2", "btn-adm-replay"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.hidden = !showDemoNav;
      });
      const uBtn = document.getElementById("btn-host-unlock");
      if (uBtn) {
        uBtn.classList.toggle("active", state.hostUnlock);
        uBtn.textContent = state.hostUnlock ? "🔓 Unlock: ON" : "🔓 Unlock: OFF";
      }
      const codeEl = document.getElementById("admin-room-code");
      if (codeEl) codeEl.textContent = adminRoomCode;
    }

    updateTimerUI();
    if (hideHud) return;

    const pb = document.getElementById("pacing-badge");
    if (pb) pb.textContent = PACING_META[`${state.act}-${state.act === 3 ? 1 : state.phase}`] || "";
    const kc = document.getElementById("kpi-cash"); if (kc) kc.textContent = `₹${state.kpi.cash.toFixed(1)} Cr`;
    const profEl = document.getElementById("kpi-profit");
    if (profEl) {
      profEl.textContent = `${state.kpi.profit >= 0 ? "+" : ""}₹${state.kpi.profit.toFixed(1)} Cr`;
      profEl.className = `kpi-val ${state.kpi.profit >= 0 ? "text-emerald" : "text-crimson"}`;
    }
    const ucEl = document.getElementById("kpi-unitcost");
    if (ucEl) {
      ucEl.textContent = `₹${Math.round(state.kpi.unitCost)}`;
      ucEl.className = `kpi-val ${state.kpi.unitCost <= 18 ? "text-emerald" : state.kpi.unitCost <= 24 ? "text-gold" : "text-crimson"}`;
    }
    const kt = document.getElementById("kpi-trust"); if (kt) kt.textContent = `${Math.round(state.kpi.trust)}%`;
    const kcc = document.getElementById("kpi-coldchain"); if (kcc) kcc.textContent = `${Math.round(state.kpi.coldChain)}%`;
    const ks = document.getElementById("kpi-share"); if (ks) ks.textContent = `${Math.round(state.kpi.share)}%`;

    const stepper = document.getElementById("phase-stepper");
    if (stepper) {
      if (state.act === 3) {
        stepper.innerHTML = `<span class="step-chip active">ALL 8 PHASES DONE</span>`;
      } else {
        const doneArr = state.act === 1 ? state.act1.completedPhases : state.act2.completedPhases;
        stepper.innerHTML = [1, 2, 3, 4]
          .map((p) => `<button class="step-chip ${p === state.phase ? "active" : doneArr.includes(p) ? "done" : ""}" data-jump-phase="${p}">Phase ${p}</button>`)
          .join("");
      }
    }
  }

  function renderStudentSignIn() {
    return `
      <div class="join-card">
        <div class="phase-kicker">STUDENT ARENA · DEVICE-LOCKED AUTO-SYNC</div>
        <h2 class="phase-title" style="margin:6px 0 10px;">Join Operation McAloo</h2>
        <p style="font-size:13.5px; color:var(--muted); margin-bottom:20px;">Enter your Full Name, Roll Number, and the <strong>Classroom Room Code</strong> shown on the Projector.</p>
        <div style="display:flex; flex-direction:column; gap:12px; text-align:left;">
          <div>
            <label class="kpi-lbl" style="margin-bottom:4px;">YOUR FULL NAME</label>
            <input id="inp-student-name" class="text-input" style="width:100%;" placeholder="e.g., Rahul Sharma" value="${esc(state.studentName)}" maxlength="28" />
          </div>
          <div class="grid-2">
            <div>
              <label class="kpi-lbl" style="margin-bottom:4px;">ROLL NUMBER</label>
              <input id="inp-student-roll" class="text-input" style="width:100%;" placeholder="e.g., MBA-042" value="${esc(state.rollNo)}" maxlength="16" />
            </div>
            <div>
              <label class="kpi-lbl" style="margin-bottom:4px;">CLASSROOM ROOM CODE</label>
              <input id="inp-room-code" class="text-input" style="width:100%; text-transform:uppercase; border-color:var(--gold);" placeholder="e.g., MC42AB" value="${esc(state.roomCode)}" maxlength="10" />
            </div>
          </div>
          <button class="btn-ui btn-gold" style="width:100%; padding:14px; font-size:15px; margin-top:6px;" data-student-join="1">
            ▶ CONNECT &amp; START ACT I →
          </button>
        </div>
      </div>`;
  }

  function buildAdminTableContent() {
    const rows = getSortedTop60();
    const top3 = rows.slice(0, 3);
    const podiumHtml = top3.length
      ? `<div class="grid-3" style="margin-bottom:16px;">
           ${top3.map((r, i) => `
             <div class="glass-panel" style="border:2px solid ${i === 0 ? "var(--gold)" : i === 1 ? "#cbd5e1" : "#f59e0b"};">
               <div class="panel-tag">${i === 0 ? "🥇 RANK #1 · CEO CHAMPION" : i === 1 ? "🥈 RANK #2 · RUNNER-UP" : "🥉 RANK #3 · PODIUM"}</div>
               <h3 class="panel-title" style="margin:4px 0;">${esc(r.team)}</h3>
               <div class="mono ${r.profit >= 0 ? "text-emerald" : "text-crimson"}" style="font-size:28px; font-weight:800;">${r.profit >= 0 ? "+" : ""}₹${Number(r.profit).toFixed(1)} Cr</div>
               <div class="mono" style="font-size:11.5px; color:var(--muted); margin-top:4px;">Tasks ${r.tasksDone || 0}/8 · Share ${r.share}% · Trust ${r.trust}%</div>
               <div style="font-size:12px; color:var(--gold); margin-top:4px;">${esc(r.endingTitle)}</div>
             </div>`).join("")}
         </div>`
      : "";

    const alertsHtml = securityAlerts.length
      ? `<div style="margin-bottom:12px; padding:10px 14px; border-radius:10px; background:rgba(229,57,53,0.16); border:1px solid var(--crimson);">
           <div class="panel-tag" style="color:#ff6b6b; margin-bottom:4px;">🛡 LIVE CYBERSECURITY ALERTS (${securityAlerts.length})</div>
           ${securityAlerts.slice(0, 4).map((a) => `<div style="font-size:12px; color:#fecaca; margin-top:2px;">${esc(a)}</div>`).join("")}
         </div>`
      : "";

    const tbodyHtml = rows.length
      ? rows.map((r, i) => `
          <tr>
            <td class="mono text-gold"><strong>#${i + 1}</strong></td>
            <td><strong>${esc(r.team)}</strong></td>
            <td class="mono" style="font-size:11.5px; color:#7dd3fc;"><strong>${r.tasksDone || 0} / 8</strong> · ${esc(r.status)}</td>
            <td class="mono ${r.profit >= 0 ? "text-emerald" : "text-crimson"}" style="font-weight:800;">${r.profit >= 0 ? "+" : ""}₹${Number(r.profit).toFixed(1)} Cr</td>
            <td class="mono">${r.share}%</td>
            <td class="mono">${r.trust}%</td>
            <td class="mono">${r.ife} / ${r.efe} / ${r.cpm}</td>
            <td class="mono" style="font-size:10.5px; color:#34d399;">🔒 ${esc(r.deviceId || "LOCKED")}</td>
            <td style="font-size:11.5px;">${esc(r.endingTitle)}</td>
          </tr>`).join("")
      : `<tr><td colspan="9" style="text-align:center; padding:30px; color:var(--muted);">Waiting for students to join Room <strong class="text-gold">${esc(adminRoomCode)}</strong>. Click <strong>🧪 Test Live Sync</strong> above to verify!</td></tr>`;

    return { count: rows.length, podiumHtml, alertsHtml, tbodyHtml };
  }

  function updateAdminTableOnly() {
    const wrap = document.getElementById("admin-live-table-wrap");
    const cnt = document.getElementById("admin-student-count");
    if (!wrap) return;
    const d = buildAdminTableContent();
    if (cnt) cnt.innerHTML = `${d.count} <span style="font-size:16px; color:var(--muted);">/ 60</span>`;
    wrap.innerHTML = `
      ${d.podiumHtml}
      <div class="glass-panel">
        <div class="panel-head">
          <h3 class="panel-title">Live Ranked Top 60 Students (Updates Live After Every Task!)</h3>
          <span class="pill-tag">🔒 DEVICE-BOUND ANTI-CHEAT ACTIVE</span>
        </div>
        ${d.alertsHtml}
        <table class="matrix-tbl">
          <thead>
            <tr><th>Rank</th><th>Student (Roll No)</th><th>Tasks Done</th><th>Net Profit (₹ Cr)</th><th>Share</th><th>Trust</th><th>IFE / EFE / CPM</th><th>Device Security</th><th>Ending</th></tr>
          </thead>
          <tbody>${d.tbodyHtml}</tbody>
        </table>
      </div>`;
  }

  function renderAdminDashboard() {
    const joinUrl = getStudentJoinUrl();
    const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(joinUrl)}`;
    const d = buildAdminTableContent();

    return `
      <div class="ending-banner" style="grid-template-columns:1.25fr 0.75fr;">
        <div>
          <div class="phase-kicker">ADMIN COMMAND CENTER · LIVE HTTPS AUTO-SYNC · ROOM CODE: ${esc(adminRoomCode)}</div>
          <h2 class="phase-title" style="margin-bottom:8px;">🏆 Live Top 60 Classroom Dashboard</h2>
          <p style="font-size:13.5px; color:#cbd5e1; margin-bottom:10px;">Students scan the QR code or enter Room Code <strong class="mono text-gold">${esc(adminRoomCode)}</strong>. Every completed task updates their score here live!</p>
          <div class="code-box">${esc(joinUrl)}</div>
          <div style="display:flex; gap:9px; margin-top:12px; flex-wrap:wrap;">
            <button class="btn-ui btn-gold" data-dash-action="copy">📋 Copy Student Link</button>
            <button class="btn-ui btn-emerald" data-dash-action="csv">⬇ Export Top 60 CSV</button>
            <button class="btn-ui" data-dash-action="test-sync">🧪 Test Live Sync</button>
            <button class="btn-ui" data-dash-action="new-room">🔄 New Room Code</button>
            <button class="btn-ui btn-danger" data-dash-action="clear">🗑 Clear Class</button>
          </div>
        </div>
        <div class="ending-profit-hero" style="text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <img src="${qrImgUrl}" alt="Scan to join classroom game" style="width:140px; height:140px; border-radius:10px; background:#fff; padding:6px;" />
          <div>
            <div class="kpi-lbl">STUDENTS LIVE IN ROOM ${esc(adminRoomCode)}</div>
            <div id="admin-student-count" class="profit-big text-gold" style="font-size:32px;">${d.count} <span style="font-size:16px; color:var(--muted);">/ 60</span></div>
          </div>
        </div>
      </div>

      <div id="admin-live-table-wrap">
        ${d.podiumHtml}
        <div class="glass-panel">
          <div class="panel-head">
            <h3 class="panel-title">Live Ranked Top 60 Students (Updates Live After Every Task!)</h3>
            <span class="pill-tag">🔒 DEVICE-BOUND ANTI-CHEAT ACTIVE</span>
          </div>
          ${d.alertsHtml}
          <table class="matrix-tbl">
            <thead>
              <tr><th>Rank</th><th>Student (Roll No)</th><th>Tasks Done</th><th>Net Profit (₹ Cr)</th><th>Share</th><th>Trust</th><th>IFE / EFE / CPM</th><th>Device Security</th><th>Ending</th></tr>
            </thead>
            <tbody>${d.tbodyHtml}</tbody>
          </table>
        </div>
      </div>`;
  }

  /* ========================================================================
     3. SIMULATION PHASES
     ======================================================================== */
  function renderRationaleBlock(phaseKey, validationText, isReady, btnLabel, actionName) {
    const saved = (state.act === 1 ? state.act1.rationales[phaseKey] : state.act2.rationales[phaseKey]) || { p: "", s: "" };
    const rationalesOk = (IS_ADMIN && state.hostUnlock) || (saved.p && saved.s && saved.p !== saved.s);
    const canLock = (IS_ADMIN && state.hostUnlock) || (isReady && rationalesOk);
    const msg = !isReady
      ? validationText
      : !rationalesOk
      ? "SELECT 2 DIFFERENT REASONS (Primary + Secondary) below to unlock the button."
      : "ALL CHECKS PASSED! Click the gold button to lock & continue.";

    return `
      <div class="rationale-guard">
        <div class="panel-tag">BOARDROOM RATIONALE GUARD (REQUIRED BEFORE LOCKING)</div>
        <div class="rationale-grid">
          <div>
            <label class="kpi-lbl" style="margin-bottom:5px;">1. PRIMARY STRATEGIC RATIONALE</label>
            <select class="rationale-select" data-rationale-key="${phaseKey}" data-rationale-slot="p">
              <option value="">▼ Tap to choose Primary Rationale...</option>
              ${DATA.rationales.map((r) => `<option value="${esc(r)}" ${saved.p === r ? "selected" : ""}>${esc(r)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="kpi-lbl" style="margin-bottom:5px;">2. SECONDARY STRATEGIC RATIONALE</label>
            <select class="rationale-select" data-rationale-key="${phaseKey}" data-rationale-slot="s">
              <option value="">▼ Tap to choose Secondary Rationale...</option>
              ${DATA.rationales.map((r) => `<option value="${esc(r)}" ${saved.s === r ? "selected" : ""}>${esc(r)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="lock-bar">
          <span class="validation-msg ${canLock ? "ok" : ""}">${canLock ? "✅ " : "⚠ "}${esc(msg)}</span>
          <button class="btn-ui btn-gold" style="padding:12px 22px; font-size:14px;" ${canLock ? "" : "disabled"} data-lock-action="${actionName}">▶ ${esc(btnLabel)}</button>
        </div>
      </div>`;
  }

  function renderAct1Phase1() {
    const activeD = DATA.dossiers.find((d) => d.id === state.act1.activeDossier) || DATA.dossiers[0];
    let totalFlagged = 0;
    const dossierDone = {};
    const dossierCounts = {};
    DATA.dossiers.forEach((d) => {
      const sCount = d.items.filter((it) => state.act1.flags[it.id] === "S").length;
      const wCount = d.items.filter((it) => state.act1.flags[it.id] === "W").length;
      dossierCounts[d.id] = { s: sCount, w: wCount };
      dossierDone[d.id] = sCount === 2 && wCount === 2;
      totalFlagged += sCount + wCount;
    });
    const all4Done = Object.values(dossierDone).every(Boolean);
    const curC = dossierCounts[activeD.id];

    return `
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">ACT I · PHASE 1 OF 4 · TOPICS 1 &amp; 2: INTERNAL ASSESSMENT &amp; INTERNAL AUDIT</div>
          <h2 class="phase-title">1998 Functional Department Audit</h2>
          <p class="phase-desc">Tap each of the 4 department buttons below. Inside EACH department, pick exactly <strong>2 Strengths</strong> and <strong>2 Weaknesses</strong>.</p>
        </div>
        <div class="kpi-cell"><span class="kpi-lbl">FLAGGED</span><span class="kpi-val text-gold">${totalFlagged} / 16</span></div>
      </div>
      <div class="glass-panel">
        <div class="dossier-tabs">
          ${DATA.dossiers.map((d) => `<button class="dossier-tab ${d.id === activeD.id ? "active" : ""} ${dossierDone[d.id] ? "complete" : ""}" data-select-dossier="${d.id}">${dossierDone[d.id] ? "✅" : "📂"} ${esc(d.name)} (${dossierCounts[d.id].s}S/${dossierCounts[d.id].w}W)</button>`).join("")}
        </div>
        <div class="panel-head">
          <div><div class="panel-tag">${esc(activeD.code)}</div><h3 class="panel-title">${esc(activeD.name)}</h3></div>
          <span class="pill-tag" style="color:${curC.s===2 && curC.w===2 ? "#34d399" : "#ffc72c"};">THIS TAB: ${curC.s}/2 STRENGTHS · ${curC.w}/2 WEAKNESSES</span>
        </div>
        <p style="font-size:13px; color:var(--muted); margin-bottom:14px;">${esc(activeD.summary)}</p>
        ${activeD.items.map((it) => {
          const cur = state.act1.flags[it.id];
          return `<div class="audit-row"><div class="audit-text">${esc(it.text)}</div><div class="audit-actions"><button class="flag-btn ${cur === "S" ? "sel-S" : ""}" data-flag-item="${it.id}" data-flag-val="S">＋ STRENGTH</button><button class="flag-btn ${cur === "W" ? "sel-W" : ""}" data-flag-item="${it.id}" data-flag-val="W">✕ WEAKNESS</button></div></div>`;
        }).join("")}
      </div>
      ${renderRationaleBlock("a1p1", "Complete all 4 department tabs with EXACTLY 2 Strengths & 2 Weaknesses in each.", all4Done, "Lock Task 1 & Score Live →", "lock-a1p1")}`;
  }

  function renderAct1Phase2() {
    let spent = 0, allPicked = true;
    DATA.cultureDecisions.forEach((dec) => {
      const pick = state.act1.culture[dec.id];
      if (!pick) allPicked = false;
      else { const o = dec.options.find((x) => x.id === pick); if (o) spent += o.cost; }
    });
    const overBudget = spent > 25;
    return `
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">ACT I · PHASE 2 OF 4 · TOPIC 4: INTEGRATING STRATEGY AND CULTURE</div>
          <h2 class="phase-title">Culture &amp; Kitchen Architecture Simulator</h2>
          <p class="phase-desc">Tap one decision card in each of the 4 sections below. Stay within your <strong>₹25 Crore CapEx budget</strong>.</p>
        </div>
        <div class="kpi-cell"><span class="kpi-lbl">CAPEX SPENT</span><span class="kpi-val ${overBudget ? "text-crimson" : "text-gold"}">₹${spent} / ₹25 Cr</span></div>
      </div>
      ${DATA.cultureDecisions.map((dec) => `
        <div class="glass-panel">
          <div class="panel-head"><div><h3 class="panel-title">${esc(dec.title)}</h3><p style="font-size:12.5px; color:var(--muted);">${esc(dec.desc)}</p></div></div>
          <div class="grid-${dec.options.length}">
            ${dec.options.map((opt) => {
              const sel = state.act1.culture[dec.id] === opt.id;
              return `<button class="opt-card ${sel ? "selected" : ""}" data-culture-dec="${dec.id}" data-culture-opt="${opt.id}"><div class="opt-card-head"><span class="opt-title">${esc(opt.label)}</span><span class="opt-cost">₹${opt.cost} Cr</span></div><span class="pill-tag">${esc(opt.tag)}</span><p class="opt-desc">${esc(opt.detail)}</p><span class="opt-cta-pill">${sel ? "✓ SELECTED" : "▶ TAP TO SELECT"}</span></button>`;
            }).join("")}
          </div>
        </div>`).join("")}
      ${renderRationaleBlock("a1p2", overBudget ? "CapEx exceeds ₹25 Cr! Pick cheaper options." : "Tap one option in all 4 sections above.", allPicked && !overBudget, "Lock Task 2 & Score Live →", "lock-a1p2")}`;
  }

  function renderAct1Phase3() {
    const vca = state.act1.vca;
    const totalPct = vca.inbound + vca.ops + vca.outbound + vca.marketing;
    const estCold = Math.min(95, Math.round(15 + vca.inbound * 1.55 + vca.outbound * 0.4));
    const estUnit = Math.max(12, Math.round(38 - vca.inbound * 0.46 - vca.ops * 0.14));
    return `
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">ACT I · PHASE 3 OF 4 · TOPICS 3 &amp; 5: VALUE CHAIN &amp; RBV (VRIO)</div>
          <h2 class="phase-title">Value Chain Re-Engineering &amp; VRIO Stress-Test</h2>
          <p class="phase-desc">Drag sliders to total <strong>exactly 100%</strong>, then tap the <strong>V, R, I, O</strong> buttons.</p>
        </div>
        <div class="kpi-cell"><span class="kpi-lbl">VCA TOTAL</span><span id="vca-total-badge" class="kpi-val ${totalPct === 100 ? "text-emerald" : "text-crimson"}">${totalPct}% / 100%</span></div>
      </div>
      <div class="grid-2">
        <div class="glass-panel">
          <div class="panel-head"><h3 class="panel-title">1. Value Chain Sliders</h3><span id="vca-est-label" class="mono ${totalPct === 100 ? "text-emerald" : "text-crimson"}">Est. Cost: ₹${estUnit} · Cold: ${estCold}%</span></div>
          ${DATA.vcaBuckets.map((b) => `<div class="slider-row"><div class="slider-top"><span>${esc(b.name)}</span><span id="vca-val-${b.id}" class="mono text-gold">${vca[b.id]}%</span></div><input type="range" min="${b.min}" max="${b.max}" step="5" value="${vca[b.id]}" data-vca-slider="${b.id}" /><div style="font-size:11.5px; color:var(--muted); margin-top:4px;">${esc(b.desc)}</div></div>`).join("")}
        </div>
        <div class="glass-panel">
          <div class="panel-head"><h3 class="panel-title">2. VRIO Toggle Buttons</h3><span class="pill-tag">TAP YES / NO</span></div>
          ${DATA.vrioAssets.map((a) => {
            const cur = state.act1.vrio[a.id];
            const isMoat = cur.v && cur.r && cur.i && cur.o;
            return `<div class="vrio-grid-row"><div><div style="font-size:13px; font-weight:800;">${esc(a.name)}</div><div style="font-size:11px; color:var(--muted);">${esc(a.desc)}</div></div>${["v","r","i","o"].map((k) => `<button class="vrio-toggle ${cur[k] ? "on" : ""}" data-vrio-asset="${a.id}" data-vrio-key="${k}">${k.toUpperCase()}: ${cur[k] ? "YES" : "NO"}</button>`).join("")}<div class="mono" style="font-size:10.5px; font-weight:800; color:${isMoat ? "#34d399" : "var(--muted)"};">${isMoat ? "★ MOAT" : cur.v && cur.r ? "TEMP" : "PARITY"}</div></div>`;
          }).join("")}
        </div>
      </div>
      ${renderRationaleBlock("a1p3", `Sliders must equal 100% (currently ${totalPct}%).`, totalPct === 100, "Lock Task 3 & Score Live →", "lock-a1p3")}`;
  }

  function renderAct1Phase4() {
    let sumW = 0, totalScore = 0;
    DATA.ifeFactors.forEach((f) => { const w = Number(state.act1.ifeWeights[f.id] || 0); sumW += w; totalScore += w * Number(state.act1.ifeRatings[f.id] || 1); });
    const wOk = Math.abs(sumW - 1.0) < 0.005;
    return `
      <div class="phase-hero">
        <div>
          <div class="phase-kicker">ACT I · PHASE 4 OF 4 · TOPIC 6: IFE MATRIX</div>
          <h2 class="phase-title">10-Factor IFE Matrix &amp; Day 1 Strategy Code</h2>
          <p class="phase-desc">Edit Weights (press Enter or tap outside after typing) so they sum to <strong>exact 1.00</strong>, and pick Ratings (1–4).</p>
        </div>
        <div class="kpi-cell"><span class="kpi-lbl">IFE SCORE</span><span class="kpi-val ${totalScore >= 2.5 ? "text-emerald" : "text-crimson"}">${totalScore.toFixed(2)} / 4.00</span></div>
      </div>
      <div class="glass-panel">
        <table class="matrix-tbl">
          <thead><tr><th>Key Internal Factor</th><th>Weight (= 1.00)</th><th>Rating (1–4)</th><th>Score</th></tr></thead>
          <tbody>${DATA.ifeFactors.map((f) => { const w = Number(state.act1.ifeWeights[f.id] || 0); const r = Number(state.act1.ifeRatings[f.id] || 1); return `<tr><td><span class="badge-type badge-${f.type}">${f.type}</span>${esc(f.label)}</td><td><input class="num-input" type="number" step="0.01" min="0.01" max="0.50" value="${w.toFixed(2)}" data-ife-w="${f.id}" /></td><td><select class="sel-input" data-ife-r="${f.id}">${[1,2,3,4].map((n)=>`<option value="${n}" ${r===n?"selected":""}>${n} (${n===1?"Major W":n===2?"Minor W":n===3?"Minor S":"Major S"})</option>`).join("")}</select></td><td class="mono text-gold">${(w*r).toFixed(2)}</td></tr>`; }).join("")}</tbody>
          <tfoot><tr><td>TOTAL (Avg 2.50)</td><td class="mono ${wOk?"text-emerald":"text-crimson"}">${sumW.toFixed(2)} ${wOk?"✅":"(MUST BE 1.00)"}</td><td>—</td><td class="mono text-gold">${totalScore.toFixed(2)}</td></tr></tfoot>
        </table>
      </div>
      ${state.act1.strategyCode
        ? `<div class="glass-panel" style="border:2px solid var(--gold);"><div class="panel-tag">✅ ACT I COMPLETE · DAY 1 STRATEGY CODE GENERATED &amp; SYNCED</div><div class="code-box" style="margin:12px 0;">${esc(state.act1.strategyCode)}</div><div style="display:flex; justify-content:flex-end;"><button class="btn-ui btn-gold" style="padding:13px 22px; font-size:14.5px;" data-enter-act2="1">▶ START ACT II (DAY 2 EXTERNAL BATTLEFIELD) →</button></div></div>`
        : renderRationaleBlock("a1p4", `IFE Weights must sum to 1.00 (currently ${sumW.toFixed(2)}).`, wOk, "Lock Task 4 & Generate Day 1 Code →", "lock-a1p4")}`;
  }

  function renderAct2Gate() {
    const prefill = state.act2.codeInput || state.act1.strategyCode || "";
    return `
      <div class="join-card" style="max-width:660px;">
        <div class="phase-kicker">ACT II · DAY 2 · EXTERNAL MARKET BATTLEFIELD</div>
        <h2 class="phase-title" style="margin:6px 0 10px;">Unlock Act II With Your Day 1 Code</h2>
        <p style="font-size:13.5px; color:var(--muted); margin-bottom:16px;">Your Day 1 Cash, Unit Cost, Brand Trust &amp; Cold Chain carry directly into Day 2.</p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-bottom:14px;">
          <input id="day1-code-input" class="text-input" style="width:310px; text-align:center;" value="${esc(prefill)}" placeholder="MC-D1-..." />
          <button class="btn-ui btn-gold" data-unlock-act2="1">▶ Unlock Act II →</button>
        </div>
        ${IS_ADMIN ? `<div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;"><button class="btn-ui btn-emerald" data-demo-code="MC-D1-GOLD-312">Admin Demo: Strong Code</button><button class="btn-ui btn-danger" data-demo-code="MC-D1-WEAK-215">Admin Demo: Weak Code</button></div>` : ""}
      </div>`;
  }

  function renderAct2Phase1() {
    const spent = state.act2.intelBought.reduce((a, id) => a + ((DATA.intelReports.find((x) => x.id === id) || {}).cost || 0), 0);
    const hasP = state.act2.intelBought.some((id) => id.startsWith("p"));
    const hasS = state.act2.intelBought.some((id) => id.startsWith("s"));
    const ready = state.act2.intelBought.length >= 4 && hasP && hasS && Boolean(state.act2.arena);
    return `
      <div class="phase-hero">
        <div><div class="phase-kicker">ACT II · PHASE 1 OF 4 · TOPICS 7, 8 &amp; 11</div><h2 class="phase-title">Intelligence Gathering &amp; Industry Redefinition</h2><p class="phase-desc">Buy at least <strong>4 reports</strong> (Primary + Secondary) within ₹100L, then select your Competitive Arena.</p></div>
        <div class="kpi-cell"><span class="kpi-lbl">BUDGET LEFT</span><span class="kpi-val text-gold">₹${100 - spent}L</span></div>
      </div>
      <div class="grid-3">${DATA.intelReports.map((r) => { const bought = state.act2.intelBought.includes(r.id); const canBuy = !bought && spent + r.cost <= 100; return `<div class="glass-panel" style="border:2px solid ${bought?"var(--emerald)":"var(--border-hi)"}; display:flex; flex-direction:column; justify-content:space-between; gap:10px;"><div><div class="panel-tag">${esc(r.kind)}</div><h3 style="font-size:14.5px; font-weight:800; margin:5px 0 8px;">${esc(r.name)}</h3>${bought?`<div style="font-size:12.2px; color:#a7f3d0; background:rgba(16,185,129,0.16); padding:9px 11px; border-radius:8px; border:1px solid var(--emerald);">${esc(r.clue)}</div>`:`<div style="font-size:12px; color:var(--dim);">🔒 Locked Report</div>`}</div><button class="btn-ui ${bought?"btn-emerald":"btn-gold"}" ${bought||!canBuy?"disabled":""} data-buy-intel="${r.id}">${bought?"✓ UNLOCKED":`🔓 BUY REPORT — ₹${r.cost}L`}</button></div>`; }).join("")}</div>
      <div class="glass-panel"><div class="panel-tag" style="margin-bottom:10px;">TAP TO REDEFINE YOUR COMPETITIVE ARENA</div><div class="grid-3">${DATA.arenaOptions.map((a) => { const sel = state.act2.arena === a.id; return `<button class="opt-card ${sel?"selected":""}" data-select-arena="${a.id}"><span class="opt-title">${esc(a.label)}</span><span class="opt-cta-pill">${sel?"✓ SELECTED":"▶ TAP TO SELECT"}</span></button>`; }).join("")}</div></div>
      ${renderRationaleBlock("a2p1", "Unlock 4+ reports (Primary + Secondary) and select a Competitive Arena.", ready, "Lock Task 5 & Score Live →", "lock-a2p1")}`;
  }

  function renderAct2Phase2() {
    const pestelDone = DATA.pestelEvents.every((e) => state.act2.pestel[e.id] && state.act2.pestel[e.id].cat && state.act2.pestel[e.id].resp);
    const forcesDone = DATA.fiveForcesConfig.every((f) => Boolean(state.act2.forces[f.id]));
    return `
      <div class="phase-hero"><div><div class="phase-kicker">ACT II · PHASE 2 OF 4 · TOPICS 9 &amp; 10: PESTEL &amp; 5 FORCES</div><h2 class="phase-title">PESTEL Radar &amp; Porter’s Five Forces Analyzer</h2><p class="phase-desc">Map all 6 Indian macro events and rate all 5 forces.</p></div></div>
      <div class="glass-panel"><div class="panel-head"><h3 class="panel-title">1. PESTEL Response Console</h3></div>${DATA.pestelEvents.map((ev) => { const cur = state.act2.pestel[ev.id] || {}; return `<div class="audit-row"><div class="audit-text">${esc(ev.event)}</div><select class="sel-input" data-pestel-cat="${ev.id}"><option value="">▼ PESTEL Letter...</option><option value="P" ${cur.cat==="P"?"selected":""}>P — Political</option><option value="E" ${cur.cat==="E"?"selected":""}>E — Economic</option><option value="S" ${cur.cat==="S"?"selected":""}>S — Social</option><option value="T" ${cur.cat==="T"?"selected":""}>T — Technological</option><option value="En" ${cur.cat==="En"?"selected":""}>E — Environmental</option><option value="L" ${cur.cat==="L"?"selected":""}>L — Legal</option></select><select class="sel-input" style="max-width:310px;" data-pestel-resp="${ev.id}"><option value="">▼ Strategic Response...</option>${ev.responses.map((r)=>`<option value="${r.id}" ${cur.resp===r.id?"selected":""}>${esc(r.text)}</option>`).join("")}</select></div>`; }).join("")}</div>
      <div class="glass-panel"><div class="panel-head"><h3 class="panel-title">2. Porter’s Five Forces</h3><span class="mono text-gold">Day 1 Cold Chain: ${Math.round(state.kpi.coldChain)}% → Supplier Power: ${state.kpi.coldChain>=60?"LOW":"HIGH"}</span></div>${DATA.fiveForcesConfig.map((f) => { const cur = state.act2.forces[f.id] || ""; return `<div class="audit-row"><div class="audit-text"><strong>${esc(f.name)}</strong></div><div class="audit-actions">${["Low","Moderate","High","Extreme"].map((lvl)=>`<button class="flag-btn ${cur===lvl?"sel-S":""}" data-force-id="${f.id}" data-force-val="${lvl}">${lvl}</button>`).join("")}</div></div>`; }).join("")}</div>
      ${renderRationaleBlock("a2p2", "Map all 6 PESTEL events and rate all 5 Forces.", pestelDone && forcesDone, "Lock Task 6 & Score Live →", "lock-a2p2")}`;
  }

  function renderAct2Phase3() {
    let efeW = 0, efeS = 0, cpmW = 0, mcdT = 0, domT = 0, kfcT = 0;
    DATA.efeFactors.forEach((f) => { const w = Number(state.act2.efeWeights[f.id] || 0); efeW += w; efeS += w * Number(state.act2.efeRatings[f.id] || 1); });
    DATA.cpmCSFs.forEach((c) => { const w = Number(state.act2.cpmWeights[c.id] || 0); const sc = state.act2.cpmScores[c.id]; cpmW += w; mcdT += w * sc.mcd; domT += w * sc.dom; kfcT += w * sc.kfc; });
    const ok = Math.abs(efeW - 1.0) < 0.005 && Math.abs(cpmW - 1.0) < 0.005;
    return `
      <div class="phase-hero"><div><div class="phase-kicker">ACT II · PHASE 3 OF 4 · TOPICS 12 &amp; 13: EFE &amp; CPM</div><h2 class="phase-title">EFE Matrix &amp; CPM Showdown</h2><p class="phase-desc">Balance both Weight columns to sum to <strong>exact 1.00</strong>.</p></div></div>
      <div class="grid-2">
        <div class="glass-panel"><div class="panel-head"><h3 class="panel-title">8-Factor EFE Matrix</h3><span class="mono text-gold">Score: ${efeS.toFixed(2)}</span></div><table class="matrix-tbl"><thead><tr><th>External Factor</th><th>Wt</th><th>Rtg</th><th>Score</th></tr></thead><tbody>${DATA.efeFactors.map((f)=>{const w=Number(state.act2.efeWeights[f.id]||0);const r=Number(state.act2.efeRatings[f.id]||1);return `<tr><td><span class="badge-type badge-${f.type}">${f.type}</span>${esc(f.label)}</td><td><input class="num-input" style="width:64px;" type="number" step="0.01" value="${w.toFixed(2)}" data-efe-w="${f.id}" /></td><td><select class="sel-input" data-efe-r="${f.id}">${[1,2,3,4].map((n)=>`<option value="${n}" ${r===n?"selected":""}>${n}</option>`).join("")}</select></td><td class="mono text-gold">${(w*r).toFixed(2)}</td></tr>`;}).join("")}</tbody><tfoot><tr><td>TOTAL</td><td class="mono ${Math.abs(efeW-1)<0.005?"text-emerald":"text-crimson"}">${efeW.toFixed(2)}</td><td>—</td><td class="mono text-gold">${efeS.toFixed(2)}</td></tr></tfoot></table></div>
        <div class="glass-panel"><div class="panel-head"><h3 class="panel-title">3-Competitor CPM</h3><span class="mono text-emerald">McD ${mcdT.toFixed(2)} · Dom ${domT.toFixed(2)} · KFC ${kfcT.toFixed(2)}</span></div><table class="matrix-tbl"><thead><tr><th>Critical Success Factor</th><th>Wt</th><th>McD</th><th>Dom</th><th>KFC</th></tr></thead><tbody>${DATA.cpmCSFs.map((c)=>{const w=Number(state.act2.cpmWeights[c.id]||0);const sc=state.act2.cpmScores[c.id];return `<tr><td>${esc(c.name)}</td><td><input class="num-input" style="width:62px;" type="number" step="0.05" value="${w.toFixed(2)}" data-cpm-w="${c.id}" /></td><td><select class="sel-input" data-cpm-s="${c.id}" data-cpm-c="mcd">${[1,2,3,4].map((n)=>`<option value="${n}" ${sc.mcd===n?"selected":""}>${n}</option>`).join("")}</select></td><td><select class="sel-input" data-cpm-s="${c.id}" data-cpm-c="dom">${[1,2,3,4].map((n)=>`<option value="${n}" ${sc.dom===n?"selected":""}>${n}</option>`).join("")}</select></td><td><select class="sel-input" data-cpm-s="${c.id}" data-cpm-c="kfc">${[1,2,3,4].map((n)=>`<option value="${n}" ${sc.kfc===n?"selected":""}>${n}</option>`).join("")}</select></td></tr>`;}).join("")}</tbody><tfoot><tr><td>WEIGHTED</td><td class="mono ${Math.abs(cpmW-1)<0.005?"text-emerald":"text-crimson"}">${cpmW.toFixed(2)}</td><td class="mono text-gold">${mcdT.toFixed(2)}</td><td class="mono">${domT.toFixed(2)}</td><td class="mono">${kfcT.toFixed(2)}</td></tr></tfoot></table></div>
      </div>
      ${renderRationaleBlock("a2p3", `Both EFE (${efeW.toFixed(2)}) and CPM (${cpmW.toFixed(2)}) weights must sum to 1.00.`, ok, "Lock Task 7 & Enter 4-Quarter CEO Sim →", "lock-a2p3")}`;
  }

  function renderAct2Phase4() {
    const qIdx = state.act2.currentQuarterIdx;
    const q = DATA.quarters[qIdx];
    const picked = state.act2.quarters[q.id];
    return `
      <div class="phase-hero"><div><div class="phase-kicker">ACT II · PHASE 4 OF 4 · 4-QUARTER "CEO LIFE SIMULATOR"</div><h2 class="phase-title">${esc(q.code)} — ${esc(q.title)}</h2><p class="phase-desc"><strong>MARKET SHOCK:</strong> ${esc(q.shock)}</p></div><div class="kpi-cell"><span class="kpi-lbl">QUARTER</span><span class="kpi-val text-gold">Q${qIdx + 1} / 4</span></div></div>
      <div class="grid-3">${q.options.map((opt)=>{const sel=picked===opt.id;return `<button class="opt-card ${sel?"selected":""}" data-q-id="${q.id}" data-q-opt="${opt.id}"><div class="opt-card-head"><span class="opt-title">${esc(opt.label)}</span></div><span class="pill-tag">${esc(opt.tag)}</span><p class="opt-desc">${esc(opt.desc)}</p><span class="opt-cta-pill">${sel?"✓ SELECTED":"▶ TAP TO SELECT"}</span></button>`;}).join("")}</div>
      ${state.act2.quarterLogs.length?`<div class="glass-panel"><div class="panel-tag">QUARTER FINANCIAL LEDGER</div>${state.act2.quarterLogs.map((l)=>`<div style="font-size:13px; padding:7px 0; border-bottom:1px solid var(--border);"><strong class="mono text-gold">${esc(l.code)}:</strong> ${esc(l.summary)} <span class="mono ${l.profitDelta>=0?"text-emerald":"text-crimson"}">(${l.profitDelta>=0?"+":""}₹${l.profitDelta.toFixed(1)} Cr)</span></div>`).join("")}</div>`:""}
      ${renderRationaleBlock(`a2q${qIdx + 1}`, `Tap one strategic card for ${q.code}.`, Boolean(picked), qIdx < 3 ? `Execute ${q.code} & Advance to Q${qIdx + 2} →` : "Execute Q4 & Launch AI Causal Replay →", "lock-quarter")}`;
  }

  function renderAIReplay() {
    const ending = AI.determineEnding(state);
    const critiques = AI.generateCausalCritique(state);
    const timeline = [
      { label: "D1·P1 Audit", detail: `Flagged 4 dossiers. Audit Accuracy: ${state.kpi.auditAccuracy}%.` },
      { label: "D1·P2 Culture", detail: `Kitchen: ${state.act1.culture.grill || "N/A"} · Menu: ${state.act1.culture.menu || "N/A"} · SOP: ${state.act1.culture.sop || "N/A"}.` },
      { label: "D1·P3 VCA", detail: `Inbound: ${state.act1.vca.inbound}% · Cold Chain: ${Math.round(state.kpi.coldChain)}% · Unit Cost: ₹${Math.round(state.kpi.unitCost)}.` },
      { label: "D1·P4 IFE", detail: `10-Factor IFE: ${(state.act1.ifeScore || 0).toFixed(2)} · Code: ${state.act1.strategyCode || "Demo"}.` },
      { label: "D2·P1 Intel", detail: `Bought ${state.act2.intelBought.length} intel reports · Arena: ${state.act2.arena || "N/A"}.` },
      { label: "D2·P2 PESTEL", detail: `Mapped 6 PESTEL events & 5 Porter Forces.` },
      { label: "D2·P3 EFE/CPM", detail: `EFE: ${(state.act2.efeScore || 0).toFixed(2)} · CPM: McD ${(state.act2.cpmMcd || 0).toFixed(2)} vs Dom ${(state.act2.cpmDom || 0).toFixed(2)} vs KFC ${(state.act2.cpmKfc || 0).toFixed(2)}.` },
      { label: "D2·P4 4 Qtrs", detail: state.act2.quarterLogs.map((l) => `${l.code} (${l.profitDelta>=0?"+":""}₹${l.profitDelta.toFixed(1)} Cr)`).join(" · ") || "Completed." }
    ];
    const activeScrub = timeline[state.replayScrubIdx] || timeline[0];

    return `
      <div class="ending-banner">
        <div>
          <div class="phase-kicker">${esc(ending.rank)} · ${esc(state.studentName)} (${esc(state.rollNo)})</div>
          <h2 class="phase-title" style="margin-bottom:8px;">${esc(ending.title)}</h2>
          <p style="font-size:14px; color:#e2e8f0; line-height:1.55;">${esc(ending.summary)}</p>
        </div>
        <div class="ending-profit-hero">
          <div class="kpi-lbl">FINAL NET PROFIT SCORE</div>
          <div class="profit-big ${state.kpi.profit >= 0 ? "text-emerald" : "text-crimson"}">${state.kpi.profit >= 0 ? "+" : ""}₹${state.kpi.profit.toFixed(1)} Cr</div>
          <div class="mono" style="font-size:11.5px; color:var(--muted); margin-top:6px;">Rev ₹${state.kpi.revenue.toFixed(0)} Cr · Share ${Math.round(state.kpi.share)}% · Trust ${Math.round(state.kpi.trust)}%</div>
          <div class="mono" style="font-size:11px; color:var(--gold); margin-top:4px;">IFE ${(state.act1.ifeScore || 0).toFixed(2)} · EFE ${(state.act2.efeScore || 0).toFixed(2)} · CPM ${(state.act2.cpmMcd || 0).toFixed(2)}</div>
          <div style="margin-top:8px; font-family:var(--mono); font-size:11px; color:#34d399;">🟢 AUTO-SUBMITTED TO ADMIN TOP 60</div>
        </div>
      </div>
      <div class="dossier-tabs">
        <button class="dossier-tab ${state.replayTab === "critique" ? "active" : ""}" data-replay-tab="critique">🤖 Custom AI Feedback (${critiques.length})</button>
        <button class="dossier-tab ${state.replayTab === "scrubber" ? "active" : ""}" data-replay-tab="scrubber">⏱ 8-Phase Replay Scrubber</button>
        <button class="dossier-tab ${state.replayTab === "correct" ? "active" : ""}" data-replay-tab="correct">✅ The Correct Strategic Path</button>
      </div>
      ${state.replayTab === "critique" ? `<div class="glass-panel"><div class="panel-head"><h3 class="panel-title">Custom AI Consultant Causal Critique</h3></div>${critiques.map((c) => `<div class="critique-card ${c.type}"><div class="panel-tag" style="color:${c.type==="flaw"?"#ff6b6b":"#34d399"};">${esc(c.tag)}</div><div style="font-size:13.5px; margin-top:4px; line-height:1.5;">${esc(c.text)}</div></div>`).join("")}</div>` : ""}
      ${state.replayTab === "scrubber" ? `<div class="glass-panel"><div class="panel-head"><h3 class="panel-title">Interactive 8-Phase Timeline</h3></div><div class="scrubber-bar">${timeline.map((t, i) => `<button class="scrub-btn ${i===state.replayScrubIdx?"active":""}" data-scrub-idx="${i}">${esc(t.label)}</button>`).join("")}</div><div style="padding:16px; border-radius:12px; background:#121725; border:1px solid var(--border-hi);"><div class="panel-tag">${esc(activeScrub.label)}</div><div style="font-size:14.5px; margin-top:6px;">${esc(activeScrub.detail)}</div></div></div>` : ""}
      ${state.replayTab === "correct" ? `<div class="glass-panel"><div class="panel-head"><h3 class="panel-title">The Correct Strategic Path (1996–2010 Benchmark)</h3></div>${DATA.correctPath.map((cp, i) => `<div class="critique-card synergy"><div class="panel-tag" style="color:#34d399;">STEP ${i+1} · ${esc(cp.phase)}</div><div style="font-size:13.5px; margin-top:4px; line-height:1.45;">${esc(cp.best)}</div></div>`).join("")}</div>` : ""}`;
  }

  function renderAll() {
    renderHUD();
    const stage = document.getElementById("warroom-stage");
    if (!stage) return;

    const admBar = document.getElementById("admin-topbar");
    const stuBar = document.getElementById("student-topbar");

    if (IS_ADMIN) {
      if (stuBar) stuBar.hidden = true;
      if (!adminAuthenticated) {
        if (admBar) admBar.hidden = true;
        stage.innerHTML = renderAdminLoginGate();
        return;
      }
      if (admBar) admBar.hidden = false;
      if (state.adminView === "dashboard") {
        stage.innerHTML = renderAdminDashboard();
        return;
      }
    } else {
      if (admBar) admBar.hidden = true;
      if (stuBar) stuBar.hidden = false;
      if (state.securityBlocked) {
        stage.innerHTML = renderSecurityBlockedScreen();
        return;
      }
      if (!state.signedIn) {
        stage.innerHTML = renderStudentSignIn();
        return;
      }
    }

    if (state.act === 1) {
      stage.innerHTML = state.phase === 1 ? renderAct1Phase1() : state.phase === 2 ? renderAct1Phase2() : state.phase === 3 ? renderAct1Phase3() : renderAct1Phase4();
    } else if (state.act === 2) {
      stage.innerHTML = !state.act2.unlocked ? renderAct2Gate() : state.phase === 1 ? renderAct2Phase1() : state.phase === 2 ? renderAct2Phase2() : state.phase === 3 ? renderAct2Phase3() : renderAct2Phase4();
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
        if (state.kpi.unitCost <= 20 && state.kpi.coldChain >= 55) { pDelta = +58; rDelta = +95; sDelta = +11; tDelta = +6; cDelta = +24; summary = "₹20 Happy Price Menu exploded volume profitably!"; }
        else { pDelta = -32; rDelta = +70; sDelta = +9; tDelta = +2; cDelta = -18; summary = "₹20 Menu packed stores, but high Day 1 Unit Cost burned cash!"; }
      } else if (choice === "mid35") { pDelta = +22; rDelta = +35; sDelta = +4; tDelta = +1; cDelta = +10; summary = "₹35 Combo earned steady profit."; }
      else { pDelta = +10; rDelta = +10; sDelta = -2; tDelta = -4; cDelta = +5; summary = "Holding ₹65 lost mass youth share."; }
    } else if (q.id === "q2") {
      if (choice === "mccafe") {
        if (state.kpi.coldChain >= 55) { pDelta = +64; rDelta = +60; sDelta = +4; tDelta = +5; cDelta = +28; summary = "Gujarat contracts neutralized 35% inflation + McCafé surged margins!"; }
        else { pDelta = +12; rDelta = +30; sDelta = +2; tDelta = +2; cDelta = +4; summary = "McCafé helped, but weak farm contracts hurt margins."; }
      } else if (choice === "hike25") { pDelta = +8; rDelta = -15; sDelta = -4; tDelta = -9; cDelta = +4; summary = "25% price hike slowed footfall."; }
      else { pDelta = +14; rDelta = -10; sDelta = -3; tDelta = -18; cDelta = +6; summary = "Shrinkflation damaged Brand Trust."; }
    } else if (q.id === "q3") {
      if (choice === "mcdelivery") { pDelta = +46; rDelta = +75; sDelta = +7; tDelta = +4; cDelta = +14; summary = "66000666 McDelivery & Highway Drive-Thrus matched Domino's!"; }
      else if (choice === "malls") { pDelta = +16; rDelta = +15; sDelta = -3; tDelta = 0; cDelta = +8; summary = "Mall-only ceded home delivery."; }
      else { pDelta = -18; rDelta = +40; sDelta = +2; tDelta = -5; cDelta = -10; summary = "50%-off coupons eroded net profit."; }
    } else if (q.id === "q4") {
      if (choice === "tier2") {
        if (state.kpi.coldChain >= 60 && state.kpi.trust >= 55) { pDelta = +72; rDelta = +110; sDelta = +9; tDelta = +5; cDelta = +30; summary = "Tier-2 expansion scaled profitably!"; }
        else { pDelta = -28; rDelta = +45; sDelta = +3; tDelta = -10; cDelta = -14; summary = "Tier-2 expansion suffered spoilage without cold chain."; }
      } else if (choice === "metro") { pDelta = +24; rDelta = +20; sDelta = -2; tDelta = +1; cDelta = +12; summary = "Metro-only capped national share."; }
      else { pDelta = -35; rDelta = +65; sDelta = +4; tDelta = -24; cDelta = -18; summary = "Uncontrolled franchising triggered FSSAI penalties."; }
    }

    if (q.id === "q2" && state.act1.culture.grill === "shared") { tDelta -= 22; pDelta -= 25; summary += " [SHARED GRILL LEAK!]"; }

    state.kpi.profit += pDelta; state.kpi.revenue += rDelta;
    state.kpi.share = Math.max(2, Math.min(55, state.kpi.share + sDelta));
    state.kpi.trust = Math.max(10, Math.min(99, state.kpi.trust + tDelta));
    state.kpi.cash += cDelta;
    state.act2.quarterLogs.push({ code: q.code, choice, profitDelta: pDelta, summary });

    if (qIdx < 3) {
      state.act2.currentQuarterIdx += 1;
      autoSendToAdmin(null, `Task 7/8 · Q${qIdx + 1} Done`);
      showToast(`${q.code} Done! Profit ${pDelta >= 0 ? "+" : ""}₹${pDelta.toFixed(1)} Cr`);
    } else {
      state.tasksDone = 8;
      state.act2.completedPhases.push(4);
      state.act = 3;
      const ending = AI.determineEnding(state);
      autoSendToAdmin(ending, "✅ Completed (8/8)");
      showToast("All 8 Tasks Complete! Final score auto-synced!");
    }
  }

  function applyDecodedAct1(res, rawCode) {
    state.kpi.trust = res.trust; state.kpi.coldChain = res.coldChain; state.kpi.unitCost = res.unitCost; state.kpi.cash = res.cash;
    state.act1.ifeScore = res.ifeScore; state.act1.culture.grill = res.grill; state.act1.culture.menu = res.menu;
    state.act1.strategyCode = rawCode.toUpperCase(); state.act2.unlocked = true;
    showToast("Act II Unlocked!");
  }

  function attemptAdminLogin() {
    const inp = document.getElementById("inp-admin-pass");
    const val = (inp ? inp.value : "").trim();
    if (val !== ADMIN_PASSCODE) { showToast("❌ Wrong Admin Passcode!"); return; }
    adminAuthenticated = true;
    try { sessionStorage.setItem(ADMIN_AUTH_KEY, "1"); } catch (e) {}
    renderAll();
    startAdminListener();
    showToast("🔓 Admin Dashboard Unlocked!");
  }

  /* ========================================================================
     4. SINGLE CLEAN GLOBAL EVENT DELEGATION (ZERO DEAD BUTTONS)
     ======================================================================== */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && IS_ADMIN && !adminAuthenticated) attemptAdminLogin();
  });

  document.addEventListener("click", (e) => {
    const t = e.target;

    if (t.closest("[data-admin-login]")) { attemptAdminLogin(); return; }

    // Admin Dashboard delegated buttons (never break on re-render!)
    const da = t.closest("[data-dash-action]");
    if (da && IS_ADMIN && adminAuthenticated) {
      const act = da.dataset.dashAction;
      if (act === "copy") {
        navigator.clipboard && navigator.clipboard.writeText(getStudentJoinUrl());
        showToast("Student Join Link copied!");
      } else if (act === "new-room") {
        adminRoomCode = generateRoomCode();
        try { localStorage.setItem(ADMIN_ROOM_KEY, adminRoomCode); } catch (err) {}
        adminScoresMap = {}; securityAlerts = [];
        try { localStorage.removeItem(ADMIN_SCORES_KEY); } catch (err) {}
        renderAll();
        startAdminListener();
        showToast(`New Room Created: ${adminRoomCode}`);
      } else if (act === "test-sync") {
        const testP = {
          studentId: "TestStudent-001", team: "Test Student (001)", rollNo: "001",
          deviceId: "DEV-TESTSYNC", tasksDone: 1, status: "Task 1/8 Done (+₹20 Cr)",
          profit: 20.0, revenue: 45.0, share: 8, trust: 38, ife: 2.86, efe: 0, cpm: 0,
          endingTitle: "In Progress", ts: Date.now()
        };
        testP.sig = signPayload(testP, adminRoomCode);
        fetch(`${NTFY_BASE}/${scoreTopic(adminRoomCode)}`, { method: "POST", body: JSON.stringify(testP) })
          .then(() => { showToast("🧪 Test packet sent over cloud! Watch table..."); setTimeout(pollAdminScoresOnce, 1200); })
          .catch(() => showToast("⚠ Network error sending test packet."));
      } else if (act === "csv") {
        const rows = getSortedTop60();
        const header = "Rank,Student,Tasks Done,Net Profit (Rs Cr),Revenue (Rs Cr),Share %,Trust %,IFE,EFE,CPM,Device ID,Ending\n";
        const body = rows.map((r, i) => `${i+1},"${String(r.team).replace(/"/g,'""')}",${r.tasksDone||0}/8,${r.profit},${r.revenue},${r.share},${r.trust},${r.ife},${r.efe},${r.cpm},${r.deviceId||""},"${String(r.endingTitle).replace(/"/g,'""')}"`).join("\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([header + body], { type: "text/csv;charset=utf-8;" }));
        a.download = `Operation_McAloo_${adminRoomCode}_Top60.csv`;
        a.click();
      } else if (act === "clear") {
        adminScoresMap = {}; securityAlerts = [];
        try { localStorage.removeItem(ADMIN_SCORES_KEY); } catch (err) {}
        updateAdminTableOnly();
        showToast("Class scores cleared!");
      }
      return;
    }

    if (t.closest("[data-student-join]")) {
      const n = ((document.getElementById("inp-student-name") || {}).value || "").trim();
      const r = ((document.getElementById("inp-student-roll") || {}).value || "").trim();
      const rm = ((document.getElementById("inp-room-code") || {}).value || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!n || !r) { showToast("Enter BOTH Full Name and Roll Number."); return; }
      if (!rm) { showToast("Enter the Classroom Room Code shown on Projector!"); return; }
      state.studentName = n; state.rollNo = r; state.roomCode = rm; state.signedIn = true;
      saveStudentLocal();
      startStudentCmdListener();
      autoSendToAdmin(null, "Joined · Task 0/8");
      renderAll();
      return;
    }

    const av = t.closest("[data-admin-view]");
    if (av && IS_ADMIN) { state.adminView = av.dataset.adminView; renderAll(); return; }

    const aa = t.closest("[data-admin-act]");
    if (aa && IS_ADMIN) { state.act = parseInt(aa.dataset.adminAct, 10); state.phase = 1; renderAll(); return; }

    const jp = t.closest("[data-jump-phase]");
    if (jp) {
      const p = parseInt(jp.dataset.jumpPhase, 10);
      const done = state.act === 1 ? state.act1.completedPhases : state.act2.completedPhases;
      if ((IS_ADMIN && state.hostUnlock) || done.includes(p) || p <= state.phase) { state.phase = p; renderAll(); }
      else showToast("Complete the current phase first!");
      return;
    }

    const dt = t.closest("[data-select-dossier]");
    if (dt) { state.act1.activeDossier = dt.dataset.selectDossier; saveStudentLocal(); renderAll(); return; }
    const fb = t.closest("[data-flag-item]");
    if (fb) { state.act1.flags[fb.dataset.flagItem] = fb.dataset.flagVal; saveStudentLocal(); renderAll(); return; }
    const co = t.closest("[data-culture-dec]");
    if (co) { state.act1.culture[co.dataset.cultureDec] = co.dataset.cultureOpt; saveStudentLocal(); renderAll(); return; }
    const vt = t.closest("[data-vrio-asset]");
    if (vt) { state.act1.vrio[vt.dataset.vrioAsset][vt.dataset.vrioKey] = !state.act1.vrio[vt.dataset.vrioAsset][vt.dataset.vrioKey]; saveStudentLocal(); renderAll(); return; }
    if (t.closest("[data-enter-act2]")) { state.act = 2; state.phase = 1; state.act2.codeInput = state.act1.strategyCode; saveStudentLocal(); renderAll(); return; }

    const dc = t.closest("[data-demo-code]");
    if (dc && IS_ADMIN) { const res = AI.decodeDay1Code(dc.dataset.demoCode); if (res.valid) { applyDecodedAct1(res, dc.dataset.demoCode); renderAll(); } return; }
    if (t.closest("[data-unlock-act2]")) {
      const val = (document.getElementById("day1-code-input") || {}).value || "";
      const res = AI.decodeDay1Code(val);
      if (!res.valid) { showToast("Invalid Day 1 Strategy Code!"); return; }
      applyDecodedAct1(res, val); saveStudentLocal(); autoSendToAdmin(null, "Task 4/8 · Act 2 Unlocked"); renderAll(); return;
    }

    const bi = t.closest("[data-buy-intel]");
    if (bi) { if (!state.act2.intelBought.includes(bi.dataset.buyIntel)) { state.act2.intelBought.push(bi.dataset.buyIntel); saveStudentLocal(); renderAll(); } return; }
    const ar = t.closest("[data-select-arena]");
    if (ar) { state.act2.arena = ar.dataset.selectArena; saveStudentLocal(); renderAll(); return; }
    const ff = t.closest("[data-force-id]");
    if (ff) { state.act2.forces[ff.dataset.forceId] = ff.dataset.forceVal; saveStudentLocal(); renderAll(); return; }
    const qc = t.closest("[data-q-id]");
    if (qc) { state.act2.quarters[qc.dataset.qId] = qc.dataset.qOpt; saveStudentLocal(); renderAll(); return; }
    const rt = t.closest("[data-replay-tab]");
    if (rt) { state.replayTab = rt.dataset.replayTab; renderAll(); return; }
    const sc = t.closest("[data-scrub-idx]");
    if (sc) { state.replayScrubIdx = parseInt(sc.dataset.scrubIdx, 10); renderAll(); return; }

    const la = t.closest("[data-lock-action]");
    if (la) {
      const a = la.dataset.lockAction;
      if (a === "lock-a1p1") {
        let ok = 0; DATA.dossiers.forEach((d) => d.items.forEach((it) => { if (state.act1.flags[it.id] === it.truth) ok++; }));
        state.kpi.auditAccuracy = Math.round((ok / 16) * 100);
        const bonus = Math.round((ok / 16) * 20);
        state.kpi.profit += bonus; state.tasksDone = Math.max(state.tasksDone, 1);
        state.act1.completedPhases.push(1); state.phase = 2;
        autoSendToAdmin(null, `Task 1/8 Done (+₹${bonus} Cr)`); showToast(`Task 1 Done (${ok}/16) → +₹${bonus} Cr Live!`);
      } else if (a === "lock-a1p2") {
        let spent = 0, tD = 0, cD = 0;
        DATA.cultureDecisions.forEach((dec) => { const o = dec.options.find((x) => x.id === state.act1.culture[dec.id]); if (o) { spent += o.cost; tD += o.trustDelta; cD += o.costDelta; } });
        state.kpi.cash = Math.max(0, 25 - spent); state.kpi.trust = Math.max(12, Math.min(96, 38 + tD)); state.kpi.unitCost = Math.max(14, state.kpi.unitCost + cD);
        const bonus = tD >= 50 ? 20 : tD >= 20 ? 10 : -10;
        state.kpi.profit += bonus; state.tasksDone = Math.max(state.tasksDone, 2);
        state.act1.completedPhases.push(2); state.phase = 3;
        autoSendToAdmin(null, `Task 2/8 Done (${bonus >= 0 ? "+" : ""}₹${bonus} Cr)`); showToast(`Task 2 Done! (${bonus >= 0 ? "+" : ""}₹${bonus} Cr)`);
      } else if (a === "lock-a1p3") {
        const vca = state.act1.vca;
        state.kpi.coldChain = Math.min(95, Math.round(15 + vca.inbound * 1.55 + vca.outbound * 0.4));
        state.kpi.unitCost = Math.max(12, Math.round(38 - vca.inbound * 0.46 - vca.ops * 0.14));
        const coldMoat = state.act1.vrio.coldchain && state.act1.vrio.coldchain.v && state.act1.vrio.coldchain.r && state.act1.vrio.coldchain.i && state.act1.vrio.coldchain.o;
        const bonus = (vca.inbound >= 40 ? 18 : 6) + (coldMoat ? 10 : 0);
        state.kpi.profit += bonus; state.tasksDone = Math.max(state.tasksDone, 3);
        state.act1.completedPhases.push(3); state.phase = 4;
        autoSendToAdmin(null, `Task 3/8 Done (+₹${bonus} Cr)`); showToast(`Task 3 Done! (+₹${bonus} Cr)`);
      } else if (a === "lock-a1p4") {
        let sc = 0; DATA.ifeFactors.forEach((f) => { sc += Number(state.act1.ifeWeights[f.id] || 0) * Number(state.act1.ifeRatings[f.id] || 1); });
        state.act1.ifeScore = sc; state.act1.strategyCode = AI.encodeDay1Code(state);
        const bonus = sc >= 2.8 ? 15 : 8;
        state.kpi.profit += bonus; state.tasksDone = Math.max(state.tasksDone, 4);
        state.act1.completedPhases.push(4);
        autoSendToAdmin(null, `Task 4/8 · Act 1 Done (+₹${bonus} Cr)`); showToast(`Act I Done! +₹${bonus} Cr synced live!`);
      } else if (a === "lock-a2p1") {
        const bonus = state.act2.arena === "mass" ? 20 : 5;
        state.kpi.profit += bonus; state.tasksDone = Math.max(state.tasksDone, 5);
        state.act2.completedPhases.push(1); state.phase = 2;
        autoSendToAdmin(null, `Task 5/8 Done (+₹${bonus} Cr)`); showToast(`Task 5 Done! +₹${bonus} Cr!`);
      } else if (a === "lock-a2p2") {
        let pOk = 0; DATA.pestelEvents.forEach((ev) => { if (state.act2.pestel[ev.id] && state.act2.pestel[ev.id].cat === ev.correctCat) pOk++; });
        const bonus = pOk * 4; state.kpi.profit += bonus; state.tasksDone = Math.max(state.tasksDone, 6);
        state.act2.completedPhases.push(2); state.phase = 3;
        autoSendToAdmin(null, `Task 6/8 Done (+₹${bonus} Cr)`); showToast(`Task 6 Done (${pOk}/6) → +₹${bonus} Cr!`);
      } else if (a === "lock-a2p3") {
        let eS = 0, mT = 0, dT = 0, kT = 0;
        DATA.efeFactors.forEach((f) => { eS += Number(state.act2.efeWeights[f.id] || 0) * Number(state.act2.efeRatings[f.id] || 1); });
        DATA.cpmCSFs.forEach((c) => { const w = Number(state.act2.cpmWeights[c.id] || 0); mT += w * state.act2.cpmScores[c.id].mcd; dT += w * state.act2.cpmScores[c.id].dom; kT += w * state.act2.cpmScores[c.id].kfc; });
        state.act2.efeScore = eS; state.act2.cpmMcd = mT; state.act2.cpmDom = dT; state.act2.cpmKfc = kT;
        const bonus = mT > dT && mT > kT ? 18 : 8;
        state.kpi.profit += bonus; state.tasksDone = Math.max(state.tasksDone, 7);
        state.act2.completedPhases.push(3); state.phase = 4;
        autoSendToAdmin(null, `Task 7/8 Done (+₹${bonus} Cr)`); showToast(`Task 7 Done! +₹${bonus} Cr!`);
      } else if (a === "lock-quarter") {
        executeQuarter();
      }
      saveStudentLocal(); renderAll();
    }
  });

  // Live slider label update WITHOUT destroying the DOM while dragging!
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.vcaSlider) {
      const id = t.dataset.vcaSlider;
      state.act1.vca[id] = parseInt(t.value, 10);
      const lbl = document.getElementById(`vca-val-${id}`);
      if (lbl) lbl.textContent = state.act1.vca[id] + "%";
      const vca = state.act1.vca;
      const tot = vca.inbound + vca.ops + vca.outbound + vca.marketing;
      const tb = document.getElementById("vca-total-badge");
      if (tb) { tb.textContent = `${tot}% / 100%`; tb.className = `kpi-val ${tot === 100 ? "text-emerald" : "text-crimson"}`; }
    }
  });

  // Commit slider & number inputs cleanly on 'change' so typing never loses focus!
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.vcaSlider) { state.act1.vca[t.dataset.vcaSlider] = parseInt(t.value, 10); saveStudentLocal(); renderAll(); }
    else if (t.dataset.ifeW) { state.act1.ifeWeights[t.dataset.ifeW] = parseFloat(t.value) || 0; saveStudentLocal(); renderAll(); }
    else if (t.dataset.efeW) { state.act2.efeWeights[t.dataset.efeW] = parseFloat(t.value) || 0; saveStudentLocal(); renderAll(); }
    else if (t.dataset.cpmW) { state.act2.cpmWeights[t.dataset.cpmW] = parseFloat(t.value) || 0; saveStudentLocal(); renderAll(); }
    else if (t.dataset.rationaleKey) {
      const b = state.act === 1 ? state.act1.rationales : state.act2.rationales;
      if (!b[t.dataset.rationaleKey]) b[t.dataset.rationaleKey] = { p: "", s: "" };
      b[t.dataset.rationaleKey][t.dataset.rationaleSlot] = t.value;
      saveStudentLocal(); renderAll();
    } else if (t.dataset.ifeR) { state.act1.ifeRatings[t.dataset.ifeR] = parseInt(t.value, 10); saveStudentLocal(); renderAll(); }
    else if (t.dataset.efeR) { state.act2.efeRatings[t.dataset.efeR] = parseInt(t.value, 10); saveStudentLocal(); renderAll(); }
    else if (t.dataset.cpmS) { state.act2.cpmScores[t.dataset.cpmS][t.dataset.cpmC] = parseInt(t.value, 10); saveStudentLocal(); renderAll(); }
    else if (t.dataset.pestelCat) { if (!state.act2.pestel[t.dataset.pestelCat]) state.act2.pestel[t.dataset.pestelCat] = {}; state.act2.pestel[t.dataset.pestelCat].cat = t.value; saveStudentLocal(); renderAll(); }
    else if (t.dataset.pestelResp) { if (!state.act2.pestel[t.dataset.pestelResp]) state.act2.pestel[t.dataset.pestelResp] = {}; state.act2.pestel[t.dataset.pestelResp].resp = t.value; saveStudentLocal(); renderAll(); }
  });

  setInterval(() => {
    if (state.timerRunning && state.timerSec > 0) {
      state.timerSec -= 1;
      updateTimerUI();
    }
  }, 1000);

  document.addEventListener("DOMContentLoaded", () => {
    if (IS_ADMIN) {
      document.title = "ADMIN · Operation McAloo Live Top 60";
      if (adminAuthenticated) startAdminListener();

      const cpBtn = document.getElementById("btn-copy-student-link");
      if (cpBtn) cpBtn.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(getStudentJoinUrl()); showToast("Student Join Link copied!"); };
      const ulBtn = document.getElementById("btn-host-unlock");
      if (ulBtn) ulBtn.onclick = () => { state.hostUnlock = !state.hostUnlock; renderAll(); };
      const rsBtn = document.getElementById("btn-reset-sim");
      if (rsBtn) rsBtn.onclick = () => { const curView = state.adminView; state = createFreshState(); state.adminView = curView; renderAll(); showToast("Admin Demo reset."); };

      const ttBtn = document.getElementById("btn-adm-timer-toggle");
      if (ttBtn) ttBtn.onclick = () => {
        state.timerRunning = !state.timerRunning; updateTimerUI();
        broadcastAdminCommand({ action: "TIMER_SYNC", timerSec: state.timerSec, timerRunning: state.timerRunning });
        showToast(state.timerRunning ? "▶ Classroom Timer STARTED!" : "⏸ Classroom Timer PAUSED!");
      };
      const t1 = document.getElementById("btn-adm-timer-add1");
      if (t1) t1.onclick = () => { state.timerSec += 60; updateTimerUI(); broadcastAdminCommand({ action: "TIMER_SYNC", timerSec: state.timerSec, timerRunning: state.timerRunning }); showToast("+1 Min added!"); };
      const t5 = document.getElementById("btn-adm-timer-add5");
      if (t5) t5.onclick = () => { state.timerSec += 300; updateTimerUI(); broadcastAdminCommand({ action: "TIMER_SYNC", timerSec: state.timerSec, timerRunning: state.timerRunning }); showToast("+5 Mins added!"); };
      const tr = document.getElementById("btn-adm-timer-reset");
      if (tr) tr.onclick = () => { state.timerSec = 1800; state.timerRunning = false; updateTimerUI(); broadcastAdminCommand({ action: "TIMER_SYNC", timerSec: state.timerSec, timerRunning: false }); showToast("Timer reset to 30:00."); };
    } else {
      loadStudentLocal();
      const rmBtn = document.getElementById("btn-student-room");
      if (rmBtn) {
        rmBtn.onclick = () => {
          const entered = window.prompt("Enter Classroom Room Code (shown on Projector):", state.roomCode || "");
          if (entered !== null) {
            state.roomCode = entered.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
            saveStudentLocal();
            startStudentCmdListener();
            if (state.signedIn) autoSendToAdmin(null);
            renderAll();
            showToast(`Connected to Room ${state.roomCode}`);
          }
        };
      }
      if (state.roomCode) startStudentCmdListener();
    }
    renderAll();
  });
})();
