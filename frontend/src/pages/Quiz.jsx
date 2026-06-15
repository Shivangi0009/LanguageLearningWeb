import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { CheckCircle, XCircle, ArrowRight, SpeakerHigh } from "@phosphor-icons/react";
import { buildQuiz, LANGUAGES } from "../lib/mockData";
import { useProgress } from "../context/ProgressContext";
import api from "../lib/api";
import { speak } from "../lib/tts";

export default function Quiz() {
  const { language, update } = useProgress();
  const lang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];
  const [questions, setQuestions] = useState(() => buildQuiz(language));
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [history, setHistory] = useState([]);
  const [started] = useState(Date.now());

  useEffect(() => { setQuestions(buildQuiz(language)); setIdx(0); setScore(0); setSelected(null); setDone(false); }, [language]);

  useEffect(() => {
    (async () => {
      try { const { data } = await api.get("/quiz/history"); setHistory(data); } catch (_) {}
    })();
  }, [done]);

  const q = questions[idx];

  const choose = (opt) => {
    if (selected) return;
    setSelected(opt);
    const correct = opt === q.answer;
    if (correct) { setScore(s => s + 1); toast.success("Correct"); }
    else toast.error(`Answer: ${q.answer}`);
  };

  const nextQ = async () => {
    if (idx + 1 >= questions.length) {
      setDone(true);
      const duration = Math.round((Date.now() - started) / 1000);
      await update({ xp_delta: score * 10, correct: score, total: questions.length, minutes_delta: Math.max(1, Math.floor(duration / 60)) });
      try { await api.post("/quiz/result", { language, category: "mixed", score, total: questions.length, duration_seconds: duration }); } catch (_) {}
      return;
    }
    setIdx(i => i + 1); setSelected(null);
  };

  const restart = () => { setQuestions(buildQuiz(language)); setIdx(0); setScore(0); setSelected(null); setDone(false); };

  if (done) {
    return (
      <div className="space-y-10" data-testid="quiz-results">
        <div>
          <div className="overline">Results</div>
          <h1 className="font-serif text-4xl md:text-5xl tracking-tight mt-2">You scored <em className="italic text-primary">{score}/{questions.length}</em></h1>
          <p className="text-muted-foreground mt-3">+{score * 10} XP earned.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={restart} data-testid="quiz-restart"
            className="bg-primary text-primary-foreground px-6 py-3 hover:bg-primary/90 transition">Try again</button>
        </div>

        <div className="border border-border p-6 bg-card">
          <div className="overline mb-4">Quiz history</div>
          {history.length === 0 ? (
            <div className="text-sm text-muted-foreground">No history yet.</div>
          ) : (
            <div className="space-y-2">
              {history.slice(0, 10).map(h => (
                <div key={h.quiz_id} className="flex items-center justify-between border-b border-border py-2 last:border-0">
                  <div className="text-sm">{h.language} · {h.category}</div>
                  <div className="font-mono text-xs">{h.score}/{h.total}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 max-w-3xl mx-auto" data-testid="quiz-page">
      <div>
        <div className="overline">Practice · {lang.name}</div>
        <div className="flex items-center justify-between mt-2">
          <h1 className="font-serif text-3xl md:text-4xl tracking-tight">Question {idx + 1} of {questions.length}</h1>
          <div className="font-mono text-xs text-muted-foreground">Score: {score}</div>
        </div>
        <div className="mt-6 h-px bg-border relative overflow-hidden">
          <div className="absolute inset-y-0 left-0 bg-primary transition-all" style={{ width: `${((idx + 1) / questions.length) * 100}%` }} />
        </div>
      </div>

      <motion.div key={q.id}
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="border border-border bg-card p-8">
        <div className="overline mb-3">
          {q.type === "mcq" ? "Multiple choice" : q.type === "blank" ? "Fill in the blank" : "Match"}
        </div>
        <div className="flex items-center gap-3 mb-8">
          <h2 className="font-serif text-3xl md:text-4xl">{q.prompt}</h2>
          <button onClick={() => speak(q.word.word, lang.tag)} className="ml-auto p-2 border border-border hover:bg-muted" data-testid="quiz-tts">
            <SpeakerHigh size={16}/>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {q.options.map(opt => {
            const isChosen = selected === opt;
            const correct = opt === q.answer;
            const showState = selected !== null;
            return (
              <button key={opt} onClick={() => choose(opt)} data-testid={`quiz-option-${opt}`}
                className={`text-left p-4 border transition flex items-center gap-3
                  ${!showState ? "border-border hover:border-primary hover:bg-muted/40" : ""}
                  ${showState && correct ? "border-emerald-600 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400" : ""}
                  ${showState && isChosen && !correct ? "border-destructive bg-destructive/10 text-destructive" : ""}
                  ${showState && !isChosen && !correct ? "opacity-60 border-border" : ""}`}>
                {showState && correct && <CheckCircle size={18} weight="fill"/>}
                {showState && isChosen && !correct && <XCircle size={18} weight="fill"/>}
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {selected && (
          <div className="mt-8 flex justify-end">
            <button onClick={nextQ} data-testid="quiz-next"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 hover:bg-primary/90 transition">
              {idx + 1 === questions.length ? "See results" : "Next question"} <ArrowRight size={14}/>
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
