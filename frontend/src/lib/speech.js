// Levenshtein similarity for pronunciation scoring
// Returns a value between 0 and 1.
export function similarity(a, b) {
  const s = (a || "").toLowerCase().trim();
  const t = (b || "").toLowerCase().trim();
  if (!s && !t) return 1;
  if (!s || !t) return 0;
  const m = s.length, n = t.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  const dist = dp[m][n];
  return 1 - dist / Math.max(m, n);
}

export function scoreLabel(p) {
  if (p >= 0.9) return { label: "Excellent", tone: "emerald" };
  if (p >= 0.75) return { label: "Good", tone: "primary" };
  if (p >= 0.5) return { label: "Close", tone: "amber" };
  return { label: "Try again", tone: "destructive" };
}

// Speech recognition is Chrome/Edge only via webkitSpeechRecognition
export function isSpeechSupported() {
  if (typeof window === "undefined") return false;
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function createRecognizer(lang = "en-US") {
  if (!isSpeechSupported()) return null;
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const r = new Rec();
  r.lang = lang;
  r.interimResults = false;
  r.maxAlternatives = 3;
  return r;
}
