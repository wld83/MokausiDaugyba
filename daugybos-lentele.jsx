import { useState, useCallback, useRef, useEffect } from "react";

/* ── Theme definitions ── */
const THEMES = [
  { id: "pink",     name: "Rožinė",       bg: "linear-gradient(135deg, #fdf2f8 0%, #fce7f3 30%, #e9d5ff 60%, #f0abfc 100%)", accent1: "#f472b6", accent2: "#c084fc", text: "#4a1942", card: "rgba(255,255,255,0.7)", cardBorder: "rgba(192,132,252,0.2)", btn: "rgba(255,255,255,0.6)", btnText: "#7c3aed", dot: "#f9a8d4" },
  { id: "dark",     name: "Tamsus",        bg: "linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)", accent1: "#f9d423", accent2: "#ff4e50", text: "#ffffff", card: "rgba(255,255,255,0.07)", cardBorder: "rgba(255,255,255,0.1)", btn: "rgba(255,255,255,0.1)", btnText: "#fff", dot: "#f9d423" },
  { id: "lavender", name: "Levandų",       bg: "linear-gradient(135deg, #f5f3ff 0%, #ede9fe 30%, #ddd6fe 60%, #c4b5fd 100%)", accent1: "#8b5cf6", accent2: "#a78bfa", text: "#3b0764", card: "rgba(255,255,255,0.7)", cardBorder: "rgba(139,92,246,0.2)", btn: "rgba(255,255,255,0.6)", btnText: "#7c3aed", dot: "#c4b5fd" },
  { id: "mint",     name: "Mėtų",         bg: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 30%, #a7f3d0 60%, #6ee7b7 100%)", accent1: "#10b981", accent2: "#34d399", text: "#064e3b", card: "rgba(255,255,255,0.7)", cardBorder: "rgba(16,185,129,0.2)", btn: "rgba(255,255,255,0.6)", btnText: "#059669", dot: "#6ee7b7" },
  { id: "peach",    name: "Persikinė",     bg: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 30%, #fed7aa 60%, #fdba74 100%)", accent1: "#f97316", accent2: "#fb923c", text: "#7c2d12", card: "rgba(255,255,255,0.7)", cardBorder: "rgba(249,115,22,0.2)", btn: "rgba(255,255,255,0.6)", btnText: "#c2410c", dot: "#fdba74" },
  { id: "sky",      name: "Dangaus",       bg: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 30%, #bae6fd 60%, #7dd3fc 100%)", accent1: "#0ea5e9", accent2: "#38bdf8", text: "#0c4a6e", card: "rgba(255,255,255,0.7)", cardBorder: "rgba(14,165,233,0.2)", btn: "rgba(255,255,255,0.6)", btnText: "#0284c7", dot: "#7dd3fc" },
  { id: "rose",     name: "Rožių",         bg: "linear-gradient(135deg, #fff1f2 0%, #ffe4e6 30%, #fecdd3 60%, #fda4af 100%)", accent1: "#f43f5e", accent2: "#fb7185", text: "#881337", card: "rgba(255,255,255,0.7)", cardBorder: "rgba(244,63,94,0.2)", btn: "rgba(255,255,255,0.6)", btnText: "#e11d48", dot: "#fda4af" },
  { id: "lemon",    name: "Citrinų",       bg: "linear-gradient(135deg, #fefce8 0%, #fef9c3 30%, #fef08a 60%, #fde047 100%)", accent1: "#eab308", accent2: "#facc15", text: "#713f12", card: "rgba(255,255,255,0.7)", cardBorder: "rgba(234,179,8,0.2)", btn: "rgba(255,255,255,0.6)", btnText: "#a16207", dot: "#fde047" },
  { id: "lilac",    name: "Alyvinė",       bg: "linear-gradient(135deg, #fdf4ff 0%, #fae8ff 30%, #f0abfc 60%, #e879f9 100%)", accent1: "#d946ef", accent2: "#e879f9", text: "#701a75", card: "rgba(255,255,255,0.7)", cardBorder: "rgba(217,70,239,0.2)", btn: "rgba(255,255,255,0.6)", btnText: "#a21caf", dot: "#f0abfc" },
  { id: "coral",    name: "Koralų",        bg: "linear-gradient(135deg, #fef2f2 0%, #fee2e2 30%, #fecaca 60%, #fca5a5 100%)", accent1: "#ef4444", accent2: "#f87171", text: "#7f1d1d", card: "rgba(255,255,255,0.7)", cardBorder: "rgba(239,68,68,0.2)", btn: "rgba(255,255,255,0.6)", btnText: "#dc2626", dot: "#fca5a5" },
];

const generateQuestion = (selected) => {
  const nums = selected.length > 0 ? selected : Array.from({ length: 11 }, (_, i) => i);
  const a = nums[Math.floor(Math.random() * nums.length)];
  const b = Math.floor(Math.random() * 11);
  return Math.random() > 0.5
    ? { a, b, answer: a * b }
    : { a: b, b: a, answer: b * a };
};

/* ── Fireworks Canvas ── */
function Fireworks({ onDone, autoHide = false, theme }) {
  const canvasRef = useRef(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (hidden) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const particles = [];
    const colors = ["#ff69b4", "#ff85c8", "#c084fc", "#f472b6", "#fb7185", "#f9a8d4", "#a78bfa", "#fbbf24", "#38bdf8", "#34d399"];
    let animId;
    let startTime = Date.now();
    let cancelled = false;

    const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    window.addEventListener("resize", resize);

    function burst(x, y) {
      const count = 40 + Math.random() * 30;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 5;
        particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, decay: 0.008 + Math.random() * 0.012, color: colors[Math.floor(Math.random() * colors.length)], size: 2 + Math.random() * 3 });
      }
    }

    const launchTimes = [0, 400, 800, 1200, 1800, 2400, 3000];
    const timeouts = launchTimes.map((t) =>
      setTimeout(() => {
        if (cancelled) return;
        burst(w * (0.15 + Math.random() * 0.7), h * (0.15 + Math.random() * 0.45));
        burst(w * (0.15 + Math.random() * 0.7), h * (0.15 + Math.random() * 0.45));
      }, t)
    );

    function animate() {
      if (cancelled) return;
      ctx.clearRect(0, 0, w, h);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.vx *= 0.99; p.life -= p.decay;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(p.x - p.vx * 2, p.y - p.vy * 2, p.size * p.life * 0.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (Date.now() - startTime > 5000 && particles.length === 0) {
        cancelAnimationFrame(animId);
        if (autoHide) setHidden(true);
        if (onDone) onDone();
        return;
      }
      animId = requestAnimationFrame(animate);
    }
    animate();
    return () => { cancelled = true; cancelAnimationFrame(animId); timeouts.forEach(clearTimeout); window.removeEventListener("resize", resize); };
  }, [onDone, autoHide, hidden]);

  if (hidden) return null;
  return <canvas ref={canvasRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 1000, pointerEvents: "none" }} />;
}

