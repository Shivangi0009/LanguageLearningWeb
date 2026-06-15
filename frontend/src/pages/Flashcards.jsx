import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { SpeakerHigh, Heart, ArrowLeft, ArrowRight, Shuffle, Sparkle, Microphone } from "@phosphor-icons/react";
import { VOCAB, LANGUAGES } from "../lib/mockData";
import { useProgress } from "../context/ProgressContext";
import api from "../lib/api";
import { speak } from "../lib/tts";
import PronunciationCheck from "../components/PronunciationCheck";

export default function Flashcards() {
  const { language, update } = useProgress();
  const lang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];
  const baseDeck = useMemo(() => (VOCAB[language] || []).slice(), [language]);
  const [deck, setDeck] = useState(baseDeck);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [favs, setFavs] = useState(new Set());
  const [aiSentence, setAiSentence] = useState(null);
  const [aiBusy, setAiBusy] = useState(false);

  const card = deck[idx];

  useEffect(() => { setIdx(0); setFlipped(false); setDeck(baseDeck); }, [baseDeck]);
  useEffect(() => { setFlipped(false); setAiSentence(null); }, [idx]);

  useEffect(() => {
    (async () => {
      try { const { data } = await api.get("/favorites"); setFavs(new Set(data.map(f => f.word_id))); }
      catch (_) {}
    })();
  }, []);

  const next = () => setIdx(i => (i + 1) % deck.length);
  const prev = () => setIdx(i => (i - 1 + deck.length) % deck.length);
  const shuffle = () => { setDeck(d => [...d].sort(() => Math.random() - 0.5)); setIdx(0); toast.success("Deck shuffled."); };

  const toggleFav = async () => {
    try {
      const { data } = await api.post("/favorites/toggle", {
        word_id: card.id, word: card.word, translation: card.translation, language,
      });
      setFavs(s => {
        const n = new Set(s);
        if (data.favorited) n.add(card.id); else n.delete(card.id);
        return n;
      });
      toast.success(data.favorited ? "Saved to favorites" : "Removed from favorites");
    } catch { toast.error("Action failed"); }
  };

  // Spaced repetition mock
  const grade = async (grade) => {
    const xp = grade === "easy" ? 10 : grade === "good" ? 7 : 3;
    const correct = grade === "hard" ? 0 : 1;
    await update({ xp_delta: xp, words_learned_delta: 1, correct, total: 1, minutes_delta: 1 });
    toast.success(`+${xp} XP`);
    next();
  };

  const aiExample = async () => {
    if (!card) return;
    setAiBusy(true); setAiSentence(null);
    try {
      const { data } = await api.post("/ai/example", { word: card.word, translation: card.translation, language });
      setAiSentence(data);
    } catch { toast.error("AI unavailable"); }
    finally { setAiBusy(false); }
  };

  if (!card) return <div className="text-muted-foreground">No cards available.</div>;

  return (
    <div className="space-y-10" data-testid="flashcards-page">
      <div className="flex items-center justify-between">
        <div>
          <div className="overline">{lang.name} · card {idx + 1} / {deck.length}</div>
          <h1 className="font-serif text-3xl md:text-4xl tracking-tight mt-2">Flashcards</h1>
        </div>
        <button onClick={shuffle} data-testid="flashcards-shuffle"
          className="inline-flex items-center gap-2 border border-border px-4 py-2 hover:bg-muted text-sm">
          <Shuffle size={14}/> Shuffle
        </button>
      </div>

      <div className="flex justify-center">
        <div className="w-full max-w-2xl">
          <div className="relative h-[420px] [perspective:1500px]">
            <motion.div
              className="absolute inset-0 preserve-3d cursor-pointer"
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.6, type: "spring", stiffness: 120, damping: 18 }}
              onClick={() => setFlipped(f => !f)}
              data-testid="flashcard-flip"
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden border border-border bg-card flex flex-col items-center justify-center p-10">
                <div className="overline absolute top-6 left-6">{card.level}</div>
                <div className="font-serif text-6xl md:text-7xl tracking-tight text-center">{card.word}</div>
                <div className="font-mono text-sm text-muted-foreground mt-6">{card.phonetic}</div>
                <button onClick={(e) => { e.stopPropagation(); speak(card.word, lang.tag); }}
                  data-testid="flashcard-tts"
                  className="mt-8 inline-flex items-center gap-2 border border-border px-4 py-2 hover:bg-muted">
                  <SpeakerHigh size={16} weight="duotone"/> Hear pronunciation
                </button>
                <div className="mt-4 w-full max-w-xs" onClick={(e) => e.stopPropagation()}>
                  <PronunciationCheck word={card.word} langTag={lang.tag} compact />
                </div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground absolute bottom-6">tap card to flip</div>
              </div>
              {/* Back */}
              <div className="absolute inset-0 backface-hidden border border-border bg-card flex flex-col items-center justify-center p-10 [transform:rotateY(180deg)]">
                <div className="overline absolute top-6 left-6">Translation</div>
                <div className="font-serif text-5xl md:text-6xl text-center text-primary">{card.translation}</div>
                <div className="text-sm text-muted-foreground mt-6 italic text-center max-w-md">"{card.example}"</div>

                {aiSentence && (
                  <div className="mt-6 border-l-2 border-primary pl-4 text-left max-w-md">
                    <div className="overline mb-1 inline-flex items-center gap-1"><Sparkle size={10}/> AI example</div>
                    <div className="text-sm">{aiSentence.sentence}</div>
                    {aiSentence.translation && <div className="text-xs text-muted-foreground mt-1">{aiSentence.translation}</div>}
                  </div>
                )}
                <button onClick={(e) => { e.stopPropagation(); aiExample(); }}
                  disabled={aiBusy}
                  data-testid="flashcard-ai"
                  className="mt-8 inline-flex items-center gap-2 text-xs border border-border px-3 py-2 hover:bg-muted">
                  <Sparkle size={12}/> {aiBusy ? "thinking…" : "Generate AI example"}
                </button>
              </div>
            </motion.div>
          </div>

          <div className="mt-8 flex items-center justify-between">
            <button onClick={prev} data-testid="flashcard-prev"
              className="inline-flex items-center gap-2 border border-border px-4 py-2 hover:bg-muted text-sm"><ArrowLeft size={14}/> Prev</button>
            <button onClick={toggleFav} data-testid="flashcard-favorite"
              className={`inline-flex items-center gap-2 border px-4 py-2 hover:bg-muted text-sm ${favs.has(card.id) ? "border-primary text-primary" : "border-border"}`}>
              <Heart size={14} weight={favs.has(card.id) ? "fill" : "regular"}/> {favs.has(card.id) ? "Favorited" : "Favorite"}
            </button>
            <button onClick={next} data-testid="flashcard-next"
              className="inline-flex items-center gap-2 border border-border px-4 py-2 hover:bg-muted text-sm">Next <ArrowRight size={14}/></button>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <button onClick={() => grade("hard")} data-testid="grade-hard"
              className="border border-border py-3 hover:border-destructive hover:text-destructive transition text-sm">Hard (+3)</button>
            <button onClick={() => grade("good")} data-testid="grade-good"
              className="border border-border py-3 hover:border-foreground transition text-sm">Good (+7)</button>
            <button onClick={() => grade("easy")} data-testid="grade-easy"
              className="bg-primary text-primary-foreground py-3 hover:bg-primary/90 transition text-sm">Easy (+10)</button>
          </div>
        </div>
      </div>
    </div>
  );
}
