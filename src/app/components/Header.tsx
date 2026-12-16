import { ArrowUpRight, Snowflake, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { CartDrawer } from './CartDrawer';

export function Header() {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const { user, profile, loading } = useAuth();
  const fullName = profile?.name?.trim()
    || user?.displayName?.trim()
    || user?.email?.split('@')[0]
    || '';
  const firstName = Array.from(fullName.split(/\s+/)[0] ?? '').slice(0, 10).join('');
  const accountLabel = loading && !firstName
    ? t('A carregar...')
    : user
      ? firstName || t('Minha conta')
      : t('Entrar');

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.08] bg-[#09090b]/80 backdrop-blur-xl">
      <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-0.5 max-[399px]:gap-1 max-[399px]:px-2 sm:gap-3 sm:px-6 md:gap-1 lg:gap-3">
        <button type="button" onClick={() => navigate('/')} className="flex shrink-0 items-center text-left">
          <img src="/assets/MascoteSemFundo.png" height={530} width={1627} alt="Zé Birita" className="-ml-1 h-[60px] w-auto max-[399px]:h-[52px] max-[359px]:h-[40px] sm:h-[72px]" />
        </button>

        <nav className="hidden items-center gap-1 md:flex lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:gap-2">
          <HeaderNavLink to="/#catalogo" tone="beer" label={t('Catálogo')} compact />
          <HeaderNavLink to="/OurWork" tone="ice" label={t('Como Funciona')} compact />
          <UberEatsLink compact />
        </nav>

        <div className="flex items-center gap-2 max-[399px]:gap-1 sm:gap-3">
          <motion.button
            type="button"
            onClick={() => setLanguage(language === 'pt' ? 'en' : 'pt')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            className="flex h-9 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-[10px] font-bold text-zinc-300 hover:border-amber-400/40 hover:text-amber-300 min-[520px]:w-auto min-[520px]:px-2.5 min-[520px]:text-xs"
            aria-label={language === 'pt' ? 'Switch to English' : 'Mudar para português'}
            title={language === 'pt' ? 'English' : 'Português'}
          >
            <span className="min-[520px]:hidden">{language.toUpperCase()}</span>
            <span className="hidden min-[520px]:inline">{language === 'pt' ? 'PT / EN' : 'EN / PT'}</span>
          </motion.button>
          <Link
                to={user ? '/minha-conta' : '/login'}
                aria-label={user ? t('Minha conta') : t('Entrar')}
                title={accountLabel}
                className="flex h-9 max-w-28 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 text-xs text-zinc-200 transition hover:border-amber-400/40 hover:text-amber-300 max-[519px]:max-w-[72px] max-[519px]:gap-1 max-[519px]:px-1.5 md:max-lg:max-w-[64px]"
              >
            <UserRound className="h-4 w-4 shrink-0" />
            <span className="max-w-[5.5rem] truncate max-[519px]:max-w-[4.25rem]">{accountLabel}</span>
          </Link>
          <CartDrawer />
        </div>
      </div>
      <nav aria-label={t('Navegação principal')} className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 border-t border-white/[0.05] px-3 py-1 text-[11px] leading-4 text-zinc-400 md:hidden">
        <HeaderNavLink to="/#catalogo" tone="beer" label={t('Catálogo')} compact />
        <HeaderNavLink to="/OurWork" tone="ice" label={t('Como Funciona')} compact />
        <UberEatsLink compact />
      </nav>
    </header>
  );
}

function UberEatsLink({ compact = false }: { compact?: boolean }) {
  return (
    <a
      href="https://www.order.store/store/ze-birita/iRH6uteAVgG1x-BytF3OPg"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Pedir no Uber Eats"
      className={`header-effect-link header-effect-link--uber relative isolate inline-flex shrink-0 items-center justify-center overflow-hidden whitespace-nowrap rounded-xl font-semibold transition-[transform,border-color,box-shadow,color] duration-200 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
        compact
          ? 'h-7 gap-1.5 rounded-lg px-2 text-[10px] lg:h-9 lg:gap-2 lg:rounded-xl lg:px-2.5 lg:text-xs'
          : 'h-9 gap-2 px-2.5 text-xs'
      }`}
    >
      <span className="header-effect-link__bubble header-effect-link__bubble--one" aria-hidden="true" />
      <span className="header-effect-link__bubble header-effect-link__bubble--two" aria-hidden="true" />
      <span className="header-effect-link__bubble header-effect-link__bubble--three" aria-hidden="true" />
      <span className="header-effect-link__sheen header-effect-link__sheen--green" aria-hidden="true" />
      <span className="relative z-10 inline-flex items-center gap-1.5">
        Uber Eats
        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
      </span>
    </a>
  );
}

function HeaderNavLink({
  to,
  tone,
  label,
  compact = false,
}: {
  to: string;
  tone: 'beer' | 'ice';
  label: string;
  compact?: boolean;
}) {
  return (
    <Link
      to={to}
      className={`header-effect-link header-effect-link--${tone} relative isolate inline-flex shrink-0 items-center justify-center overflow-hidden whitespace-nowrap font-semibold transition-[transform,border-color,box-shadow,color] duration-200 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
        compact
          ? 'h-7 rounded-lg px-2.5 py-1 text-[11px] lg:h-9 lg:rounded-xl lg:px-3.5 lg:py-1.5 lg:text-sm'
          : 'h-9 rounded-xl px-3.5 py-1.5 text-sm'
      }`}
    >
      {tone === 'beer' ? (
        <>
          <span className="header-effect-link__bubble header-effect-link__bubble--one" aria-hidden="true" />
          <span className="header-effect-link__bubble header-effect-link__bubble--two" aria-hidden="true" />
          <span className="header-effect-link__bubble header-effect-link__bubble--three" aria-hidden="true" />
        </>
      ) : (
        <>
          <Snowflake className="header-effect-link__crystal header-effect-link__crystal--one" aria-hidden="true" />
          <Snowflake className="header-effect-link__crystal header-effect-link__crystal--two" aria-hidden="true" />
        </>
      )}
      <span className="header-effect-link__sheen" aria-hidden="true" />
      <span className="relative z-10">{label}</span>
    </Link>
  );
}
