import { useAuth } from "../context/AuthContext";
import { useProgress } from "../context/ProgressContext";
import { BADGE_META, LANGUAGES } from "../lib/mockData";

export default function Profile() {
  const { user } = useAuth();
  const { progress, language } = useProgress();
  const lang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  return (
    <div className="space-y-10" data-testid="profile-page">
      <div>
        <div className="overline">Profile</div>
        <h1 className="font-serif text-4xl md:text-5xl tracking-tight mt-2">{user?.name}</h1>
        <p className="text-muted-foreground mt-2 font-mono text-xs">{user?.email}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border border-border bg-card p-6">
          <div className="overline">Studying</div>
          <div className="font-serif text-3xl mt-2">{lang.name}</div>
        </div>
        <div className="border border-border bg-card p-6">
          <div className="overline">Total XP</div>
          <div className="font-serif text-3xl mt-2">{progress.xp}</div>
        </div>
        <div className="border border-border bg-card p-6">
          <div className="overline">Day streak</div>
          <div className="font-serif text-3xl mt-2">{progress.streak}</div>
        </div>
      </div>

      <div>
        <div className="overline mb-4">All achievements</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(BADGE_META).map(([k, meta]) => {
            const earned = progress.badges?.includes(k);
            return (
              <div key={k} className={`border p-4 ${earned ? "border-primary" : "border-border opacity-50"}`}>
                <div className="overline">{meta.tag}</div>
                <div className="font-serif text-xl mt-2">{meta.name}</div>
                <div className="text-xs text-muted-foreground mt-1">{meta.description}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
