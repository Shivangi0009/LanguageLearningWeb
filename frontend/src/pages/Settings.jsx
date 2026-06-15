import { useTheme } from "../context/ThemeContext";
import { useProgress } from "../context/ProgressContext";
import { LANGUAGES } from "../lib/mockData";
import { toast } from "sonner";

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { language, chooseLanguage } = useProgress();

  return (
    <div className="space-y-10 max-w-2xl" data-testid="settings-page">
      <div>
        <div className="overline">Preferences</div>
        <h1 className="font-serif text-4xl md:text-5xl tracking-tight mt-2">Settings</h1>
      </div>

      <Section title="Appearance">
        <div className="flex gap-3">
          {["light", "dark"].map(t => (
            <button key={t} onClick={() => setTheme(t)} data-testid={`theme-${t}`}
              className={`px-6 py-3 border transition capitalize ${theme === t ? "border-primary text-primary" : "border-border hover:bg-muted"}`}>
              {t}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Learning language">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {LANGUAGES.map(l => (
            <button key={l.code} onClick={async () => { await chooseLanguage(l.code); toast.success(`Switched to ${l.name}`); }}
              data-testid={`set-lang-${l.code}`}
              className={`p-4 border transition text-left ${language === l.code ? "border-primary" : "border-border hover:bg-muted"}`}>
              <div className="font-mono text-xs text-muted-foreground">{l.flag}</div>
              <div className="font-serif text-xl mt-2">{l.name}</div>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Notifications">
        <label className="flex items-center gap-3 text-sm text-muted-foreground">
          <input type="checkbox" className="w-4 h-4 accent-primary" defaultChecked />
          Daily learning reminders (browser only — demo)
        </label>
      </Section>

      <Section title="Export">
        <button data-testid="export-progress" onClick={() => toast.message("Demo: PDF export would download here.")}
          className="border border-border px-6 py-3 hover:bg-muted text-sm">Export progress as PDF</button>
      </Section>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="border border-border bg-card p-6">
      <div className="overline mb-4">{title}</div>
      {children}
    </div>
  );
}
