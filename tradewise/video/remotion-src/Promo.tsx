import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import "@fontsource/playfair-display/600-italic.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import XW from "./data/xau_win.json";

/* ---------- tokens ---------- */
const INK = "#0b0b0b";
const CARD = "#131519";
const WHITE = "#f5f5f5";
const MUTED = "#8a8f98";
const PURPLE = "#b15cff";
const GREEN = "#16c784";
const RED = "#ea3943";
const HEAD = "'Be Vietnam Pro', Inter, sans-serif";
const SERIF = "'Playfair Display', serif";
const MONO = "'JetBrains Mono', monospace";
const NUM: React.CSSProperties = { fontVariantNumeric: "lining-nums tabular-nums" };

/* scene timing (frames @30fps) */
const S = {
  hook: [0, 96],
  chart: [96, 246],
  prob: [246, 381],
  site: [381, 546],
  feat: [546, 651],
  cta: [651, 780],
} as const;
export const PROMO_FRAMES = 780;
const CUTS = [S.chart[0], S.prob[0], S.site[0], S.feat[0], S.cta[0]];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const io = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: ease });

/* ---------- shared background ---------- */
const Background: React.FC = () => {
  const f = useCurrentFrame();
  const candles = React.useMemo(
    () =>
      new Array(26).fill(0).map((_, i) => ({
        x: random("cx" + i) * 1080,
        h: 60 + random("ch" + i) * 220,
        speed: 2 + random("cs" + i) * 6,
        up: random("cu" + i) > 0.45,
        y0: random("cy" + i) * 2400,
        w: 10 + random("cw" + i) * 14,
      })),
    []
  );
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      {/* perspective grid floor */}
      <div
        style={{
          position: "absolute",
          left: -600,
          right: -600,
          bottom: -200,
          height: 1300,
          transform: "perspective(700px) rotateX(68deg)",
          transformOrigin: "50% 100%",
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.09) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.09) 2px,transparent 2px)",
          backgroundSize: "90px 90px",
          backgroundPosition: `0px ${(f * 6) % 90}px`,
          maskImage: "linear-gradient(transparent, #000 60%)",
          WebkitMaskImage: "linear-gradient(transparent, #000 60%)",
        }}
      />
      {/* drifting candles */}
      {candles.map((c, i) => {
        const y = ((c.y0 - f * c.speed) % 2400 + 2400) % 2400 - 300;
        const col = c.up ? GREEN : RED;
        return (
          <div key={i} style={{ position: "absolute", left: c.x, top: y, opacity: 0.1 }}>
            <div style={{ position: "absolute", left: c.w / 2 - 1, top: -30, width: 2, height: c.h + 60, background: col }} />
            <div style={{ position: "relative", width: c.w, height: c.h, background: col, borderRadius: 2 }} />
          </div>
        );
      })}
      {/* purple glow drifting */}
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          left: 90 + Math.sin(f / 40) * 160,
          top: 300 + Math.cos(f / 55) * 220,
          background: "radial-gradient(circle, rgba(177,92,255,.22), transparent 65%)",
        }}
      />
      {/* scanlines + vignette */}
      <AbsoluteFill
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,.025) 0 1px, transparent 1px 4px)",
          backgroundPosition: `0 ${f % 4}px`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 45%, transparent 55%, rgba(0,0,0,.85))" }} />
    </AbsoluteFill>
  );
};

/* flash + zoom-blur at each cut */
const CutFlash: React.FC = () => {
  const f = useCurrentFrame();
  let o = 0;
  for (const c of CUTS) {
    const d = f - c;
    if (d >= -3 && d <= 8) o = Math.max(o, d < 0 ? (d + 3) / 3 : 1 - d / 8);
  }
  return <AbsoluteFill style={{ background: "#fff", opacity: o * 0.55, mixBlendMode: "screen", pointerEvents: "none" }} />;
};

const Footer: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 54,
      textAlign: "center",
      fontFamily: "Inter, sans-serif",
      fontSize: 20,
      letterSpacing: 4,
      color: "rgba(245,245,245,.55)",
    }}
  >
    {text}
  </div>
);