/* ── Celebration Overlay (10 streak) ── */
function Celebration({ onDone, theme }) {
  const [visible, setVisible] = useState(true);
  const handleDone = useCallback(() => { setVisible(false); onDone(); }, [onDone]);
  if (!visible) return null;
  const t = theme;
  return (
    <>
      <Fireworks onDone={handleDone} theme={theme} />
      <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 1001, pointerEvents: "none" }}>
        <div style={{ animation: "celebPopIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)", textAlign: "center", textShadow: `0 0 40px ${t.accent1}55, 0 4px 20px rgba(0,0,0,0.4)` }}>
          <div style={{ fontSize: 64, marginBottom: 8 }}>🎆🌟🎆</div>
          <div style={{ fontSize: 36, fontWeight: 900, color: t.accent1, textShadow: `0 0 20px ${t.accent1}66` }}>
            10 teisingų atsakymų iš eilės!
          </div>
          <div style={{ fontSize: 44, fontWeight: 900, marginTop: 8, color: t.accent1, textShadow: `0 0 30px ${t.accent1}66` }}>
            Super, Nora! 🏆
          </div>
        </div>
      </div>
    </>
  );
}

/* ── Color Picker ── */
function ColorPicker({ currentThemeId, onSelect, onClose }) {
  return (
    <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(6px)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: 24, padding: "28px 32px", maxWidth: 380, width: "100%", boxShadow: "0 20px 60px rgba(0,0,0,0.2)", animation: "celebPopIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)" }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 28, marginBottom: 4 }}>🎨</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: "#4a1942" }}>Nora, kokia spalva renkiesi?</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {THEMES.map((t) => (
            <button key={t.id} onClick={() => onSelect(t.id)} style={{
              padding: "12px 10px", borderRadius: 14, border: currentThemeId === t.id ? `3px solid ${t.accent1}` : "3px solid transparent",
              background: t.bg, cursor: "pointer", transition: "all 0.2s",
              display: "flex", alignItems: "center", gap: 10,
              boxShadow: currentThemeId === t.id ? `0 0 12px ${t.accent1}44` : "0 2px 8px rgba(0,0,0,0.06)",
            }}
              onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.03)"}
              onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
            >
              <div style={{ width: 28, height: 28, borderRadius: 8, background: `linear-gradient(135deg, ${t.accent1}, ${t.accent2})`, flexShrink: 0, boxShadow: `0 2px 6px ${t.accent1}33` }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{t.name}</span>
              {currentThemeId === t.id && <span style={{ marginLeft: "auto", fontSize: 14 }}>✓</span>}
            </button>
          ))}
        </div>
        <button onClick={onClose} style={{
          marginTop: 16, width: "100%", padding: "10px", borderRadius: 12, border: "none",
          background: "rgba(0,0,0,0.05)", color: "#666", fontSize: 13, fontWeight: 600, cursor: "pointer",
        }}>Uždaryti</button>
      </div>
    </div>
  );
}

