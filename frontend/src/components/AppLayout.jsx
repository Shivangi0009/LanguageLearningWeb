import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useProgress } from "../context/ProgressContext";
import { LANGUAGES } from "../lib/mockData";
import {
  GridFour, BookOpen, Cards, Question, Trophy,
  Heart, User, Gear, SignOut, Sun, Moon
} from "@phosphor-icons/react";

const items = [
  { to: "/dashboard",    label: "Dashboard",   icon: GridFour },
  { to: "/lessons",      label: "Lessons",     icon: BookOpen },
  { to: "/flashcards",   label: "Flashcards",  icon: Cards },
  { to: "/quiz",         label: "Practice",    icon: Question },
  { to: "/leaderboard",  label: "Leaderboard", icon: Trophy },
  { to: "/favorites",    label: "Favorites",   icon: Heart },
  { to: "/profile",      label: "Profile",     icon: User },
  { to: "/settings",     label: "Settings",    icon: Gear },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { language } = useProgress();
  const navigate = useNavigate();
  const lang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  const handleLogout = async () => { await logout(); navigate("/"); };

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-border px-6 py-8" data-testid="app-sidebar">
        <div className="mb-12">
          <div className="font-serif text-2xl tracking-tight leading-none">Lingua<span className="text-primary">/</span>Swiss</div>
          <div className="overline mt-2">est. 2026</div>
        </div>
        <nav className="flex-1 flex flex-col gap-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} data-testid={`nav-${label.toLowerCase()}`}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 text-sm transition-all ${isActive ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"}`}>
              <Icon size={18} weight="duotone" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button onClick={handleLogout} data-testid="logout-btn"
          className="mt-6 flex items-center gap-3 px-3 py-2.5 text-sm text-muted-foreground hover:text-primary transition-colors">
          <SignOut size={18} weight="duotone" /> Sign out
        </button>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-border h-16 flex items-center justify-between px-6 md:px-10">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Learning</span>
            <span className="font-serif text-lg" data-testid="header-language">{lang.name}</span>
            <button data-testid="change-language-btn" onClick={() => navigate("/choose-language")}
              className="font-mono text-xs text-primary hover:underline">change</button>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={toggle} data-testid="theme-toggle"
              className="p-2 hover:bg-muted transition" aria-label="Toggle theme">
              {theme === "dark" ? <Sun size={18} weight="duotone" /> : <Moon size={18} weight="duotone" />}
            </button>
            <div className="hidden sm:flex flex-col items-end">
              <div className="text-sm" data-testid="header-username">{user?.name || "Learner"}</div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{user?.email}</div>
            </div>
            {user?.picture
              ? <img src={user.picture} alt="" className="w-8 h-8 rounded-sm object-cover border border-border" />
              : <div className="w-8 h-8 bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">{(user?.name || "U")[0]?.toUpperCase()}</div>
            }
          </div>
        </header>

        {/* Mobile nav */}
        <nav className="md:hidden flex overflow-x-auto border-b border-border px-4 gap-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => `flex flex-col items-center gap-1 py-3 px-3 text-[10px] font-mono uppercase tracking-wider ${isActive ? "text-primary" : "text-muted-foreground"}`}>
              <Icon size={18} weight="duotone" /> {label}
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 p-6 md:p-10 max-w-[1400px] w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
