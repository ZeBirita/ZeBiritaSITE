import { Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { Header } from './components/Header';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { Toaster } from 'sonner';
import { SplashScreen } from './components/SplashScreen';
import { BusinessFooter } from './components/BusinessFooter';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { CookieConsentProvider } from './context/CookieConsentContext';

export function Root() {
  return (
    <LanguageProvider>
      <CookieConsentProvider>
        <CartProvider>
          <AuthProvider>
            <div className="relative isolate min-h-screen bg-background">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
                <div className="absolute -left-40 top-0 h-96 w-96 rounded-full bg-amber-500/[0.08] blur-3xl" />
                <div className="absolute -right-40 top-[36rem] h-96 w-96 rounded-full bg-sky-400/[0.06] blur-3xl" />
              </div>
              <Header />
              <main className="relative z-10 pt-20 max-[767px]:pt-32 max-[359px]:pt-36">
                <Suspense fallback={<div className="flex min-h-[50vh] items-center justify-center" role="status"><span className="h-7 w-7 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" /><span className="sr-only">A carregar...</span></div>}>
                  <Outlet />
                </Suspense>
              </main>
              <BusinessFooter />
              <CookieConsentBanner />
              <SplashScreen />
              <ScrollRestoration />
              <Toaster
                position="top-center"
                toastOptions={{
                  style: {
                    background: '#141414',
                    color: '#f5f5f5',
                    border: '1px solid rgba(212, 175, 55, 0.2)',
                  },
                }}
              />
            </div>
          </AuthProvider>
        </CartProvider>
      </CookieConsentProvider>
    </LanguageProvider>
  );
}
