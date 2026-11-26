import { createContext, useContext, useState } from 'react';
import { en } from '../locales/en';
import { hi } from '../locales/hi';
import { pa } from '../locales/pa';

const DICTIONARIES = { en, hi, pa };
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem('agrisaathi_lang') || 'en');

  const setLang = (next) => {
    if (!DICTIONARIES[next]) return;
    setLangState(next);
    localStorage.setItem('agrisaathi_lang', next);
  };

  const t = DICTIONARIES[lang] || en;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