/* scene wrapper: zoom in on entry, push out on exit */
const SceneFrame: React.FC<{ dur: number; last?: boolean; children: React.ReactNode }> = ({ dur, last, children }) => {
  const f = useCurrentFrame();
  const inS = interpolate(f, [0, 12], [1.12, 1], { ...clamp, easing: ease });
  const outS = last ? 1 : interpolate(f, [dur - 10, dur], [1, 0.9], { ...clamp, easing: Easing.in(Easing.cubic) });
  const op = last ? interpolate(f, [0, 6], [0, 1], clamp) : interpolate(f, [0, 6, dur - 8, dur], [0, 1, 1, 0], clamp);
  const blur = last ? interpolate(f, [0, 10], [14, 0], clamp) : interpolate(f, [0, 10, dur - 8, dur], [14, 0, 0, 12], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${inS * outS})`, opacity: op, filter: `blur(${blur}px)` }}>{children}</AbsoluteFill>
  );
};

/* glitch text: RGB split jitter */
const Glitch: React.FC<{ children: string; size: number; f: number; strength: number; style?: React.CSSProperties }> = ({
  children,
  size,
  f,
  strength,
  style,
}) => {
  const j = (k: string) => (random(k + Math.floor(f / 2)) - 0.5) * strength;
  const base: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    fontFamily: HEAD,
    fontWeight: 800,
    fontSize: size,
    letterSpacing: -size * 0.05,
    lineHeight: 1,
    whiteSpace: "nowrap",
  };
  return (
    <div style={{ position: "relative", height: size * 1.05, ...style }}>
      <div style={{ ...base, color: "#ff2bd6", transform: `translate(${j("a")}px,${j("b") / 2}px)`, mixBlendMode: "screen", opacity: 0.8 }}>{children}</div>
      <div style={{ ...base, color: "#2bf0ff", transform: `translate(${j("c")}px,${j("d") / 2}px)`, mixBlendMode: "screen", opacity: 0.8 }}>{children}</div>
      <div style={{ ...base, color: WHITE, transform: `translate(${j("e") / 3}px,0)` }}>{children}</div>
    </div>
  );
};

/* ---------- scene 1: hook ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const glitchOut = io(f, 30, 38);
  const str = interpolate(f, [0, 8, 24, 30], [60, 18, 10, 70], clamp);
  const l1 = spring({ frame: f - 36, fps, config: { damping: 14 } });
  const l2 = spring({ frame: f - 44, fps, config: { damping: 11, mass: 0.8 } });
  const l3 = spring({ frame: f - 56, fps, config: { damping: 14 } });
  const word = "probability";
  const ticker = "NQ 21,584.25 ▲0.42%   XAUUSD 2,647.92 ▼0.08%   BTC 68,070 ▲1.12%   ES 5,894.98 ▲0.21%   EURUSD 1.0881 ▼0.03%   ";
  return (
    <AbsoluteFill>
      {/* ticker tape */}
      <div
        style={{
          position: "absolute",
          top: 140,
          left: 0,
          right: 0,
          height: 64,
          borderTop: "1px solid rgba(255,255,255,.12)",
          borderBottom: "1px solid rgba(255,255,255,.12)",
          overflow: "hidden",
          background: "rgba(19,21,25,.7)",
        }}
      >
        <div style={{ whiteSpace: "nowrap", fontFamily: MONO, fontSize: 28, color: WHITE, lineHeight: "64px", transform: `translateX(${-f * 9}px)`, ...NUM }}>
          {(ticker + ticker + ticker).split("   ").map((t, i) => (
            <span key={i} style={{ marginRight: 48, color: t.includes("▲") ? GREEN : t.includes("▼") ? RED : WHITE }}>
              {t}
            </span>
          ))}
        </div>
      </div>
      {/* glitch opener */}
      <div style={{ position: "absolute", left: 80, top: 640, opacity: 1 - glitchOut, transform: `scale(${1 + glitchOut * 0.4})` }}>
        <Glitch size={150} f={f} strength={str}>STOP</Glitch>
        <Glitch size={150} f={f + 7} strength={str}>GUESSING.</Glitch>
      </div>
      {/* headline */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 560 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 132, letterSpacing: -7, color: WHITE, lineHeight: 1.02, opacity: l1, transform: `translateX(${(1 - l1) * -300}px)` }}>
          Trade with
        </div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 150, color: PURPLE, lineHeight: 1.1, textShadow: `0 0 ${30 + Math.sin(f / 4) * 12}px rgba(177,92,255,.8)` }}>
          {word.split("").map((ch, i) => {
            const s = spring({ frame: f - 44 - i * 1.6, fps, config: { damping: 10 } });
            return (
              <span key={i} style={{ display: "inline-block", opacity: s, transform: `translateY(${(1 - s) * 80}px) rotate(${(1 - s) * 25}deg)` }}>
                {ch}
              </span>
            );
          })}
          <span style={{ color: WHITE, opacity: l2 }}>,</span>
        </div>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 132, letterSpacing: -7, color: WHITE, lineHeight: 1.02, opacity: l3, transform: `translateY(${(1 - l3) * 120}px)` }}>
          not emotion.
        </div>
        <div style={{ marginTop: 50, width: io(f, 62, 86) * 520, height: 6, borderRadius: 3, background: PURPLE, boxShadow: "0 0 24px rgba(177,92,255,.9)" }} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- scene 2: real chart replay ---------- */
type Bar = { t: string; o: number; h: number; l: number; c: number; v: number };
const BARS: Bar[] = (XW.bars as (string | number)[][]).map((b) => ({ t: b[0] as string, o: +b[1], h: +b[2], l: +b[3], c: +b[4], v: +b[5] }));
const E = XW.e as number;
const ENTRY = BARS[E].c;
const SL = Math.round((Math.min(...BARS.slice(E - 4, E + 1).map((b) => b.l)) - 1) * 100) / 100;
const RISK = ENTRY - SL;
const TP = Math.round((ENTRY + 2.5 * RISK) * 100) / 100;
const OZ = 250 / RISK;
const HIT = BARS.findIndex((b, i) => i > E && b.h >= TP);
const fmt = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ChartScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shownF = interpolate(f, [10, 118], [8, BARS.length - 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const shown = Math.floor(shownF);
  const W = 920;
  const H = 860;
  const AX = 120;
  const cw = W - AX;
  const lo = Math.min(SL, ...BARS.map((b) => b.l)) - 2;
  const hi = Math.max(TP, ...BARS.map((b) => b.h)) + 2;
  const y = (v: number) => 20 + ((hi - v) / (hi - lo)) * (H - 170);
  const bw = cw / (BARS.length + 2);
  const x = (i: number) => i * bw + bw / 2;
  const vmax = Math.max(...BARS.map((b) => b.v));
  const L = BARS[shown];
  const hitNow = HIT > 0 && shown >= HIT;
  const pnl = shown < E ? 0 : ((hitNow ? TP : L.c) - ENTRY) * OZ;
  const hitF = HIT > 0 ? 10 + ((HIT - 8) / (BARS.length - 9)) * 108 : 9999;
  const stamp = spring({ frame: f - hitF - 2, fps, config: { damping: 9 } });
  const shake = hitNow ? Math.sin(f * 2.2) * Math.max(0, 10 - (f - hitF)) : 0;
  const tilt = interpolate(f, [0, 140], [14, 4], clamp);
  const camX = interpolate(shownF, [8, BARS.length - 1], [120, -40]);
  const head = spring({ frame: f, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, right: 80, top: 150, transform: `translateY(${(1 - head) * -80}px)`, opacity: head }}>
        <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 6, color: PURPLE }}>REPLAY LAB</div>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 104, letterSpacing: -5, color: WHITE, lineHeight: 1.02, marginTop: 14 }}>
          Replay real
          <br />
          markets.
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 520,
          width: W,
          height: H + 90,
          transform: `perspective(1800px) rotateX(${tilt}deg) translateX(${shake}px)`,
          transformOrigin: "50% 0%",
          borderRadius: 26,
          background: CARD,
          border: "1px solid rgba(255,255,255,.12)",
          boxShadow: "0 40px 120px rgba(0,0,0,.9), 0 0 80px rgba(177,92,255,.18)",
          overflow: "hidden",
        }}
      >
        <div style={{ height: 90, display: "flex", alignItems: "center", gap: 22, padding: "0 30px", borderBottom: "1px solid rgba(255,255,255,.08)", fontFamily: MONO, fontSize: 26, color: MUTED, ...NUM }}>
          <span style={{ color: WHITE, fontWeight: 700, fontFamily: HEAD, fontSize: 32 }}>XAUUSD</span>
          <span style={{ padding: "4px 12px", borderRadius: 8, background: "rgba(255,255,255,.07)", color: WHITE }}>15m</span>
          <span>
            C <b style={{ color: L.c >= L.o ? GREEN : RED }}>{fmt(L.c)}</b>
          </span>
          <span style={{ marginLeft: "auto", color: PURPLE }}>● REPLAY</span>
        </div>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
          <g transform={`translate(${camX * 0},0)`}>
            {[0, 1, 2, 3, 4, 5].map((k) => {
              const v = lo + ((hi - lo) * k) / 5;
              return (
                <g key={k}>
                  <line x1={0} x2={cw} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,.06)" />
                  <text x={cw + 12} y={y(v) + 8} fill={MUTED} fontFamily="JetBrains Mono" fontSize={20}>
                    {fmt(v)}
                  </text>
                </g>
              );
            })}
            {shown >= E && (
              <g opacity={io(f, (E - 8) / (BARS.length - 9) * 108 + 10, (E - 8) / (BARS.length - 9) * 108 + 22)}>
                <rect x={x(E) - bw / 2} y={y(TP)} width={cw - x(E)} height={y(ENTRY) - y(TP)} fill={GREEN} opacity={0.17} />
                <rect x={x(E) - bw / 2} y={y(ENTRY)} width={cw - x(E)} height={y(SL) - y(ENTRY)} fill={RED} opacity={0.17} />
                <line x1={x(E) - bw / 2} x2={cw} y1={y(ENTRY)} y2={y(ENTRY)} stroke={WHITE} strokeWidth={2} />
                <text x={cw - 14} y={y(TP) + 30} textAnchor="end" fill={GREEN} fontFamily="Be Vietnam Pro" fontWeight={700} fontSize={26}>
                  Target {fmt(TP)} · 2.5R
                </text>
                <text x={cw - 14} y={y(SL) - 12} textAnchor="end" fill={RED} fontFamily="Be Vietnam Pro" fontWeight={700} fontSize={26}>
                  Stop {fmt(SL)}
                </text>
              </g>
            )}
            {BARS.slice(0, shown + 1).map((b, i) => {
              const up = b.c >= b.o;
              const col = up ? GREEN : RED;
              const grow = i === shown ? shownF - shown : 1;
              const yo = y(b.o);
              const yc = y(b.o + (b.c - b.o) * Math.min(1, grow + 0.2));
              return (
                <g key={i}>
                  <rect x={x(i) - bw * 0.36} y={H - 30 - (b.v / vmax) * 90} width={bw * 0.72} height={(b.v / vmax) * 90} fill={col} opacity={0.3} />
                  <line x1={x(i)} x2={x(i)} y1={y(b.h)} y2={y(b.l)} stroke={col} strokeWidth={2} />
                  <rect x={x(i) - bw * 0.36} y={Math.min(yo, yc)} width={bw * 0.72} height={Math.max(2, Math.abs(yc - yo))} fill={col} />
                </g>
              );
            })}
            <line x1={0} x2={cw} y1={y(L.c)} y2={y(L.c)} stroke={L.c >= L.o ? GREEN : RED} strokeDasharray="4 6" />
            <rect x={cw} y={y(L.c) - 18} width={AX} height={36} rx={4} fill={L.c >= L.o ? GREEN : RED} />
            <text x={cw + AX / 2} y={y(L.c) + 8} textAnchor="middle" fill="#fff" fontFamily="JetBrains Mono" fontWeight={700} fontSize={21}>
              {fmt(L.c)}
            </text>
          </g>
        </svg>
        {/* position card */}
        <div style={{ position: "absolute", left: 26, top: 118, padding: "18px 24px", borderRadius: 18, background: "rgba(11,11,11,.85)", border: "1px solid rgba(255,255,255,.12)" }}>
          <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 24, color: GREEN, letterSpacing: 1 }}>LONG · 0.26 lot</div>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 64, letterSpacing: -2, color: shown < E ? MUTED : pnl >= 0 ? GREEN : RED, ...NUM }}>
            {shown < E ? "—" : `${pnl >= 0 ? "+" : "−"}$${Math.abs(pnl).toFixed(0)}`}
          </div>
          <div style={{ fontFamily: MONO, fontSize: 20, color: MUTED }}>{shown < E ? "waiting for entry" : hitNow ? "closed at target" : `${((L.c - ENTRY) / RISK).toFixed(2)}R open`}</div>
        </div>
        {/* target hit stamp */}
        {hitNow && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 300,
              transform: `translateX(-50%) scale(${0.4 + stamp * 0.6}) rotate(${(1 - stamp) * -12 - 4}deg)`,
              padding: "22px 40px",
              borderRadius: 999,
              background: GREEN,
              color: "#04140d",
              fontFamily: HEAD,
              fontWeight: 800,
              fontSize: 46,
              whiteSpace: "nowrap",
              boxShadow: "0 0 60px rgba(22,199,132,.8)",
              opacity: stamp,
            }}
          >
            TARGET HIT · +2.5R
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1500, fontFamily: MONO, fontSize: 24, color: MUTED, lineHeight: 1.5, opacity: io(f, 20, 40) }}>
        Real XAUUSD 15m data · 15 Jun 2023
        <br />
        Example position · 1% risk on a $25,000 account
      </div>
    </AbsoluteFill>
  );
};

/* ---------- scene 3: probability engine ---------- */
const MC = (() => {
  const paths: number[][] = [];
  for (let p = 0; p < 34; p++) {
    let eq = 0;
    const path = [0];
    for (let t = 0; t < 50; t++) {
      eq += random(`mc${p}-${t}`) < 0.62 ? 2 : -1;
      path.push(eq);
    }
    paths.push(path);
  }
  return paths;
})();

const ProbScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(f, [16, 70], [45, 62], { ...clamp, easing: ease });
  const R = 260;
  const circ = 2 * Math.PI * R;
  const chips = ["Liquidity sweep ×1.45", "HTF bias ×1.30", "Kill zone ×1.20", "FVG retest ×1.15"];
  const ev = 0.62 * 2 - 0.38;
  const evText = "EV = 0.62 × 2R − 0.38";
  const typed = Math.floor(io(f, 60, 92) * evText.length);
  const mcP = io(f, 70, 128);
  const MW = 920;
  const MH = 360;
  const mmin = Math.min(...MC.flat());
  const mmax = Math.max(...MC.flat());
  const head = spring({ frame: f, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, top: 150, opacity: head, transform: `translateY(${(1 - head) * -80}px)` }}>
        <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 6, color: PURPLE }}>PROBABILITY ENGINE</div>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 104, letterSpacing: -5, color: WHITE, lineHeight: 1.02, marginTop: 14 }}>
          Know your
          <br />
          <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, color: PURPLE, letterSpacing: -2, textShadow: "0 0 30px rgba(177,92,255,.7)" }}>odds</span> first.
        </div>
      </div>
      {/* gauge */}
      <div style={{ position: "absolute", left: 540 - R - 30, top: 520, width: 2 * R + 60, height: 2 * R + 60, transform: `rotate(${(1 - head) * -40}deg)` }}>
        <svg width={2 * R + 60} height={2 * R + 60}>
          <g transform={`translate(${R + 30},${R + 30}) rotate(-90)`}>
            <circle r={R} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={26} />
            <circle r={R} fill="none" stroke={PURPLE} strokeWidth={26} strokeLinecap="round" strokeDasharray={`${(circ * p) / 100} ${circ}`} style={{ filter: "drop-shadow(0 0 16px rgba(177,92,255,.9))" }} />
            {new Array(60).fill(0).map((_, i) => {
              const a = (i / 60) * Math.PI * 2;
              return <line key={i} x1={Math.cos(a) * (R - 40)} y1={Math.sin(a) * (R - 40)} x2={Math.cos(a) * (R - 52)} y2={Math.sin(a) * (R - 52)} stroke={i / 60 < p / 100 ? WHITE : "rgba(255,255,255,.15)"} strokeWidth={3} />;
            })}
          </g>
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 170, color: WHITE, letterSpacing: -8, ...NUM }}>{p.toFixed(0)}%</div>
          <div style={{ fontFamily: MONO, fontSize: 24, color: MUTED, letterSpacing: 3 }}>WIN PROBABILITY</div>
        </div>
      </div>
      {/* factor chips flying in */}
      {chips.map((c, i) => {
        const s = spring({ frame: f - 10 - i * 8, fps, config: { damping: 12 } });
        const side = i % 2 ? 1 : -1;
        return (
          <div
            key={c}
            style={{
              position: "absolute",
              top: 540 + i * 140,
              left: side < 0 ? 40 : undefined,
              right: side > 0 ? 40 : undefined,
              transform: `translateX(${(1 - s) * side * 500}px) rotate(${(1 - s) * side * 10}deg)`,
              opacity: s,
              padding: "14px 22px",
              borderRadius: 999,
              background: "rgba(19,21,25,.9)",
              border: `1px solid ${i === 0 ? PURPLE : "rgba(255,255,255,.18)"}`,
              boxShadow: i === 0 ? "0 0 26px rgba(177,92,255,.6)" : "none",
              fontFamily: HEAD,
              fontWeight: 700,
              fontSize: 26,
              color: WHITE,
            }}
          >
            ✓ {c}
          </div>
        );
      })}
      {/* EV formula */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 1150, fontFamily: MONO, fontSize: 40, color: WHITE, ...NUM }}>
        {evText.slice(0, typed)}
        <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: PURPLE }}>▍</span>
        {f > 92 && (
          <span style={{ marginLeft: 16, color: GREEN, fontWeight: 700, textShadow: "0 0 20px rgba(22,199,132,.7)" }}>
            = +{ev.toFixed(2)}R
          </span>
        )}
      </div>
      {/* monte carlo fan */}
      <div style={{ position: "absolute", left: 80, top: 1250, width: MW, height: MH, borderRadius: 22, background: "rgba(19,21,25,.85)", border: "1px solid rgba(255,255,255,.1)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 24, top: 16, fontFamily: MONO, fontSize: 20, color: MUTED, letterSpacing: 2 }}>MONTE CARLO · 34 RUNS × 50 TRADES</div>
        <svg width={MW} height={MH}>
          {MC.map((path, k) => {
            const n = Math.max(1, Math.floor(mcP * 50));
            const d = path
              .slice(0, n + 1)
              .map((v, t) => `${t ? "L" : "M"}${(t / 50) * (MW - 40) + 20} ${MH - 20 - ((v - mmin) / (mmax - mmin)) * (MH - 70)}`)
              .join("");
            return <path key={k} d={d} fill="none" stroke={path[n] >= 0 ? GREEN : RED} strokeOpacity={0.45} strokeWidth={2} />;
          })}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- scene 4: the real website ---------- */
const Phone: React.FC<{ f: number }> = ({ f }) => {
  const scroll = interpolate(f, [8, 160], [150, 7600], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 540 - 205, top: 560, width: 410, height: 850, borderRadius: 64, background: "#000", padding: 16, boxShadow: "0 0 0 3px #2a2d33, 0 50px 120px rgba(0,0,0,.9), 0 0 90px rgba(177,92,255,.35)" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 50, overflow: "hidden", background: INK }}>
        <Img src={staticFile("shots/m_home_long.jpg")} style={{ position: "absolute", left: 0, top: -scroll * (378 / 780), width: 378 }} />
        <div style={{ position: "absolute", left: "50%", top: 12, width: 120, height: 32, marginLeft: -60, borderRadius: 20, background: "#000" }} />
      </div>
    </div>
  );
};

const SHOTS = [
  { src: "d_shop.jpg", label: "Shop · real-chart toolkit" },
  { src: "d_home_game.jpg", label: "Guess-the-candle game" },
  { src: "d_academy.jpg", label: "Academy · 5 levels" },
  { src: "d_tools.jpg", label: "9 free trading tools" },
  { src: "d_backtest.jpg", label: "Backtest · Replay Lab" },
  { src: "d_home_builder.jpg", label: "Probability builder" },
];

const ShotCard: React.FC<{ src: string; w: number; crop?: number }> = ({ src, w, crop = 120 }) => {
  const h = (w * 900) / 1440;
  return (
    <div style={{ width: w, height: h - (crop * w) / 1440, borderRadius: 18, overflow: "hidden", border: "1px solid rgba(255,255,255,.16)", boxShadow: "0 30px 80px rgba(0,0,0,.85)" }}>
      <Img src={staticFile("shots/" + src)} style={{ width: w, marginTop: -(crop * w) / 1440, display: "block" }} />
    </div>
  );
};

const SiteScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const head = spring({ frame: f, fps, config: { damping: 14 } });
  const ph = spring({ frame: f - 4, fps, config: { damping: 13 } });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, top: 150, opacity: head, transform: `translateY(${(1 - head) * -80}px)` }}>
        <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 6, color: PURPLE }}>ONE PLATFORM</div>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 100, letterSpacing: -5, color: WHITE, lineHeight: 1.02, marginTop: 14 }}>
          Learn. Test.
          <br />
          Measure.
        </div>
      </div>
      {/* orbiting screenshots */}
      <AbsoluteFill style={{ perspective: 1600 }}>
        {SHOTS.map((s, i) => {
          const a = (i / SHOTS.length) * Math.PI * 2 + f / 38;
          const z = Math.cos(a);
          const xx = Math.sin(a) * 430;
          const yy = 980 + Math.sin(a * 2 + i) * 60 - 120 + (i % 2) * 140;
          const enter = spring({ frame: f - 6 - i * 4, fps, config: { damping: 14 } });
          return (
            <div
              key={s.src}
              style={{
                position: "absolute",
                left: 540 - 260 + xx,
                top: yy - 160,
                transform: `translateZ(${z * 260}px) rotateY(${-Math.sin(a) * 38}deg) scale(${enter})`,
                zIndex: Math.round(z * 10) + 10,
                opacity: interpolate(z, [-1, 1], [0.35, 1]) * enter,
                filter: `blur(${interpolate(z, [-1, 0.2], [5, 0], clamp)}px)`,
              }}
            >
              <ShotCard src={s.src} w={520} />
              <div style={{ marginTop: 10, fontFamily: HEAD, fontWeight: 700, fontSize: 24, color: WHITE, textAlign: "center" }}>{s.label}</div>
            </div>
          );
        })}
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, zIndex: 30, transform: `translateY(${(1 - ph) * 900}px) rotate(${(1 - ph) * 12}deg)` }}>
        <Phone f={f} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- scene 5: feature burst ---------- */
const FEATS = [
  { k: "01", t: "Backtest", s: "Bar-by-bar replay, free", img: "d_backtest.jpg" },
  { k: "02", t: "9 free tools", s: "Size, R:R, streak odds", img: "d_tools.jpg" },
  { k: "03", t: "Academy", s: "5 levels, risk first", img: "d_academy.jpg" },
  { k: "04", t: "Journal + Toolkit", s: "Measure every trade", img: "d_shop.jpg" },
];
const FeatScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, top: 150, fontFamily: HEAD, fontWeight: 800, fontSize: 96, letterSpacing: -5, color: WHITE, lineHeight: 1.02 }}>
        {"Built for traders.".split(" ").map((w, i) => {
          const s = spring({ frame: f - i * 5, fps, config: { damping: 12 } });
          return (
            <span key={i} style={{ display: "inline-block", marginRight: 24, opacity: s, transform: `translateY(${(1 - s) * 60}px) scale(${0.7 + s * 0.3})` }}>
              {w}
            </span>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 430, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 }}>
        {FEATS.map((c, i) => {
          const s = spring({ frame: f - 10 - i * 7, fps, config: { damping: 11, mass: 0.9 } });
          const glow = 0.4 + 0.6 * Math.abs(Math.sin((f - i * 10) / 12));
          return (
            <div
              key={c.k}
              style={{
                height: 560,
                borderRadius: 28,
                background: CARD,
                border: `1px solid rgba(255,255,255,${0.1 + glow * 0.25})`,
                boxShadow: `0 0 ${30 * glow}px rgba(255,255,255,${0.12 * glow})`,
                overflow: "hidden",
                transform: `perspective(1200px) rotateY(${(1 - s) * (i % 2 ? 70 : -70)}deg) translateY(${(1 - s) * 200}px)`,
                opacity: s,
              }}
            >
              <div style={{ height: 300, overflow: "hidden", position: "relative" }}>
                <Img src={staticFile("shots/" + c.img)} style={{ width: 760, marginLeft: -60 - (f * 0.8) % 60, marginTop: -110 + Math.sin(f / 20 + i) * 10 }} />
                <AbsoluteFill style={{ background: "linear-gradient(transparent 40%, #131519)" }} />
              </div>
              <div style={{ padding: "18px 28px" }}>
                <div style={{ fontFamily: MONO, fontSize: 22, color: PURPLE, letterSpacing: 3 }}>{c.k}</div>
                <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 48, color: WHITE, letterSpacing: -2, marginTop: 6 }}>{c.t}</div>
                <div style={{ fontFamily: "Inter", fontSize: 28, color: MUTED, marginTop: 8 }}>{c.s}</div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- scene 6: CTA + brand ---------- */
const Logo: React.FC<{ s: number }> = ({ s }) => (
  <svg width={110} height={110} viewBox="0 0 40 40" style={{ transform: `scale(${s})` }}>
    {[
      [8, 14, 18],
      [18, 6, 28],
      [28, 10, 22],
    ].map(([x, y1, h], i) => (
      <g key={i}>
        <rect x={x - 3} y={y1} width={6} height={h} rx={1} fill={i === 1 ? PURPLE : WHITE} />
      </g>
    ))}
  </svg>
);

const CtaScene: React.FC<{ url: string }> = ({ url }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: f, fps, config: { damping: 13 } });
  const b = spring({ frame: f - 14, fps, config: { damping: 12 } });
  const c = spring({ frame: f - 46, fps, config: { damping: 14 } });
  const sweep = interpolate((f - 20) % 50, [0, 50], [-120, 220]);
  const letters = "TRADEWISE".split("");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, right: 80, top: 330, textAlign: "center" }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 112, letterSpacing: -6, color: WHITE, lineHeight: 1.02, opacity: a, transform: `scale(${0.8 + a * 0.2})` }}>
          Your edge,
        </div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 132, color: PURPLE, lineHeight: 1.1, opacity: b, transform: `translateY(${(1 - b) * 60}px)`, textShadow: "0 0 40px rgba(177,92,255,.85)" }}>
          measured.
        </div>
      </div>
      {/* url pill with light sweep */}
      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          top: 800,
          height: 130,
          borderRadius: 999,
          background: WHITE,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${b})`,
          boxShadow: `0 0 ${50 + Math.sin(f / 5) * 20}px rgba(255,255,255,.5)`,
        }}
      >
        <span style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 56, color: INK, letterSpacing: -1.5 }}>{url}</span>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sweep}%`, width: 120, background: "linear-gradient(90deg, transparent, rgba(177,92,255,.45), transparent)", transform: "skewX(-20deg)" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 970, textAlign: "center", fontFamily: HEAD, fontWeight: 700, fontSize: 40, color: WHITE, opacity: io(f, 26, 40) }}>
        Free backtest · 9 free tools · Academy
      </div>
      {/* brand lockup */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1210, display: "flex", flexDirection: "column", alignItems: "center", gap: 24, opacity: c }}>
        <Logo s={c} />
        <div style={{ display: "flex", gap: 4 }}>
          {letters.map((l, i) => {
            const s = spring({ frame: f - 50 - i * 2.5, fps, config: { damping: 12 } });
            return (
              <span key={i} style={{ display: "inline-block", fontFamily: HEAD, fontWeight: 700, fontSize: 84, letterSpacing: 18, color: WHITE, opacity: s, transform: `translateY(${(1 - s) * 50}px)` }}>
                {l}
              </span>
            );
          })}
        </div>
        <div style={{ width: io(f, 62, 92) * 640, height: 4, background: PURPLE, borderRadius: 2, boxShadow: "0 0 22px rgba(177,92,255,.9)" }} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- main ---------- */
export const Promo: React.FC<{ url: string; footer: string }> = ({ url, footer }) => {
  const seq = (k: keyof typeof S, el: React.ReactNode) => (
    <Sequence from={S[k][0]} durationInFrames={S[k][1] - S[k][0]} key={k}>
      <SceneFrame dur={S[k][1] - S[k][0]} last={k === "cta"}>{el}</SceneFrame>
    </Sequence>
  );
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Background />
      {seq("hook", <Hook />)}
      {seq("chart", <ChartScene />)}
      {seq("prob", <ProbScene />)}
      {seq("site", <SiteScene />)}
      {seq("feat", <FeatScene />)}
      {seq("cta", <CtaScene url={url} />)}
      <CutFlash />
      <Footer text={footer} />
    </AbsoluteFill>
  );
};
