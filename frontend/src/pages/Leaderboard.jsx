import { useEffect, useState } from "react";
import api from "../lib/api";
import { Trophy } from "@phosphor-icons/react";

export default function Leaderboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      try { const { data } = await api.get("/leaderboard"); setItems(data); }
      catch (_) {}
      finally { setLoading(false); }
    })();
  }, []);
  return (
    <div className="space-y-10" data-testid="leaderboard-page">
      <div>
        <div className="overline">Top scholars</div>
        <h1 className="font-serif text-4xl md:text-5xl tracking-tight mt-2 flex items-center gap-3">
          <Trophy size={36} weight="duotone" className="text-primary"/> Leaderboard
        </h1>
      </div>

      <div className="border border-border bg-card">
        <div className="grid grid-cols-12 px-6 py-3 border-b border-border font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          <div className="col-span-1">#</div>
          <div className="col-span-6">Scholar</div>
          <div className="col-span-2 text-right">Streak</div>
          <div className="col-span-3 text-right">XP</div>
        </div>
        {loading ? (
          <div className="p-8 text-sm text-muted-foreground">loading…</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-sm text-muted-foreground">No data yet. Be the first.</div>
        ) : items.map((it, i) => (
          <div key={it.user_id} className="grid grid-cols-12 px-6 py-4 border-b border-border last:border-0 items-center hover:bg-muted/40 transition" data-testid={`leader-row-${i}`}>
            <div className="col-span-1 font-serif text-2xl">{i + 1}</div>
            <div className="col-span-6 flex items-center gap-3">
              {it.picture
                ? <img src={it.picture} alt="" className="w-8 h-8 object-cover border border-border" />
                : <div className="w-8 h-8 bg-muted flex items-center justify-center text-xs">{(it.name || "U")[0]}</div>}
              <div className="text-sm">{it.name || "Anonymous"}</div>
            </div>
            <div className="col-span-2 text-right font-mono text-sm">{it.streak}</div>
            <div className="col-span-3 text-right font-serif text-2xl">{it.xp}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
