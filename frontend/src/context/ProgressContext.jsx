import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../lib/api";
import { useAuth } from "./AuthContext";

const ProgressCtx = createContext(null);

const DEFAULT = {
  xp: 0, words_learned: 0, lessons_completed: 0, minutes: 0,
  streak: 0, accuracy: 0, language: "spanish",
  weekly: [0,0,0,0,0,0,0], badges: [],
};

export function ProgressProvider({ children }) {
  const { user } = useAuth();
  const [progress, setProgress] = useState(DEFAULT);
  const [language, setLanguage] = useState(() => localStorage.getItem("ls_lang") || "spanish");

  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await api.get("/progress");
      setProgress({ ...DEFAULT, ...data });
      if (data.language) {
        setLanguage(data.language);
        localStorage.setItem("ls_lang", data.language);
      }
    } catch (_) {}
  }, [user]);

  useEffect(() => { if (user) refresh(); }, [user, refresh]);

  const update = async (delta) => {
    if (!user) return;
    await api.post("/progress/update", delta);
    refresh();
  };

  const chooseLanguage = async (lang) => {
    setLanguage(lang);
    localStorage.setItem("ls_lang", lang);
    if (user) {
      try { await api.post("/user/language", { language: lang }); } catch (_) {}
    }
  };

  return (
    <ProgressCtx.Provider value={{ progress, language, chooseLanguage, update, refresh }}>
      {children}
    </ProgressCtx.Provider>
  );
}

export const useProgress = () => useContext(ProgressCtx);
