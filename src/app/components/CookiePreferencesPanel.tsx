import { useCookieConsent } from '../context/CookieConsentContext';
import { useLanguage } from '../context/LanguageContext';

export function CookiePreferencesPanel() {
  const { choice, saveChoice, storageError } = useCookieConsent();
  const { t } = useLanguage();

  return (
    <div className="mt-6 rounded-2xl border border-sky-300/15 bg-sky-300/[0.04] p-5">
      <h3 className="font-bold text-white">{t('Gerir preferências')}</h3>
      <p className="mt-2 text-sm leading-6 text-zinc-300">
        {t('A escolha é guardada em localStorage, não num cookie. “Aceitar Todos” não ativa ferramentas adicionais enquanto não existirem scripts opcionais no site. Pode alterar esta decisão nesta página.')}
      </p>
      <p className="mt-2 text-xs text-zinc-400" aria-live="polite">
        {choice === 'essential'
          ? t('Preferência atual: apenas essenciais.')
          : choice === 'all'
            ? t('Preferência atual: aceitar todos.')
            : t('Ainda não escolheu uma preferência.')}
      </p>
      {storageError && (
        <p role="alert" className="mt-2 text-sm text-rose-300">
          {t('Não foi possível guardar a sua escolha neste navegador. O catálogo e o checkout continuam disponíveis.')}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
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
    </div>
  );
}
