import { Link } from 'react-router';
import { useCookieConsent } from '../context/CookieConsentContext';
import { useLanguage } from '../context/LanguageContext';

export function CookieConsentBanner() {
  const { choice, saveChoice, storageError } = useCookieConsent();
  const { t } = useLanguage();

  if (choice) return null;

  return (
    <aside
      aria-label={t('Preferências de armazenamento')}
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-3xl rounded-2xl border border-white/10 bg-[#121215]/95 p-4 shadow-2xl shadow-black/50 backdrop-blur-xl sm:inset-x-5 sm:bottom-5 sm:p-5"
    >
      <p className="text-sm leading-6 text-zinc-200">
        {t('Este site utiliza armazenamento local essencial para guardar o idioma, a cache do catálogo e as suas preferências. Não guardamos o carrinho neste dispositivo.')}
        {' '}
        <Link to="/legal#cookies" className="font-semibold text-sky-300 underline underline-offset-2 hover:text-sky-200">
          {t('Saiba mais')}
        </Link>
      </p>
      <p className="mt-2 text-xs leading-5 text-zinc-400">{t('Não existem ferramentas de análise ou marketing ativas no site neste momento.')}</p>
      {storageError && (
        <p role="alert" className="mt-2 text-sm text-rose-300">
          {t('Não foi possível guardar a sua escolha neste navegador. O catálogo e o checkout continuam disponíveis.')}
        </p>
      )}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => saveChoice('essential')}
          className="min-h-10 rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-zinc-200 transition hover:border-white/30 hover:bg-white/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
        >
          {t('Apenas Essenciais')}
        </button>
        <button
          type="button"
          onClick={() => saveChoice('all')}
          className="min-h-10 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
        >
          {t('Aceitar Todos')}
        </button>
      </div>
    </aside>
  );
}
