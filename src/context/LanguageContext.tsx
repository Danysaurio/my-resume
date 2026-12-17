"use client";
import { createContext, useContext, useEffect, useSyncExternalStore, ReactNode } from "react";
import en from "@/locales/en.json";
import es from "@/locales/es.json";

type Lang = "en" | "es";
type Translations = typeof en;

interface LanguageContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => any;
}

const translations: Record<Lang, Translations> = { en, es };

const LanguageContext = createContext<LanguageContextType>({
  lang: "en",
  setLang: () => {},
  t: (key) => key,
});

function getNestedValue(obj: any, key: string): any {
  return key.split(".").reduce((acc, k) => acc?.[k], obj);
}

const LANG_EVENT = "langchange";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LANG_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LANG_EVENT, callback);
  };
}

function getSnapshot(): Lang {
  const saved = localStorage.getItem("lang");
  if (saved === "en" || saved === "es") return saved;
  return navigator.language.startsWith("es") ? "es" : "en";
}

function getServerSnapshot(): Lang {
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (newLang: Lang) => {
    localStorage.setItem("lang", newLang);
    window.dispatchEvent(new Event(LANG_EVENT));
  };

  const t = (key: string) => getNestedValue(translations[lang], key);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useTranslation = () => useContext(LanguageContext);
