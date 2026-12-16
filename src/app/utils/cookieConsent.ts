export const COOKIE_CONSENT_KEY = 'zebirita_cookie_consent';

export type CookieConsentChoice = 'essential' | 'all';

export function readCookieConsent(): CookieConsentChoice | null {
  try {
    const choice = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    return choice === 'essential' || choice === 'all' ? choice : null;
  } catch (error) {
    console.error('Não foi possível ler a preferência de armazenamento:', error);
    return null;
  }
}

export function saveCookieConsent(choice: CookieConsentChoice): void {
  window.localStorage.setItem(COOKIE_CONSENT_KEY, choice);
}

export function hasAnalyticsConsent(): boolean {
  try {
    return window.localStorage.getItem(COOKIE_CONSENT_KEY) === 'all';
  } catch (error) {
    console.error('Não foi possível verificar o consentimento analítico:', error);
    return false;
  }
}
