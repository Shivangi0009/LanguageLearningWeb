import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LANGUAGES } from "../lib/mockData";
import { useProgress } from "../context/ProgressContext";

export default function LanguageSelect() {
  const { chooseLanguage } = useProgress();
  const navigate = useNavigate();
  const pick = async (code) => { await chooseLanguage(code); navigate("/dashboard"); };

  return (
    <div className="max-w-3xl mx-auto" data-testid="language-select-page">
      <div className="overline">Step 1</div>
      <h1 className="font-serif text-4xl md:text-5xl tracking-tight mt-2">Which language?</h1>
      <p className="text-muted-foreground mt-3 max-w-md">You may switch any time later from Settings.</p>

      <div className="mt-12 grid grid-cols-2 md:grid-cols-3 gap-6">
        {LANGUAGES.map((l, i) => (
          <motion.button
            key={l.code}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.04 }}
            onClick={() => pick(l.code)} data-testid={`select-lang-${l.code}`}
            className="border border-border p-8 text-left hover:-translate-y-1 hover:shadow-lg hover:border-primary transition-all">
            <div className="font-mono text-xs text-muted-foreground">{l.flag}</div>
            <div className="font-serif text-3xl mt-6">{l.name}</div>
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-[0.2em] mt-4">choose →</div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
