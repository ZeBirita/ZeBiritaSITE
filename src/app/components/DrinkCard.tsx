import { Minus, Plus, ShoppingCart, X } from 'lucide-react';
import { Drink } from '../types';
import { useCart } from '../context/CartContext';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../utils/price';

interface DrinkCardProps {
  drink: Drink;
  isAvailable: boolean;
  isStoreOpen: boolean;
  isSyncPending: boolean;
  canAddToCart: boolean;
}

export function DrinkCard({ drink, isAvailable, isStoreOpen, isSyncPending, canAddToCart }: DrinkCardProps) {
  const { addToCart } = useCart();
  const [isExpanded, setIsExpanded] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const { t } = useLanguage();

  useEffect(() => {
    if (!isExpanded) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsExpanded(false);
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isExpanded]);

  const handleAddToCart = () => {
    if (!addToCart(drink, quantity)) {
      toast.error(
        !isStoreOpen
          ? t('Estamos fora do horário de funcionamento.')
          : !isAvailable
            ? t('Este produto está indisponível.')
            : t('Este produto está indisponível ou o cardápio ainda não foi sincronizado.'),
      );
      return;
    }
    toast.success(`${quantity}x ${drink.name} ${t(quantity === 1 ? 'adicionado ao carrinho!' : 'adicionados ao carrinho!')}`, {
      duration: 2000,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215] transition-colors hover:border-amber-400/25"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,.07),transparent_72%)] p-1.5 sm:p-2">
        <img
          src={drink.image}
          alt={drink.name}
          onClick={() => setIsExpanded(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') setIsExpanded(true);
          }}
          className="h-full w-full cursor-zoom-in rounded-xl object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {drink.featured && (
          <div className="absolute left-0 top-0 z-10 rounded-full border border-amber-200/35 bg-zinc-950/70 px-3 py-1.5 text-[10px] font-extrabold text-amber-50 shadow-lg shadow-black/50 ring-1 ring-black/30 backdrop-blur-2xl sm:left-4 sm:top-4 sm:px-3.5 sm:py-2 sm:text-xs">
            {t(drink.category === 'combo' || (Array.isArray(drink.category) && drink.category.includes('combo')) ? 'Combo Gelado' : 'Mais Pedido')}
          </div>
        )}
        {!canAddToCart && (
          <div className="absolute bottom-2 left-2 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-bold text-zinc-300 backdrop-blur sm:bottom-3 sm:left-3 sm:text-xs">
            {isSyncPending
              ? t('Sincronização pendente')
              : !isStoreOpen
              ? t('Fora do horário')
              : !isAvailable
                ? t('Indisponível')
                : t('Sincronização pendente')}
          </div>
        )}
      </div>

      {isExpanded && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Detalhes de ${drink.name}`}
          onClick={() => setIsExpanded(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-auto rounded-xl bg-card shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Fechar detalhes"
              onClick={() => setIsExpanded(false)}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-2 text-white transition-colors hover:bg-black/80"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={drink.image}
              alt={drink.name}
              className="max-h-[65vh] w-full object-contain"
            />
            <div className="p-5">
              <h2 className="text-xl font-bold text-foreground">{t(drink.name.replaceAll('Combo', t('Combo')))}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {drink.volume} • {t(drink.origin)}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                {t(drink.description)}
              </p>
              <span className="mt-4 block text-xl font-bold text-primary sm:text-2xl">
                {formatPrice(drink.price)}
              </span>
            </div>
          </div>
        </div>,
        document.body,
      )}

      <div className="flex flex-1 flex-col px-3 pb-3 pt-0.5 sm:px-4 sm:pb-4 sm:pt-1">
        <div className="mb-2 flex items-start justify-between">
          <div className="min-w-0">
            <h3 className="mb-1 line-clamp-2 min-h-10 text-sm font-bold text-zinc-100 transition-colors group-hover:text-amber-300 sm:text-base">
              {t(drink.name.replaceAll('Combo', t('Combo')))}
            </h3>
            <p className="text-[11px] text-zinc-500 sm:text-xs">
              {drink.volume} • {t(drink.origin)}
            </p>
          </div>
        </div>

        <p className="mt-1 hidden min-h-10 line-clamp-2 text-sm text-zinc-500 sm:block">
          {t(drink.description)}
        </p>

        {/*         <div className="flex flex-col sm:flex-row items-start justify-between mb-2 gap-2 sm:gap-0 pt-2 pb-2">
          <div className="flex gap-1">
            <Star className="w-4 h-4 fill-primary text-primary" />
            <span className="text-sm font-semibold text-foreground">
              {drink.rating}
            </span>
          </div>
          <span className="hidden sm:block text-xs text-muted-foreground">
            ({drink.reviews} avaliações)
          </span>
        </div> */}

        <div className="mt-auto flex flex-col gap-3 pt-4">
          <div className="flex items-center justify-between gap-1">
            <span className="text-lg font-extrabold text-amber-300 sm:text-2xl">
              {formatPrice(drink.price)}
            </span>
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-black/20 p-0.5">
              <button type="button" aria-label={t('Diminuir quantidade')} onClick={() => setQuantity((current) => Math.max(1, current - 1))} className="rounded-md p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white">
                <Minus className="h-3 w-3" />
              </button>
              <span className="min-w-4 text-center text-xs font-semibold">{quantity}</span>
              <button type="button" aria-label={t('Aumentar quantidade')} onClick={() => setQuantity((current) => Math.min(99, current + 1))} className="rounded-md p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white">
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
          <div className="w-full">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAddToCart}
              disabled={!canAddToCart}
              aria-disabled={!canAddToCart}
              aria-label={canAddToCart ? t('Adicionar') : isSyncPending ? t('Sincronização pendente') : !isStoreOpen ? t('Fora do horário') : t('Indisponível')}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-2 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 sm:py-3 sm:text-sm"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="truncate">
                {canAddToCart
                  ? t('Adicionar')
                  : isSyncPending
                    ? t('Sincronização pendente')
                    : !isStoreOpen
                    ? t('Fora do horário')
                    : !isAvailable
                      ? t('Indisponível')
                      : t('Sincronizando...')}
              </span>
            </motion.button>

          </div>
        </div>
      </div>
    </motion.div>
  );
}