/* ── End Test Results Screen ── */
function ResultsScreen({ score, history, bestStreak, onRestart, theme }) {
  const t = theme;
  const wrong = score.total - score.correct;
  const errorPct = score.total > 0 ? (wrong / score.total) * 100 : 0;
  const isPerfect = wrong === 0 && score.total > 0;

  let emoji, message, messageColor, submessage;
  if (isPerfect) {
    emoji = "🏆🌟🏆"; message = "Šaunuolė, Nora!"; submessage = "Moki daugybos lentelę!"; messageColor = "#4ade80";
  } else if (errorPct <= 10) {
    emoji = "👍😊"; message = "Neblogai, Nora!"; submessage = "Bet reikia pasikartoti."; messageColor = "#fbbf24";
  } else {
    emoji = "📚🚫🎮"; message = "Noriukai, greičiau pasimokai daugiau,"; submessage = "jokių Robloxų!"; messageColor = "#fb7185";
  }

  const mistakes = {};
  history.filter((h) => !h.isCorrect).forEach((h) => {
    const key = `${h.a} × ${h.b}`;
    if (!mistakes[key]) mistakes[key] = { correct: h.correct, count: 0 };
    mistakes[key].count++;
  });
  const mistakeList = Object.entries(mistakes).sort((a, b) => b[1].count - a[1].count);

  return (
    <div style={{ minHeight: "100vh", background: t.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', system-ui, sans-serif", padding: 20, color: t.text }}>
      <style>{`@keyframes celebPopIn { 0% { transform: scale(0); opacity: 0; } 60% { transform: scale(1.15); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }`}</style>
      {isPerfect && <Fireworks autoHide={true} theme={theme} />}

      <div style={{ background: t.card, backdropFilter: "blur(20px)", borderRadius: 28, padding: "40px 44px", textAlign: "center", maxWidth: 440, width: "100%", animation: "celebPopIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)", border: `2px solid ${messageColor}55`, boxShadow: `0 8px 40px ${t.accent1}15`, position: "relative", zIndex: 1001 }}>
        <div style={{ fontSize: 56, marginBottom: 12 }}>{emoji}</div>
        <div style={{ fontSize: 28, fontWeight: 900, color: messageColor, marginBottom: 4 }}>{message}</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: messageColor, opacity: 0.85, marginBottom: 28 }}>{submessage}</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 24 }}>
          <div style={{ background: `${t.accent2}18`, borderRadius: 16, padding: "16px 8px" }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: t.accent2 }}>{score.total}</div>
            <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>Iš viso</div>
          </div>
          <div style={{ background: "rgba(74,222,128,0.12)", borderRadius: 16, padding: "16px 8px" }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: "#22c55e" }}>{score.correct}</div>
            <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>Teisingai ✅</div>
          </div>
          <div style={{ background: "rgba(251,113,133,0.12)", borderRadius: 16, padding: "16px 8px" }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: "#fb7185" }}>{wrong}</div>
            <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>Klaidų ❌</div>
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6, opacity: 0.7 }}>
            <span>Tikslumas</span>
            <span>{score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0}%</span>
          </div>
          <div style={{ background: "rgba(0,0,0,0.08)", borderRadius: 10, height: 14, overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: 10, width: `${score.total > 0 ? (score.correct / score.total) * 100 : 0}%`, background: isPerfect ? "linear-gradient(90deg, #4ade80, #22c55e)" : errorPct <= 10 ? "linear-gradient(90deg, #fbbf24, #f59e0b)" : "linear-gradient(90deg, #fb7185, #f43f5e)", transition: "width 1s ease-out" }} />
          </div>
        </div>

        <div style={{ fontSize: 14, opacity: 0.6, marginBottom: 20 }}>
          🔥 Ilgiausia serija: <strong style={{ color: t.accent1 }}>{bestStreak}</strong>
        </div>

        {mistakeList.length > 0 && (
          <div style={{ background: "rgba(251,113,133,0.08)", borderRadius: 14, padding: 16, marginBottom: 24, textAlign: "left" }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 10, color: "#fb7185" }}>📝 Reikia pakartoti:</div>
            {mistakeList.map(([key, val]) => (
              <div key={key} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid rgba(0,0,0,0.05)", fontSize: 14 }}>
                <span>{key} = <strong>{val.correct}</strong></span>
                <span style={{ color: "#fb7185", fontSize: 12 }}>×{val.count}</span>
              </div>
            ))}
          </div>
        )}

        <button onClick={onRestart} style={{
          padding: "14px 36px", fontSize: 16, fontWeight: 700, borderRadius: 16, border: "none", cursor: "pointer",
          background: `linear-gradient(135deg, ${t.accent1}, ${t.accent2})`, color: "#fff", transition: "transform 0.2s",
          boxShadow: `0 4px 15px ${t.accent1}44`,
        }} onMouseEnter={(e) => e.target.style.transform = "scale(1.05)"} onMouseLeave={(e) => e.target.style.transform = "scale(1)"}>
          🔄 Pradėti iš naujo
        </button>
      </div>
    </div>
  );
}

