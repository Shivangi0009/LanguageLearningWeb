import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid } from "recharts";
import { Fire, Lightning, BookOpen, Target, Trophy, Sparkle, ArrowRight } from "@phosphor-icons/react";
import { useProgress } from "../context/ProgressContext";
import { useAuth } from "../context/AuthContext";
import { BADGE_META, LANGUAGES } from "../lib/mockData";

const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

export default function Dashboard() {
  const { progress, language } = useProgress();
  const { user } = useAuth();
  const lang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];
  const weekly = (progress.weekly || []).slice(-7);
  const chartData = DAYS.map((d, i) => ({ day: d, xp: weekly[i] ?? 0 }));

  const stats = [
    { label:"XP earned",        value: progress.xp, icon: Lightning },
    { label:"Day streak",       value: progress.streak, icon: Fire },
    { label:"Words learned",    value: progress.words_learned, icon: BookOpen },
    { label:"Accuracy",         value: `${progress.accuracy}%`, icon: Target },
  ];

  return (
    <div className="space-y-12" data-testid="dashboard-root">
      <div>
        <div className="overline">Welcome back</div>
        <h1 className="font-serif text-4xl md:text-5xl tracking-tight mt-2">
          {greeting()}, <em className="italic">{user?.name?.split(" ")[0] || "Learner"}</em>.
        </h1>
        <p className="text-muted-foreground mt-3">
          You are studying <span className="text-foreground">{lang.name}</span>. Continue your routine below.
        </p>
      </div>

      {/* stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.05 }}
            className="border border-border p-6 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 bg-card"
            data-testid={`stat-${s.label.toLowerCase().replace(/\s/g,'-')}`}>
            <s.icon size={20} weight="duotone" className="text-primary" />
            <div className="overline mt-6">{s.label}</div>
            <div className="font-serif text-4xl mt-2">{s.value}</div>
          </motion.div>
        ))}
      </div>

      {/* charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 border border-border p-6 bg-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="overline">Weekly XP</div>
              <div className="font-serif text-2xl mt-1">Your rhythm</div>
            </div>
            <div className="font-mono text-xs text-muted-foreground">last 7 days</div>
          </div>
          <div style={{ width: "100%", height: 256 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="2 2" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 2 }} />
                <Line type="monotone" dataKey="xp" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))", r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-border p-6 bg-card">
          <div className="overline">Continue</div>
          <div className="font-serif text-2xl mt-1 mb-6">Quick actions</div>
          <div className="space-y-3">
            <Link to="/flashcards" data-testid="quick-flashcards"
              className="flex items-center justify-between p-4 border border-border hover:border-primary hover:bg-muted/40 transition group">
              <div>
                <div className="text-sm">Flashcards</div>
                <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-[0.2em]">Today's deck</div>
              </div>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition" />
            </Link>
            <Link to="/quiz" data-testid="quick-quiz"
              className="flex items-center justify-between p-4 border border-border hover:border-primary hover:bg-muted/40 transition group">
              <div>
                <div className="text-sm">Practice quiz</div>
                <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-[0.2em]">6 questions</div>
              </div>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition" />
            </Link>
            <Link to="/lessons" data-testid="quick-lessons"
              className="flex items-center justify-between p-4 border border-border hover:border-primary hover:bg-muted/40 transition group">
              <div>
                <div className="text-sm">Lessons</div>
                <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-[0.2em]">7 categories</div>
              </div>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition" />
            </Link>
          </div>
        </div>
      </div>

      {/* lessons & badges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="border border-border p-6 bg-card">
          <div className="overline">Achievements</div>
          <div className="font-serif text-2xl mt-1 mb-6 flex items-center gap-2"><Trophy size={20} weight="duotone" className="text-primary"/> Badges</div>
          {progress.badges?.length ? (
            <div className="grid grid-cols-2 gap-3">
              {progress.badges.map(b => (
                <div key={b} className="border border-border p-3" data-testid={`badge-${b}`}>
                  <Sparkle size={16} className="text-primary" />
                  <div className="text-sm mt-2">{BADGE_META[b]?.name || b}</div>
                  <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">{BADGE_META[b]?.tag}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">No badges yet. Complete a lesson to earn your first.</div>
          )}
        </div>
        <div className="lg:col-span-2 border border-border p-6 bg-card">
          <div className="overline">Lessons completed</div>
          <div className="font-serif text-2xl mt-1 mb-6">Progress over time</div>
          <div style={{ width: "100%", height: 208 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={180}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="2 2" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 2 }} />
                <Bar dataKey="xp" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Late evening";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}
