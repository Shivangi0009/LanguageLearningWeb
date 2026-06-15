import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Cards, Question, Trophy } from "@phosphor-icons/react";
import { LANGUAGES } from "../lib/mockData";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="border-b border-border">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between px-6 md:px-12 h-16">
          <div className="font-serif text-2xl tracking-tight">Lingua<span className="text-primary">/</span>Swiss</div>
          <nav className="hidden md:flex items-center gap-8 text-sm">
            <a href="#features" className="hover:text-primary transition">Method</a>
            <a href="#languages" className="hover:text-primary transition">Languages</a>
            <a href="#pricing" className="hover:text-primary transition">Pricing</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" data-testid="nav-login" className="text-sm hover:text-primary">Sign in</Link>
            <Link to="/signup" data-testid="nav-signup" className="text-sm bg-primary text-primary-foreground px-4 py-2 hover:bg-primary/90 transition">Begin</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-border">
        <div className="max-w-[1400px] mx-auto grid md:grid-cols-2 gap-0">
          <div className="px-6 md:px-12 py-20 md:py-32 flex flex-col justify-center">
            <div className="overline mb-8">A new method · est. 2026</div>
            <motion.h1
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="font-serif text-5xl sm:text-6xl lg:text-7xl tracking-tighter leading-[0.95]">
              Learn a language the way a <em className="italic text-primary">scholar</em> does.
            </motion.h1>
            <p className="mt-8 max-w-md text-muted-foreground leading-relaxed">
              Lingua/Swiss is a quiet, rigorous platform for serious learners.
              No cartoons, no streak-shaming. Just deliberate practice, spaced
              repetition, and an editor who knows your weaknesses.
            </p>
            <div className="mt-10 flex items-center gap-4">
              <Link to="/signup" data-testid="hero-get-started"
                className="group inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 hover:bg-primary/90 transition">
                Begin your study <ArrowRight size={16} className="group-hover:translate-x-1 transition" />
              </Link>
              <Link to="/login" data-testid="hero-signin" className="text-sm border border-border px-6 py-3 hover:bg-muted transition">
                I have an account
              </Link>
            </div>
            <div className="mt-12 flex items-center gap-6">
              {LANGUAGES.map(l => (
                <div key={l.code} className="flex flex-col items-start">
                  <span className="font-mono text-xs text-muted-foreground">{l.flag}</span>
                  <span className="text-sm">{l.name}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative bg-muted border-l border-border min-h-[400px] hidden md:block">
            <img
              src="https://images.unsplash.com/photo-1676302477502-fa8a634aaa8e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1NzZ8MHwxfHNlYXJjaHwxfHx2aW50YWdlJTIwZGljdGlvbmFyeSUyMG1hY3JvJTIwcGhvdG9ncmFwaHl8ZW58MHx8fHwxNzgxNTE4MDcwfDA&ixlib=rb-4.1.0&q=85"
              alt="" className="w-full h-full object-cover filter contrast-105" />
            <div className="absolute bottom-6 left-6 right-6 backdrop-blur-md bg-background/70 border border-border p-4">
              <div className="overline mb-2">Today's word — Spanish</div>
              <div className="font-serif text-3xl">aprender</div>
              <div className="font-mono text-xs text-muted-foreground mt-1">/a.pɾenˈdeɾ/  ·  to learn</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features bento */}
      <section id="features" className="border-b border-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 py-20 md:py-28">
          <div className="overline mb-4">The method</div>
          <h2 className="font-serif text-4xl md:text-5xl tracking-tight max-w-3xl">Four pillars. No noise.</h2>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { icon: Cards, t: "Flashcards", d: "3D-flip cards with spaced repetition and native-quality TTS." },
              { icon: BookOpen, t: "Lessons", d: "Grammar, phrases, conversations. Curated, not gamified." },
              { icon: Question, t: "Practice", d: "MCQ, fill-in-the-blank, match, and listening drills." },
              { icon: Trophy, t: "Progress", d: "Streaks, XP, badges, and weekly analytics." },
            ].map((f, i) => (
              <motion.div key={f.t}
                initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.05 }} viewport={{ once: true }}
                className="border border-border p-6 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 bg-card">
                <f.icon size={28} weight="duotone" className="text-primary" />
                <div className="overline mt-6">0{i+1}</div>
                <div className="font-serif text-2xl mt-2">{f.t}</div>
                <div className="text-sm text-muted-foreground mt-3">{f.d}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Languages */}
      <section id="languages" className="border-b border-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 py-20">
          <div className="overline mb-4">Curriculum</div>
          <h2 className="font-serif text-4xl md:text-5xl tracking-tight">Five languages, deeply taught.</h2>
          <div className="mt-12 grid grid-cols-2 md:grid-cols-5 gap-6">
            {LANGUAGES.map(l => (
              <div key={l.code} className="border border-border p-6 hover:border-primary transition group cursor-default">
                <div className="font-mono text-xs text-muted-foreground">{l.flag}</div>
                <div className="font-serif text-3xl mt-4">{l.name}</div>
                <div className="font-mono text-xs text-muted-foreground mt-3 group-hover:text-primary transition">— enroll →</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="pricing" className="border-b border-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 py-24 grid md:grid-cols-2 gap-12">
          <div>
            <div className="overline mb-4">Free during beta</div>
            <h2 className="font-serif text-4xl md:text-5xl tracking-tight">No cost, no advertisements, no nonsense.</h2>
          </div>
          <div className="flex flex-col items-start justify-end gap-6">
            <p className="text-muted-foreground max-w-md">Create an account in twelve seconds. Begin your first lesson immediately.</p>
            <Link to="/signup" data-testid="cta-signup"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 hover:bg-primary/90 transition text-lg">
              Begin <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="px-6 md:px-12 py-10">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="font-serif text-xl">Lingua<span className="text-primary">/</span>Swiss</div>
          <div className="font-mono text-xs text-muted-foreground">© 2026 — A quiet study of languages.</div>
        </div>
      </footer>
    </div>
  );
}
