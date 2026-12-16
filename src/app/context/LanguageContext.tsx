import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { en } from '../../i18n/en';
import { pt } from '../../i18n/pt';

export type Language = 'pt' | 'en';

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (text: string) => string;
};

const translations: Record<Language, Readonly<Record<string, string>>> = { pt, en };

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    return window.localStorage.getItem('ze-birita-language') === 'en' ? 'en' : 'pt';
  });

  const setLanguage = (nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    window.localStorage.setItem('ze-birita-language', nextLanguage);
  };

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'pt-PT';
  }, [language]);

  const t = (text: string) => {
    if (language === 'pt' && !Object.prototype.hasOwnProperty.call(pt, text)) return text;
    return translations[language][text] ?? text;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}