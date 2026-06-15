import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Microphone, SpeakerHigh, CheckCircle, Warning } from "@phosphor-icons/react";
import { speak } from "../lib/tts";
import { createRecognizer, isSpeechSupported, similarity, scoreLabel } from "../lib/speech";
import api from "../lib/api";

const toneClass = {
  emerald: "border-emerald-500 text-emerald-600 dark:text-emerald-400",
  primary: "border-primary text-primary",
  amber: "border-amber-500 text-amber-600 dark:text-amber-400",
  destructive: "border-destructive text-destructive",
};

export default function PronunciationCheck({ word, langTag, compact = false, onScore }) {
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [score, setScore] = useState(null);
  const recRef = useRef(null);
  const supported = isSpeechSupported();

  useEffect(() => () => { try { recRef.current?.stop?.(); } catch (_) {} }, []);

  if (!supported) {
    return (
      <div className={`flex items-start gap-2 text-xs text-muted-foreground ${compact ? "" : "border border-border p-3 bg-muted/40"}`} data-testid="speech-unsupported">
        <Warning size={14} weight="duotone" className="mt-0.5" />
        <span>Mic-based pronunciation needs Chrome or Edge.</span>
      </div>
    );
  }

  const start = () => {
    setHeard(""); setScore(null);
    const r = createRecognizer(langTag);
    if (!r) return;
    recRef.current = r;
    r.onresult = async (e) => {
      const alts = Array.from(e.results[0]).map(a => a.transcript || "");
      const best = alts.reduce((acc, cur) => {
        const s = similarity(cur, word);
        return s > acc.s ? { t: cur, s } : acc;
      }, { t: alts[0] || "", s: similarity(alts[0] || "", word) });
      setHeard(best.t);
      setScore(best.s);
      const pct = Math.round(best.s * 100);
      const lbl = scoreLabel(best.s);
      toast.message(`${lbl.label} · ${pct}%`);
      onScore && onScore(best.s);
      if (best.s >= 0.5) {
        try { await api.post("/progress/update", { xp_delta: 5, correct: 1, total: 1, minutes_delta: 0 }); } catch (_) {}
      } else {
        try { await api.post("/progress/update", { xp_delta: 0, correct: 0, total: 1, minutes_delta: 0 }); } catch (_) {}
      }
    };
    r.onerror = (e) => {
      setListening(false);
      if (e.error === "not-allowed") toast.error("Microphone permission denied");
      else if (e.error === "no-speech") toast.error("Didn't catch that. Try again.");
      else toast.error("Could not start recognition");
    };
    r.onend = () => setListening(false);
    try { r.start(); setListening(true); }
    catch (_) { setListening(false); }
  };

  const sLabel = score == null ? null : scoreLabel(score);
  const pct = score == null ? null : Math.round(score * 100);

  return (
    <div className={compact ? "" : "border border-border bg-card p-4"} data-testid="pronunciation-check">
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={() => speak(word, langTag, 0.85)} aria-label="hear"
          className="p-2 border border-border hover:bg-muted transition" data-testid="pron-listen">
          <SpeakerHigh size={16} weight="duotone" />
        </button>
        <button onClick={start} disabled={listening} data-testid="pron-record"
          className={`inline-flex items-center gap-2 px-3 py-2 border transition text-sm
            ${listening ? "border-primary text-primary animate-pulse" : "border-border hover:bg-muted"}`}>
          <Microphone size={14} weight={listening ? "fill" : "duotone"} />
          {listening ? "Listening…" : "Speak"}
        </button>
        {sLabel && (
          <div className={`inline-flex items-center gap-2 px-3 py-1.5 border ${toneClass[sLabel.tone]}`} data-testid="pron-score">
            <CheckCircle size={14} weight="fill" /> {sLabel.label} · {pct}%
          </div>
        )}
      </div>
      {heard && !compact && (
        <div className="mt-3 text-xs">
          <span className="overline mr-2">You said</span>
          <span className="font-mono text-muted-foreground">"{heard}"</span>
        </div>
      )}
    </div>
  );
}
