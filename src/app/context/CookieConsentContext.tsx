import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import {
  readCookieConsent,
  saveCookieConsent,
  type CookieConsentChoice,
} from '../utils/cookieConsent';

interface CookieConsentContextValue {
  choice: CookieConsentChoice | null;
  saveChoice: (choice: CookieConsentChoice) => boolean;
  storageError: boolean;
}

const CookieConsentContext = createContext<CookieConsentContextValue | undefined>(undefined);

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<CookieConsentChoice | null>(readCookieConsent);
  const [storageError, setStorageError] = useState(false);

  const saveChoice = useCallback((nextChoice: CookieConsentChoice) => {
    try {
      saveCookieConsent(nextChoice);
      setChoice(nextChoice);
      setStorageError(false);
      return true;
    } catch (error) {
      console.error('Não foi possível guardar a preferência de armazenamento:', error);
      setStorageError(true);
      return false;
    }
  }, []);

  return (
    <CookieConsentContext.Provider value={{ choice, saveChoice, storageError }}>
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  const context = useContext(CookieConsentContext);
  if (!context) throw new Error('useCookieConsent must be used within CookieConsentProvider');
  return context;
}
