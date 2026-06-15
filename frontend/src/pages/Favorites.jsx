import { useEffect, useState } from "react";
import api from "../lib/api";
import { Heart, SpeakerHigh } from "@phosphor-icons/react";
import { LANGUAGES } from "../lib/mockData";
import { speak } from "../lib/tts";
import { toast } from "sonner";

export default function Favorites() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try { const { data } = await api.get("/favorites"); setItems(data); }
    catch (_) {}
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const remove = async (it) => {
    try {
      await api.post("/favorites/toggle", { word_id: it.word_id, word: it.word, translation: it.translation, language: it.language });
      toast.success("Removed");
      load();
    } catch { toast.error("Failed"); }
  };

  return (
    <div className="space-y-10" data-testid="favorites-page">
      <div>
        <div className="overline">Saved words</div>
        <h1 className="font-serif text-4xl md:text-5xl tracking-tight mt-2 flex items-center gap-3">
          <Heart size={32} weight="duotone" className="text-primary"/> Favorites
        </h1>
      </div>

      {loading ? <div className="text-sm text-muted-foreground">loading…</div> :
        items.length === 0 ? <div className="text-sm text-muted-foreground">No favorites yet. Tap the heart on any flashcard.</div> :
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map(it => {
            const tag = (LANGUAGES.find(l => l.code === it.language) || LANGUAGES[0]).tag;
            return (
              <div key={it.word_id} className="border border-border bg-card p-5 flex items-center gap-4">
                <button onClick={() => speak(it.word, tag)} className="p-3 border border-border hover:bg-muted"><SpeakerHigh size={16}/></button>
                <div className="flex-1">
                  <div className="font-serif text-2xl">{it.word}</div>
                  <div className="font-mono text-xs text-muted-foreground">{it.translation} · {it.language}</div>
                </div>
                <button onClick={() => remove(it)} data-testid={`fav-remove-${it.word_id}`} className="text-xs text-primary hover:underline">remove</button>
              </div>
            );
          })}
        </div>}
    </div>
  );
}