/* ── Main Quiz ── */
export default function DaugybosLentele() {
  const [themeId, setThemeId] = useState("pink");
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [selected, setSelected] = useState([]);
  const [question, setQuestion] = useState(() => generateQuestion([]));
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [history, setHistory] = useState([]);
  const [shakeWrong, setShakeWrong] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [testFinished, setTestFinished] = useState(false);
  const inputRef = useRef(null);
  const timeoutRef = useRef(null);

  const t = THEMES.find((th) => th.id === themeId) || THEMES[0];
  const isDark = themeId === "dark";

  const nextQuestion = useCallback((sel) => {
    setQuestion(generateQuestion(sel ?? selected));
    setInput(""); setFeedback(null);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [selected]);

  const toggleNumber = (n) => {
    setSelected((prev) => { const next = prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]; nextQuestion(next); return next; });
  };
  const selectAll = () => { setSelected([]); nextQuestion([]); };

  const checkAnswer = () => {
    if (input.trim() === "" || feedback !== null) return;
    const userAnswer = parseInt(input);
    const isCorrect = userAnswer === question.answer;
    setFeedback(isCorrect ? "correct" : "wrong");
    setScore((s) => ({ correct: s.correct + (isCorrect ? 1 : 0), total: s.total + 1 }));
    const newStreak = isCorrect ? streak + 1 : 0;
    setStreak(newStreak);
    if (newStreak > bestStreak) setBestStreak(newStreak);
    setHistory((h) => [{ a: question.a, b: question.b, correct: question.answer, given: userAnswer, isCorrect }, ...h.slice(0, 49)]);
    if (!isCorrect) { setShakeWrong(true); setTimeout(() => setShakeWrong(false), 500); }
    if (isCorrect && newStreak === 10) { setShowCelebration(true); if (timeoutRef.current) clearTimeout(timeoutRef.current); return; }
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => nextQuestion(), isCorrect ? 2000 : 3500);
  };

  const handleCelebrationDone = useCallback(() => { setShowCelebration(false); if (!testFinished) nextQuestion(); }, [nextQuestion, testFinished]);
  const handleKeyDown = (e) => { if (e.key === "Enter") checkAnswer(); };
  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
  const getWeakSpots = () => { const m = {}; history.filter((h) => !h.isCorrect).forEach((h) => { const k = `${h.a} × ${h.b}`; m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 5); };

  const handleFinishTest = () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); setShowCelebration(false); setFeedback(null); setTestFinished(true); };
  const handleRestart = () => { setScore({ correct: 0, total: 0 }); setStreak(0); setBestStreak(0); setHistory([]); setTestFinished(false); setShowCelebration(false); setFeedback(null); setInput(""); setQuestion(generateQuestion(selected)); setTimeout(() => inputRef.current?.focus(), 100); };

  const isAll = selected.length === 0;

  if (testFinished) return <ResultsScreen score={score} history={history} bestStreak={bestStreak} onRestart={handleRestart} theme={t} />;

  return (
    <div style={{ minHeight: "100vh", background: t.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', system-ui, sans-serif", padding: 20, color: t.text }}>
      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-6px); } 80% { transform: translateX(6px); } }
        @keyframes popIn { 0% { transform: scale(0.8); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes celebPopIn { 0% { transform: scale(0); opacity: 0; } 60% { transform: scale(1.15); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes shimmer { 0% { background-position: 200% center; } 100% { background-position: -200% center; } }
        @keyframes feedbackGlow { 0% { opacity: 0; transform: translateY(6px); } 15% { opacity: 1; transform: translateY(0); } 85% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(-4px); } }
        input:focus { outline: none; }
        input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
      `}</style>

      {showCelebration && <Celebration onDone={handleCelebrationDone} theme={t} />}
      {showColorPicker && <ColorPicker currentThemeId={themeId} onSelect={(id) => { setThemeId(id); setShowColorPicker(false); }} onClose={() => setShowColorPicker(false)} />}

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, color: t.accent1, letterSpacing: 1 }}>
          ✨ Noros daugybos lentelė ✨
        </h1>
        <p style={{ margin: "4px 0 0", opacity: 0.55, fontSize: 14 }}>Nora, pasirink skaičius, kuriuos nori praktikuoti</p>
      </div>

      {/* Number selector */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", marginBottom: 8, maxWidth: 420 }}>
        <button onClick={selectAll} style={{
          padding: "7px 14px", borderRadius: 20, border: "none",
          background: isAll ? `linear-gradient(135deg, ${t.accent1}, ${t.accent2})` : t.btn,
          color: isAll ? "#fff" : t.btnText,
          fontWeight: isAll ? 700 : 500, fontSize: 13, cursor: "pointer", transition: "all 0.2s",
          boxShadow: isAll ? `0 2px 8px ${t.accent1}33` : "none",
        }}>Visi</button>
        {Array.from({ length: 11 }, (_, i) => {
          const active = selected.includes(i);
          return (
            <button key={i} onClick={() => toggleNumber(i)} style={{
              padding: "7px 13px", borderRadius: 20, border: "none",
              background: active ? `linear-gradient(135deg, ${t.accent1}, ${t.accent2})` : t.btn,
              color: active ? "#fff" : t.btnText,
              fontWeight: active ? 700 : 500, fontSize: 13, cursor: "pointer", transition: "all 0.2s",
              boxShadow: active ? `0 2px 8px ${t.accent1}33` : "none",
            }}>×{i}</button>
          );
        })}
      </div>

      {selected.length > 0 && (
        <p style={{ fontSize: 12, opacity: 0.45, margin: "0 0 14px", textAlign: "center" }}>
          Pasirinkta: {[...selected].sort((a, b) => a - b).join(", ")}
        </p>
      )}

      {/* Score bar */}
      <div style={{ display: "flex", gap: 24, marginBottom: 22, fontSize: 14, opacity: 0.75 }}>
        <span>✅ {score.correct}/{score.total}</span>
        <span>🎯 {accuracy}%</span>
        <span>🔥 {streak}</span>
        <span style={{ opacity: 0.5 }}>Rekordas: {bestStreak}</span>
      </div>

      {/* Question card */}
      <div style={{
        background: t.card, backdropFilter: "blur(20px)", borderRadius: 24, padding: "40px 48px", textAlign: "center",
        animation: shakeWrong ? "shake 0.5s" : "popIn 0.3s ease-out",
        border: feedback === "correct" ? "2px solid #4ade80" : feedback === "wrong" ? "2px solid #fb7185" : `2px solid ${t.cardBorder}`,
        transition: "border-color 0.3s", minWidth: 280,
        boxShadow: `0 8px 32px ${t.accent1}12`,
      }}>
        <div style={{ fontSize: 48, fontWeight: 800, marginBottom: 24, letterSpacing: 4 }}>
          <span style={{ color: t.accent1 }}>{question.a}</span>
          <span style={{ opacity: 0.35, margin: "0 12px" }}>×</span>
          <span style={{ color: t.accent2 }}>{question.b}</span>
          <span style={{ opacity: 0.35, margin: "0 12px" }}>=</span>
          <span>?</span>
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <input ref={inputRef} type="number" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} autoFocus disabled={feedback !== null} placeholder="..."
            style={{ width: 120, padding: "12px 16px", fontSize: 24, fontWeight: 700, textAlign: "center", borderRadius: 14, border: `2px solid ${t.cardBorder}`, background: isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.5)", color: t.text }} />
          <button onClick={checkAnswer} disabled={feedback !== null || input.trim() === ""}
            style={{
              padding: "12px 24px", fontSize: 18, fontWeight: 700, borderRadius: 14, border: "none",
              background: feedback !== null || input.trim() === "" ? `${t.accent1}22` : `linear-gradient(135deg, ${t.accent1}, ${t.accent2})`,
              color: feedback !== null || input.trim() === "" ? `${t.text}44` : "#fff",
              cursor: feedback !== null || input.trim() === "" ? "default" : "pointer",
              boxShadow: feedback !== null || input.trim() === "" ? "none" : `0 2px 10px ${t.accent1}33`,
            }}>✓</button>
        </div>

        <div style={{ minHeight: 48, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 12 }}>
          {feedback && (
            <div key={score.total} style={{
              fontSize: 20, fontWeight: 700,
              animation: feedback === "correct" ? "feedbackGlow 2s ease-in-out forwards" : "feedbackGlow 3.5s ease-in-out forwards",
              color: feedback === "correct" ? (isDark ? "#4ade80" : "#16a34a") : (isDark ? "#f87171" : "#e11d48"),
            }}>
              {feedback === "correct" ? (
                streak >= 10 ? "🌟 Nora, tu tiesiog žvaigždė!" :
                streak >= 7 ? "💫 Neįtikėtina, Nora!" :
                streak >= 5 ? "🔥 Šaunuolė, Nora! Serija tęsiasi!" :
                streak >= 3 ? "🎉 Gerai varai, Nora!" :
                "✅ Teisingai, Nora!"
              ) : (
                <span>❌ Nieko tokio, Nora! Atsakymas: <strong>{question.answer}</strong></span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Buttons */}
      <div style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <button onClick={() => setShowStats(!showStats)} style={{ padding: "8px 20px", borderRadius: 12, border: `1px solid ${t.cardBorder}`, background: t.btn, color: t.btnText, fontSize: 13, cursor: "pointer" }}>
          {showStats ? "Slėpti statistiką" : "📊 Statistika"}
        </button>
        <button onClick={handleRestart} style={{ padding: "8px 20px", borderRadius: 12, border: `1px solid ${t.cardBorder}`, background: t.btn, color: t.btnText, fontSize: 13, cursor: "pointer" }}>
          🔄 Iš naujo
        </button>
        {score.total > 0 && (
          <button onClick={handleFinishTest} style={{
            padding: "8px 20px", borderRadius: 12, border: `1px solid ${t.accent1}55`,
            background: `${t.accent1}18`, color: t.accent1,
            fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.2s",
          }} onMouseEnter={(e) => { e.target.style.background = `${t.accent1}33`; }} onMouseLeave={(e) => { e.target.style.background = `${t.accent1}18`; }}>
            🏁 Baigti testą
          </button>
        )}
      </div>

      {/* Stats panel */}
      {showStats && (
        <div style={{ marginTop: 16, background: t.card, borderRadius: 16, padding: 24, maxWidth: 400, width: "100%", animation: "popIn 0.3s ease-out", border: `1px solid ${t.cardBorder}` }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 16, opacity: 0.9 }}>Silpnos vietos</h3>
          {getWeakSpots().length === 0 ? (
            <p style={{ opacity: 0.5, fontSize: 14 }}>Klaidų dar nėra, Nora — taip ir toliau! 💪</p>
          ) : (
            getWeakSpots().map(([key, count]) => (
              <div key={key} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"}`, fontSize: 14 }}>
                <span>{key}</span>
                <span style={{ color: "#e11d48" }}>{count} kl.</span>
              </div>
            ))
          )}
          {history.length > 0 && (
            <>
              <h3 style={{ margin: "16px 0 8px", fontSize: 16, opacity: 0.9 }}>Paskutiniai atsakymai</h3>
              {history.slice(0, 8).map((h, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: 13, opacity: 0.7 }}>
                  <span>{h.a} × {h.b} = {h.given}</span>
                  <span>{h.isCorrect ? "✅" : `❌ (${h.correct})`}</span>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* Color picker — bottom */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 24 }}>
        <span style={{ fontSize: 13, opacity: 0.6 }}>Nora, kokia spalva renkiesi?</span>
        <button onClick={() => setShowColorPicker(true)} style={{
          padding: "6px 16px", borderRadius: 20, border: "none", cursor: "pointer",
          background: `linear-gradient(135deg, ${t.accent1}, ${t.accent2})`, color: "#fff",
          fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 6,
          boxShadow: `0 2px 8px ${t.accent1}33`, transition: "transform 0.2s",
        }} onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.05)"} onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}>
          🎨 Rinktis spalvą
        </button>
      </div>
    </div>
  );
}
