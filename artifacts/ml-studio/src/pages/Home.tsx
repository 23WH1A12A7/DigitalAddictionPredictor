import { useAuth } from "@workspace/replit-auth-web";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { motion } from "framer-motion";

const riskData = [42, 38, 55, 61, 48, 33, 27];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const maxVal = 80;

function MiniSparkline() {
  const w = 200;
  const h = 60;
  const pts = riskData.map(
    (v, i) => `${(i / (riskData.length - 1)) * w},${h - (v / maxVal) * h}`,
  );
  const polyline = pts.join(" ");
  const areaPath = `M${pts[0]} ${pts.join(" L")} L${w},${h} L0,${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-12" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#sg)" />
      <polyline points={polyline} fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function RiskGauge({ value }: { value: number }) {
  const pct = value / 100;
  const r = 42;
  const circ = Math.PI * r;
  const offset = circ * (1 - pct);
  const color = value < 35 ? "#22c55e" : value < 65 ? "#f59e0b" : "#ef4444";
  const label = value < 35 ? "Low" : value < 65 ? "Medium" : "High";
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 100 55" className="w-28">
        <path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="#1e293b" strokeWidth="10" strokeLinecap="round" />
        <path
          d="M10,50 A40,40 0 0,1 90,50"
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
        <text x="50" y="46" textAnchor="middle" fontSize="13" fontWeight="bold" fill="white">{value}%</text>
      </svg>
      <span className="text-xs mt-1 font-semibold" style={{ color }}>{label} Risk</span>
    </div>
  );
}

const features = [
  {
    title: "AI Risk Score",
    subtitle: "Today's Prediction",
    widget: <RiskGauge value={38} />,
    desc: "Gradient Boosting model analyses 12 behavioural signals to compute your daily addiction risk score.",
  },
  {
    title: "7-Day Trend",
    subtitle: "Weekly Overview",
    widget: (
      <div className="w-full">
        <MiniSparkline />
        <div className="flex justify-between mt-1">
          {days.map((d) => (
            <span key={d} className="text-[10px] text-muted-foreground">{d}</span>
          ))}
        </div>
      </div>
    ),
    desc: "Track your risk trajectory over time and spot patterns before they become problems.",
  },
  {
    title: "Streak & Points",
    subtitle: "Gamification",
    widget: (
      <div className="flex items-end gap-3">
        <div className="text-center">
          <div className="text-3xl font-bold text-primary leading-none">12</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">Day Streak</div>
        </div>
        <div className="flex-1 space-y-1">
          {[
            { label: "Points", val: 480, max: 600, color: "bg-cyan-500" },
            { label: "Level", val: 3, max: 6, color: "bg-violet-500" },
          ].map((b) => (
            <div key={b.label}>
              <div className="flex justify-between text-[10px] text-muted-foreground mb-0.5">
                <span>{b.label}</span>
                <span>{b.val}/{b.max}</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full ${b.color}`}
                  style={{ width: `${(b.val / b.max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    desc: "Daily check-ins earn points. Hit streak milestones for bonus rewards and level up your wellbeing rank.",
  },
];

const stats = [
  { label: "Accuracy", value: "94.2%", sub: "ML Model" },
  { label: "Avg. Risk Reduction", value: "−31%", sub: "After 30 days" },
  { label: "Check-in Signals", value: "12", sub: "Behavioural inputs" },
  { label: "Forecast Window", value: "14 days", sub: "Time-series" },
];

export default function Home() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && isAuthenticated) setLocation("/dashboard");
  }, [isLoading, isAuthenticated, setLocation]);

  if (isLoading) return null;

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/3 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[100px]" />
      </div>

      <header className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-black fill-current">
              <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 3a3 3 0 1 1-3 3 3 3 0 0 1 3-3zm0 14.2a7.2 7.2 0 0 1-6-3.22c.03-2 4-3.1 6-3.1s5.97 1.1 6 3.1a7.2 7.2 0 0 1-6 3.22z"/>
            </svg>
          </div>
          <span className="font-bold text-lg tracking-tight">NeuroSync</span>
        </div>
        <button
          onClick={login}
          className="px-6 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-accent text-black hover:opacity-90 transition-opacity"
        >
          Sign In
        </button>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-16">
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium mb-6">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            AI-Powered Digital Wellness
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Predict & Prevent<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-cyan-400 to-accent">
              Digital Burnout
            </span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
            A Gradient Boosting ML engine that analyses your digital habits daily, forecasts addiction risk, and keeps you on track with streaks and gamified goals.
          </p>
          <button
            onClick={login}
            className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-primary to-accent text-black shadow-[0_0_40px_rgba(6,182,212,0.3)] hover:shadow-[0_0_60px_rgba(6,182,212,0.5)] hover:-translate-y-1 transition-all duration-300"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M11 7L9.6 8.4l2.6 2.6H2v2h10.2l-2.6 2.6L11 17l5-5-5-5zm9 12h-8v2h8c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-8v2h8v14z"/></svg>
            Get Started — It's Free
          </button>
        </motion.div>

        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16"
        >
          {stats.map((s) => (
            <div key={s.label} className="bg-card/60 backdrop-blur-md border border-border rounded-2xl p-5 text-center">
              <div className="text-2xl font-bold text-primary mb-1">{s.value}</div>
              <div className="text-xs text-muted-foreground">{s.sub}</div>
              <div className="text-sm font-medium mt-1">{s.label}</div>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16"
        >
          {features.map((f, i) => (
            <div key={i} className="bg-card/60 backdrop-blur-md border border-border rounded-2xl p-6 flex flex-col gap-4">
              <div>
                <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-0.5">{f.subtitle}</div>
                <div className="font-bold text-lg">{f.title}</div>
              </div>
              <div className="py-2">{f.widget}</div>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-3xl p-10 text-center"
        >
          <h2 className="text-3xl font-bold mb-3">Ready to take control?</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">Sign in with your Replit account — no email or password needed. Your data stays private.</p>
          <button
            onClick={login}
            className="px-10 py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-primary to-accent text-black hover:opacity-90 transition-opacity"
          >
            Sign In with Replit
          </button>
        </motion.div>
      </main>
    </div>
  );
}
