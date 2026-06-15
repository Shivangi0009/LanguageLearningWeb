import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, SpeakerHigh, CheckCircle } from "@phosphor-icons/react";
import { VOCAB, GRAMMAR, PHRASES, CONVERSATIONS, LANGUAGES, LESSONS } from "../lib/mockData";
import { useProgress } from "../context/ProgressContext";
import { speak } from "../lib/tts";
import PronunciationCheck from "../components/PronunciationCheck";

export default function LessonDetail() {
  const { category } = useParams();
  const { language, update } = useProgress();
  const langTag = (LANGUAGES.find(l => l.code === language) || LANGUAGES[0]).tag;
  const [done, setDone] = useState(false);
  const cat = LESSONS.categories.find(c => c.id === category);

  const complete = async () => {
    if (done) return;
    setDone(true);
    await update({ xp_delta: 20, lessons_completed_delta: 1, minutes_delta: 5 });
    toast.success("+20 XP — lesson complete.");
  };

  return (
    <div className="space-y-10" data-testid="lesson-detail">
      <div>
        <Link to="/lessons" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-2"><ArrowLeft size={14}/> all lessons</Link>
        <div className="overline mt-6">{cat?.overline}</div>
        <h1 className="font-serif text-4xl md:text-5xl tracking-tight mt-2">{cat?.title || "Lesson"}</h1>
      </div>

      {category === "vocabulary" && <VocabList language={language} langTag={langTag} />}
      {category === "grammar" && <GrammarList language={language} />}
      {category === "phrases" && <PhraseList language={language} langTag={langTag} />}
      {category === "conversations" && <ConversationList language={language} langTag={langTag} />}
      {category === "pronunciation" && <PronunciationList language={language} langTag={langTag} />}
      {category === "daily" && <DailyChallenge language={language} langTag={langTag} />}
      {category === "tests" && (
        <div className="border border-border p-8 bg-card">
          <p className="text-muted-foreground">Practice tests live in the <Link to="/quiz" className="text-primary hover:underline">Practice</Link> module.</p>
        </div>
      )}

      <div className="pt-8 flex justify-end">
        <button onClick={complete} disabled={done} data-testid="lesson-complete-btn"
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 hover:bg-primary/90 transition disabled:opacity-60">
          {done ? <><CheckCircle size={16}/> Completed</> : <>Mark as complete · +20 XP</>}
        </button>
      </div>
    </div>
  );
}

function Row({ children }) {
  return <div className="border border-border bg-card p-5 hover:border-primary/40 transition flex items-start gap-4">{children}</div>;
}

function VocabList({ language, langTag }) {
  const list = VOCAB[language] || [];
  return (
    <div className="space-y-3">
      {list.map(w => (
        <Row key={w.id}>
          <button onClick={() => speak(w.word, langTag)} className="p-3 border border-border hover:bg-muted transition" aria-label="pronounce">
            <SpeakerHigh size={18} weight="duotone" />
          </button>
          <div className="flex-1">
            <div className="font-serif text-2xl">{w.word}</div>
            <div className="font-mono text-xs text-muted-foreground mt-1">{w.phonetic} · {w.translation}</div>
            <div className="text-sm text-muted-foreground mt-2 italic">"{w.example}"</div>
          </div>
          <div className="overline">{w.level}</div>
        </Row>
      ))}
    </div>
  );
}

function GrammarList({ language }) {
  const list = GRAMMAR[language] || [];
  return (
    <div className="space-y-4">
      {list.map(g => (
        <div key={g.id} className="border border-border bg-card p-6">
          <div className="overline">{g.level}</div>
          <div className="font-serif text-2xl mt-2">{g.title}</div>
          <div className="text-sm text-muted-foreground mt-3">{g.description}</div>
          <div className="font-mono text-sm mt-4 border-l-2 border-primary pl-4 italic">{g.example}</div>
        </div>
      ))}
    </div>
  );
}

function PhraseList({ language, langTag }) {
  const list = PHRASES[language] || [];
  return (
    <div className="space-y-3">
      {list.map(p => (
        <Row key={p.id}>
          <button onClick={() => speak(p.phrase, langTag)} className="p-3 border border-border hover:bg-muted transition" aria-label="pronounce">
            <SpeakerHigh size={18} weight="duotone" />
          </button>
          <div className="flex-1">
            <div className="font-serif text-xl">{p.phrase}</div>
            <div className="text-sm text-muted-foreground mt-1">{p.meaning}</div>
          </div>
        </Row>
      ))}
    </div>
  );
}

function ConversationList({ language, langTag }) {
  const list = CONVERSATIONS[language] || [];
  return (
    <div className="space-y-6">
      {list.map(c => (
        <div key={c.id} className="border border-border bg-card p-6">
          <div className="overline">Dialogue</div>
          <div className="font-serif text-2xl mt-2 mb-6">{c.title}</div>
          <div className="space-y-3">
            {c.lines.map((l, i) => (
              <div key={i} className={`flex gap-3 ${l.speaker === "B" ? "justify-end" : ""}`}>
                <div className={`max-w-xs border border-border p-3 ${l.speaker === "B" ? "bg-muted" : "bg-card"}`}>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{l.speaker}</div>
                  <div className="text-sm mt-1">{l.text}</div>
                  <button onClick={() => speak(l.text, langTag)} className="mt-2 text-xs text-primary hover:underline inline-flex items-center gap-1"><SpeakerHigh size={12}/> hear</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function PronunciationList({ language, langTag }) {
  const list = VOCAB[language] || [];
  return (
    <div className="space-y-4">
      <div className="border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        Tap <span className="text-foreground font-medium">Speak</span> and pronounce the word — we'll score your accuracy.
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map(w => (
          <div key={w.id} className="border border-border bg-card p-6">
            <div className="flex items-baseline justify-between">
              <div className="font-serif text-2xl">{w.word}</div>
              <div className="font-mono text-xs text-muted-foreground">{w.phonetic}</div>
            </div>
            <div className="text-xs text-muted-foreground mt-1">{w.translation}</div>
            <div className="mt-4">
              <PronunciationCheck word={w.word} langTag={langTag} compact />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DailyChallenge({ language, langTag }) {
  const list = (VOCAB[language] || []).slice(0, 5);
  return (
    <div className="border border-border bg-card p-8">
      <div className="overline">Today</div>
      <div className="font-serif text-3xl mt-2">5-word challenge</div>
      <div className="mt-6 space-y-2">
        {list.map(w => (
          <div key={w.id} className="flex items-center gap-4 py-2 border-b border-border last:border-0">
            <button onClick={() => speak(w.word, langTag)} className="text-primary"><SpeakerHigh size={16}/></button>
            <div className="font-serif text-lg flex-1">{w.word}</div>
            <div className="font-mono text-xs text-muted-foreground">{w.translation}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
