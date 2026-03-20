"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// ─── Fonts & global styles ───────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      background: #080b0f;
      color: #c8d0d8;
      font-family: 'IBM Plex Sans', sans-serif;
      min-height: 100vh;
    }

    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: #0d1117; }
    ::-webkit-scrollbar-thumb { background: #1e2a38; border-radius: 2px; }

    @keyframes pulse-dot {
      0%, 100% { opacity: 1; }
      50%       { opacity: 0.2; }
    }
    @keyframes slide-in {
      from { opacity: 0; transform: translateY(-6px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50%       { opacity: 0; }
    }
  `}</style>
);

// ─── Design tokens ───────────────────────────────────────────
const C = {
  bg0:      "#080b0f",
  bg1:      "#0d1117",
  bg2:      "#111820",
  border:   "#1a2535",
  border2:  "#243044",
  green:    "#00ff88",
  red:      "#ff4466",
  amber:    "#ffaa00",
  blue:     "#4488ff",
  cyan:     "#00ccff",
  muted:    "#4a5a6a",
  text:     "#c8d0d8",
  textDim:  "#7a8a9a",
  mono:     "'IBM Plex Mono', monospace",
};

const card = {
  background: C.bg1,
  border: `1px solid ${C.border}`,
  borderRadius: 6,
  padding: "14px 16px",
};

// ─── Simulation helpers ──────────────────────────────────────
const SYMBOLS = ["PEPE","BONK","WIF","POPCAT","MOODENG","GOAT","FWOG","ORCA","PNUT","BRETT"];
const rand    = (a, b) => Math.random() * (b - a) + a;
const randi   = (a, b) => Math.floor(rand(a, b));
const pick    = arr => arr[randi(0, arr.length)];
const fmtUsd  = n => n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n.toFixed(2)}`;
const fmtPct  = n => `${n >= 0 ? "+" : ""}${(n * 100).toFixed(1)}%`;
const fmtTime = d => d.toTimeString().slice(0, 8);

const MINT_CHARS = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const fakeMint  = () => [...Array(44)].map(() => MINT_CHARS[randi(0, 58)]).join("");

function makePosition() {
  const entry = rand(0.000001, 0.01);
  return {
    id:           Math.random().toString(36).slice(2),
    symbol:       pick(SYMBOLS),
    mint:         fakeMint(),
    source:       Math.random() > 0.5 ? "snipe" : "momentum",
    entryPrice:   entry,
    currentPrice: entry * rand(0.7, 1.8),
    entryLiq:     rand(10000, 200000),
    currentLiq:   rand(8000, 220000),
    entryTime:    new Date(Date.now() - randi(60000, 1800000)),
    size:         0.05,
  };
}

const LOG_STYLES = {
  info:    { color: C.blue,  icon: "●" },
  success: { color: C.green, icon: "✓" },
  warn:    { color: C.amber, icon: "▲" },
  error:   { color: C.red,   icon: "✗" },
  trade:   { color: C.cyan,  icon: "◆" },
};

let _logId = 0;
const makeLog = (type, msg) => ({ id: _logId++, type, msg, time: new Date() });

// ─── Small reusable components ───────────────────────────────
function StatusDot({ running }) {
  return (
    <span style={{
      display: "inline-block", width: 8, height: 8, borderRadius: "50%",
      background: running ? C.green : C.muted,
      animation: running ? "pulse-dot 1.4s ease-in-out infinite" : "none",
      boxShadow: running ? `0 0 8px ${C.green}` : "none",
      flexShrink: 0,
    }} />
  );
}

function Tag({ children, color }) {
  return (
    <span style={{
      fontFamily: C.mono, fontSize: 10, fontWeight: 500,
      color, background: color + "18", border: `1px solid ${color}44`,
      borderRadius: 3, padding: "1px 6px", letterSpacing: "0.04em",
    }}>
      {children}
    </span>
  );
}

function Divider() {
  return <div style={{ height: 1, background: C.border, margin: "12px 0" }} />;
}

function StatBox({ label, value, sub, color = C.text }) {
  return (
    <div style={{ ...card, flex: 1, minWidth: 120 }}>
      <div style={{ fontSize: 10, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontFamily: C.mono, fontSize: 20, fontWeight: 600, color, lineHeight: 1.1 }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function ConfigInput({ label, value, onChange, type = "text", suffix }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display: "block", fontSize: 11, color: C.muted, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        {label}
      </label>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <input
          type={type} value={value} onChange={e => onChange(e.target.value)}
          style={{
            flex: 1, background: C.bg0, border: `1px solid ${C.border2}`,
            borderRadius: 4, padding: "6px 10px", color: C.text,
            fontFamily: C.mono, fontSize: 13, outline: "none",
          }}
        />
        {suffix && <span style={{ fontFamily: C.mono, fontSize: 12, color: C.muted }}>{suffix}</span>}
      </div>
    </div>
  );
}

function Toggle({ label, checked, onChange, color = C.green }) {
  return (
    <div
      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, cursor: "pointer" }}
      onClick={() => onChange(!checked)}
    >
      <span style={{ fontSize: 13, color: C.textDim }}>{label}</span>
      <div style={{
        width: 36, height: 20, borderRadius: 10,
        background: checked ? color : C.bg0,
        border: `1px solid ${checked ? color : C.border2}`,
        position: "relative", transition: "all 0.2s",
        boxShadow: checked ? `0 0 8px ${color}55` : "none",
      }}>
        <div style={{
          position: "absolute", top: 2, left: checked ? 18 : 2,
          width: 14, height: 14, borderRadius: "50%",
          background: checked ? "#fff" : C.muted, transition: "left 0.2s",
        }} />
      </div>
    </div>
  );
}

function PositionRow({ pos }) {
  const pnl      = (pos.currentPrice - pos.entryPrice) / pos.entryPrice;
  const liqDrop  = 1 - pos.currentLiq / pos.entryLiq;
  const mins     = Math.floor((Date.now() - pos.entryTime) / 60000);

  return (
    <div style={{
      display: "grid", gridTemplateColumns: "80px 1fr 90px 90px 70px 70px",
      gap: 8, padding: "9px 12px", borderBottom: `1px solid ${C.border}`,
      fontSize: 12, alignItems: "center", animation: "slide-in 0.2s ease",
    }}>
      <div>
        <div style={{ fontWeight: 600, color: C.text, fontSize: 13 }}>{pos.symbol}</div>
        <div style={{ marginTop: 2 }}>
          <Tag color={pos.source === "snipe" ? C.cyan : C.amber}>{pos.source}</Tag>
        </div>
      </div>
      <div style={{ fontFamily: C.mono, fontSize: 11, color: C.muted }}>
        {pos.mint.slice(0, 8)}…{pos.mint.slice(-4)}
      </div>
      <div style={{ fontFamily: C.mono }}>${pos.entryPrice.toFixed(8)}</div>
      <div style={{ fontFamily: C.mono, color: pnl > 0 ? C.green : C.red, fontWeight: 600 }}>
        {fmtPct(pnl)}
      </div>
      <div style={{ fontFamily: C.mono, fontSize: 11, color: liqDrop > 0.4 ? C.red : C.textDim }}>
        {fmtUsd(pos.currentLiq)}
      </div>
      <div style={{ fontFamily: C.mono, fontSize: 11, color: C.muted }}>{mins}m ago</div>
    </div>
  );
}

function LogLine({ entry }) {
  const { color, icon } = LOG_STYLES[entry.type] || LOG_STYLES.info;
  return (
    <div style={{
      display: "flex", gap: 10, alignItems: "baseline", padding: "2px 0",
      animation: "slide-in 0.15s ease", fontFamily: C.mono, fontSize: 12, lineHeight: 1.6,
    }}>
      <span style={{ color: C.muted, flexShrink: 0, fontSize: 10 }}>{fmtTime(entry.time)}</span>
      <span style={{ color, flexShrink: 0 }}>{icon}</span>
      <span style={{ color: entry.type === "error" ? C.red : C.textDim, wordBreak: "break-all" }}>
        {entry.msg}
      </span>
    </div>
  );
}

// ─── Main dashboard ──────────────────────────────────────────
export default function Dashboard() {
  // Runtime state
  const [running, setRunning]     = useState(false);
  const [positions, setPositions] = useState([]);
  const [logs, setLogs]           = useState([makeLog("info", "Dashboard ready. Press START to launch bot.")]);
  const [trades, setTrades]       = useState({ total: 0, wins: 0, rugs: 0, pnl: 0 });
  const [tab, setTab]             = useState("positions");
  const [solPrice, setSolPrice]   = useState(148.32);

  // Config state
  const [dryRun, setDryRun]               = useState(true);
  const [buyAmt, setBuyAmt]               = useState("0.05");
  const [snipeAmt, setSnipeAmt]           = useState("0.03");
  const [maxPos, setMaxPos]               = useState("5");
  const [tp, setTp]                       = useState("40");
  const [sl, setSl]                       = useState("15");
  const [rugDrop, setRugDrop]             = useState("50");
  const [snipeEnabled, setSnipeEnabled]   = useState(true);
  const [momentumEnabled, setMomentumEnabled] = useState(true);

  const logsEndRef = useRef(null);
  const tickRef    = useRef(null);

  const addLog = useCallback((type, msg) => {
    setLogs(prev => [...prev.slice(-199), makeLog(type, msg)]);
  }, []);

  // Auto-scroll log tab
  useEffect(() => {
    if (tab === "log") logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs, tab]);

  // Simulation tick — fires every 2s while running
  useEffect(() => {
    if (!running) return;

    const tick = setInterval(() => {
      setSolPrice(p => +(p + rand(-0.5, 0.5)).toFixed(2));

      // Drift all open position prices
      setPositions(prev => prev.map(p => ({
        ...p,
        currentPrice: p.currentPrice * rand(0.97, 1.04),
        currentLiq:   p.currentLiq   * rand(0.98, 1.02),
      })));

      // Check exits (TP / SL / rug)
      setPositions(prev => {
        const tpPct  = parseFloat(tp)      / 100;
        const slPct  = parseFloat(sl)      / 100;
        const rugPct = parseFloat(rugDrop) / 100;

        const toClose = prev.filter(p => {
          const pnl     = (p.currentPrice - p.entryPrice) / p.entryPrice;
          const liqDrop = 1 - p.currentLiq / p.entryLiq;
          return pnl > tpPct || pnl < -slPct || liqDrop > rugPct;
        });

        toClose.forEach(p => {
          const pnl     = (p.currentPrice - p.entryPrice) / p.entryPrice;
          const liqDrop = 1 - p.currentLiq / p.entryLiq;
          const solOut  = parseFloat(buyAmt) * (1 + pnl);
          let reason, type;

          if (liqDrop > rugPct) {
            reason = `🚨 RUG — liq dropped ${(liqDrop * 100).toFixed(0)}%`;
            type   = "warn";
          } else if (pnl > 0) {
            reason = `TP ${fmtPct(pnl)}`;
            type   = "success";
          } else {
            reason = `SL ${fmtPct(pnl)}`;
            type   = "error";
          }

          addLog(type, `[SIM SELL] ${p.symbol.padEnd(8)} ${reason.padEnd(20)} ${fmtPct(pnl).padStart(8)}  (${solOut.toFixed(4)}◎)`);
          setTrades(t => ({
            total: t.total + 1,
            wins:  pnl > 0 ? t.wins + 1 : t.wins,
            rugs:  liqDrop > rugPct ? t.rugs + 1 : t.rugs,
            pnl:   +(t.pnl + (solOut - parseFloat(buyAmt))).toFixed(4),
          }));
        });

        return prev.filter(p => !toClose.includes(p));
      });

      // Randomly open a new position
      if (Math.random() < 0.15) {
        setPositions(prev => {
          if (prev.length >= parseInt(maxPos)) return prev;
          const p      = makePosition();
          const source = momentumEnabled && snipeEnabled ? p.source
                       : momentumEnabled                 ? "momentum"
                       : snipeEnabled                    ? "snipe"
                       : null;
          if (!source) return prev;
          p.source = source;
          addLog("trade", `[SIM BUY ] ${p.symbol.padEnd(8)} $${p.entryPrice.toFixed(8)}  liq=${fmtUsd(p.entryLiq)}  [${source}]`);
          return [...prev, p];
        });
      }

      // Occasional scanner chatter
      if (Math.random() < 0.2) {
        const msgs = [
          `[Scanner] Checked 50 trending tokens — no entry signal`,
          `[Sniper ] Subscribed to ${randi(1, 5)} dev wallet(s)`,
          `[Rug    ] ${pick(SYMBOLS)} passed all 8 safety checks`,
          `[Scanner] Volume spike on ${pick(SYMBOLS)} — checking rug filters…`,
          `[Sniper ] New token from TopDev1: ${fakeMint().slice(0, 8)}…`,
        ];
        addLog("info", pick(msgs));
      }
    }, 2000);

    tickRef.current = tick;
    return () => clearInterval(tick);
  }, [running, tp, sl, rugDrop, buyAmt, maxPos, snipeEnabled, momentumEnabled, addLog]);

  function handleStart() {
    setRunning(true);
    addLog("success", "═══ Bot started ═══════════════════════════════════════");
    addLog("info", `Config: DRY_RUN=${dryRun} | BUY=${buyAmt}◎ | TP=+${tp}% | SL=-${sl}% | MaxPos=${maxPos}`);
    addLog("info", `Strategies: Momentum=${momentumEnabled} | Sniper=${snipeEnabled}`);
    addLog("info", "[Sniper ] Monitoring dev wallets via WebSocket…");
    addLog("info", "[Scanner] Starting momentum scan loop (10s tick)…");
  }

  function handleStop() {
    setRunning(false);
    clearInterval(tickRef.current);
    addLog("warn", "═══ Bot stopped ══════════════════════════════════════════");
  }

  const winRate  = trades.total > 0 ? `${((trades.wins / trades.total) * 100).toFixed(0)}%` : "—";
  const pnlColor = trades.pnl >= 0 ? C.green : C.red;
  const strategies = [momentumEnabled && "MOM", snipeEnabled && "SNIPE"].filter(Boolean).join(" + ") || "NONE";

  return (
    <>
      <GlobalStyles />
      <div style={{ minHeight: "100vh", background: C.bg0, display: "flex", flexDirection: "column", fontFamily: "'IBM Plex Sans', sans-serif" }}>

        {/* ── Header ── */}
        <header style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 20px", height: 52,
          borderBottom: `1px solid ${C.border}`, background: C.bg1, flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ fontFamily: C.mono, fontSize: 15, fontWeight: 600, color: C.green, textShadow: `0 0 12px ${C.green}66` }}>
              AXIOM
            </div>
            <div style={{ width: 1, height: 18, background: C.border }} />
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <StatusDot running={running} />
              <span style={{ fontFamily: C.mono, fontSize: 11, color: running ? C.green : C.muted, fontWeight: 500 }}>
                {running ? "RUNNING" : "STOPPED"}
              </span>
            </div>
            {dryRun && <Tag color={C.amber}>DRY RUN</Tag>}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div style={{ fontFamily: C.mono, fontSize: 13, color: C.text, fontWeight: 500 }}>
              SOL <span style={{ color: C.cyan }}>${solPrice.toFixed(2)}</span>
            </div>
            <button
              onClick={running ? handleStop : handleStart}
              style={{
                fontFamily: C.mono, fontSize: 12, fontWeight: 600, letterSpacing: "0.06em",
                padding: "7px 22px", borderRadius: 4, cursor: "pointer", transition: "all 0.15s",
                border:      `1px solid ${running ? C.red   : C.green}`,
                background:  running ? `${C.red}18`   : `${C.green}18`,
                color:       running ? C.red           : C.green,
                boxShadow:   running ? `0 0 12px ${C.red}33` : `0 0 12px ${C.green}33`,
              }}
            >
              {running ? "■  STOP" : "▶  START"}
            </button>
          </div>
        </header>

        {/* ── Stat row ── */}
        <div style={{ display: "flex", gap: 10, padding: "12px 20px", borderBottom: `1px solid ${C.border}`, flexShrink: 0 }}>
          <StatBox label="Open Positions" value={`${positions.length} / ${maxPos}`} color={positions.length >= parseInt(maxPos) ? C.amber : C.text} />
          <StatBox label="Net P&L" value={`${trades.pnl >= 0 ? "+" : ""}${trades.pnl.toFixed(4)}◎`} sub={`≈ $${(trades.pnl * solPrice).toFixed(2)}`} color={pnlColor} />
          <StatBox label="Win Rate" value={winRate} sub={`${trades.wins}W / ${trades.total - trades.wins}L  (${trades.total} total)`} color={winRate !== "—" && parseInt(winRate) > 50 ? C.green : C.text} />
          <StatBox label="Rugs Caught" value={trades.rugs} sub="emergency exits" color={trades.rugs > 0 ? C.amber : C.text} />
          <StatBox label="Strategies" value={strategies} color={C.cyan} />
        </div>

        {/* ── Body ── */}
        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

          {/* Left panel */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

            {/* Tab bar */}
            <div style={{ display: "flex", borderBottom: `1px solid ${C.border}`, background: C.bg1, flexShrink: 0 }}>
              {[["positions", `Positions (${positions.length})`], ["log", "Live Log"], ["config", "Config"]].map(([key, label]) => (
                <button key={key} onClick={() => setTab(key)} style={{
                  fontFamily: C.mono, fontSize: 11, fontWeight: tab === key ? 600 : 400,
                  color: tab === key ? C.green : C.muted,
                  background: "none", border: "none",
                  borderBottom: `2px solid ${tab === key ? C.green : "transparent"}`,
                  padding: "10px 18px", cursor: "pointer",
                  letterSpacing: "0.05em", textTransform: "uppercase", transition: "color 0.15s",
                }}>
                  {label}
                </button>
              ))}
            </div>

            {/* Tab body */}
            <div style={{ flex: 1, overflow: "auto", padding: tab === "log" ? "8px 12px" : 0 }}>

              {tab === "positions" && (
                <div>
                  <div style={{
                    display: "grid", gridTemplateColumns: "80px 1fr 90px 90px 70px 70px",
                    gap: 8, padding: "8px 12px", fontSize: 10, color: C.muted,
                    textTransform: "uppercase", letterSpacing: "0.08em", borderBottom: `1px solid ${C.border}`,
                  }}>
                    {["Token","Mint","Entry","PnL","Liq","Age"].map(h => <span key={h}>{h}</span>)}
                  </div>
                  {positions.length === 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", color: C.muted, fontFamily: C.mono, fontSize: 12, gap: 8 }}>
                      <div style={{ fontSize: 28, opacity: 0.3 }}>◈</div>
                      <div>{running ? "Scanning for entry signals…" : "No open positions"}</div>
                      {running && <div style={{ animation: "blink 1.2s infinite", color: C.green, fontSize: 10 }}>● scanning</div>}
                    </div>
                  ) : (
                    positions.map(p => <PositionRow key={p.id} pos={p} />)
                  )}
                </div>
              )}

              {tab === "log" && (
                <div>
                  {logs.map(entry => <LogLine key={entry.id} entry={entry} />)}
                  <div ref={logsEndRef} />
                </div>
              )}

              {tab === "config" && (
                <div style={{ maxWidth: 560, padding: "20px 24px" }}>
                  {running && (
                    <div style={{ background: `${C.amber}11`, border: `1px solid ${C.amber}44`, borderRadius: 5, padding: "10px 14px", marginBottom: 20, fontSize: 12, color: C.amber, fontFamily: C.mono }}>
                      ⚠  Stop the bot before changing config
                    </div>
                  )}

                  <div style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14, fontWeight: 600 }}>General</div>
                  <Toggle label="Dry Run (simulated trades only)" checked={dryRun} onChange={setDryRun} color={C.amber} />
                  <Toggle label="Momentum Strategy" checked={momentumEnabled} onChange={setMomentumEnabled} />
                  <Toggle label="Dev Sniper" checked={snipeEnabled} onChange={setSnipeEnabled} color={C.cyan} />
                  <Divider />

                  <div style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14, fontWeight: 600 }}>Trade Sizing</div>
                  <ConfigInput label="Buy Amount (Momentum)" value={buyAmt}   onChange={setBuyAmt}   type="number" suffix="◎" />
                  <ConfigInput label="Buy Amount (Snipe)"    value={snipeAmt} onChange={setSnipeAmt} type="number" suffix="◎" />
                  <ConfigInput label="Max Open Positions"    value={maxPos}   onChange={setMaxPos}   type="number" />
                  <Divider />

                  <div style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14, fontWeight: 600 }}>Exit Rules</div>
                  <ConfigInput label="Take Profit"        value={tp}      onChange={setTp}      type="number" suffix="%" />
                  <ConfigInput label="Stop Loss"          value={sl}      onChange={setSl}      type="number" suffix="%" />
                  <ConfigInput label="Rug Liq Drop Alert" value={rugDrop} onChange={setRugDrop} type="number" suffix="%" />
                  <Divider />

                  <div style={{ background: C.bg2, border: `1px solid ${C.border}`, borderRadius: 5, padding: "12px 14px", fontFamily: C.mono, fontSize: 11, color: C.muted, lineHeight: 1.8 }}>
                    <div style={{ color: C.textDim, marginBottom: 4 }}># Paste this into axiom_bot_final.py</div>
                    <div>DRY_RUN            = {String(dryRun)}</div>
                    <div>BUY_AMOUNT_SOL     = {buyAmt}</div>
                    <div>SNIPE_AMOUNT_SOL   = {snipeAmt}</div>
                    <div>MAX_OPEN_POSITIONS = {maxPos}</div>
                    <div>TAKE_PROFIT_PCT    = {(parseFloat(tp) / 100).toFixed(2)}</div>
                    <div>STOP_LOSS_PCT      = {(parseFloat(sl) / 100).toFixed(2)}</div>
                    <div>RUG_LIQ_DROP_PCT   = {(parseFloat(rugDrop) / 100).toFixed(2)}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right sidebar — recent closes */}
          <div style={{ width: 260, borderLeft: `1px solid ${C.border}`, background: C.bg1, display: "flex", flexDirection: "column", flexShrink: 0 }}>
            <div style={{ padding: "10px 14px", fontSize: 10, color: C.muted, textTransform: "uppercase", letterSpacing: "0.1em", borderBottom: `1px solid ${C.border}`, fontWeight: 600 }}>
              Recent Closes
            </div>
            <div style={{ flex: 1, overflow: "auto" }}>
              {logs
                .filter(l => l.msg.includes("[SIM SELL]") || l.msg.includes("[SELL]"))
                .slice(-30).reverse()
                .map(entry => {
                  const isWin = entry.type === "success";
                  const isRug = entry.type === "warn";
                  const color = isRug ? C.amber : isWin ? C.green : C.red;
                  return (
                    <div key={entry.id} style={{ padding: "8px 14px", borderBottom: `1px solid ${C.border}`, animation: "slide-in 0.2s ease" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                        <span style={{ fontFamily: C.mono, fontSize: 11, color: C.textDim }}>{fmtTime(entry.time)}</span>
                        <Tag color={color}>{isRug ? "RUG" : isWin ? "WIN" : "LOSS"}</Tag>
                      </div>
                      <div style={{ fontFamily: C.mono, fontSize: 11, color: C.muted, lineHeight: 1.5 }}>
                        {entry.msg.replace("[SIM SELL] ", "").replace("[SELL] ", "")}
                      </div>
                    </div>
                  );
                })}
              {!logs.some(l => l.msg.includes("SELL")) && (
                <div style={{ padding: "30px 14px", textAlign: "center", color: C.muted, fontFamily: C.mono, fontSize: 11 }}>
                  No closed trades yet
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
