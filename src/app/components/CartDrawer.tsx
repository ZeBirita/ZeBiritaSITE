import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2, UserRound } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../utils/price';
import { useAuth } from '../context/AuthContext';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';

export function CartDrawer() {
  const { cart, getTotal, getItemCount, updateQuantity, removeFromCart } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const total = getTotal();
  const minimumOrderFee = total >= 10 ? 0 : 10 - total;

  const continueToCheckout = () => {
    setOpen(false);
    navigate('/checkout');
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button type="button" aria-label={t('Carrinho')} className="relative flex h-9 min-w-10 items-center justify-center gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2 text-sm font-semibold text-amber-300 transition hover:bg-amber-400/20 sm:w-[120px] sm:px-3">
          <ShoppingCart className="h-4 w-4" />
          <span className="hidden sm:inline">{t('Carrinho')}</span>
          {getItemCount() > 0 && <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-bold text-black">{getItemCount()}</span>}
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full gap-0 border-white/10 bg-[#101012] p-0 text-white sm:max-w-md">
        <SheetHeader className="border-b border-white/10 p-5 pr-14">
          <SheetTitle className="text-left text-xl font-bold text-white">{t('Seu pedido')}</SheetTitle>
          <SheetDescription className="text-left text-zinc-400">
            {cart.length ? `${getItemCount()} ${t(getItemCount() === 1 ? 'unidade no carrinho' : 'unidades no carrinho')}` : t('Seu carrinho está vazio.')}
          </SheetDescription>
        </SheetHeader>
        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <ShoppingCart className="h-12 w-12 text-zinc-600" />
            <p className="text-zinc-400">{t('Escolha bebidas do cardápio e elas aparecem aqui.')}</p>
            <button type="button" onClick={() => { setOpen(false); navigate('/#catalogo'); }} className="rounded-xl bg-amber-400 px-5 py-3 font-bold text-black">{t('Ver Cardápio Gelado')}</button>
            {!user && (
              <button
                type="button"
                onClick={() => { setOpen(false); navigate('/login'); }}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:border-amber-400/30 hover:text-amber-300"
              >
                <UserRound className="h-4 w-4" /> {t('Entrar ou criar conta')}
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {cart.map((item) => (
                <article key={item.drink.id} className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <img src={item.drink.image} alt={item.drink.name} className="h-16 w-16 rounded-lg bg-white object-contain" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold">{t(item.drink.name.replaceAll('Combo', t('Combo')))}</p>
                    <p className="mt-1 text-sm font-bold text-amber-300">{formatPrice(item.drink.price * item.quantity)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button type="button" aria-label={t('Diminuir quantidade')} onClick={() => updateQuantity(item.drink.id, item.quantity - 1)} className="rounded-md border border-white/10 p-1.5 text-zinc-300"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="min-w-5 text-center text-sm">{item.quantity}</span>
                      <button type="button" aria-label={t('Aumentar quantidade')} onClick={() => updateQuantity(item.drink.id, item.quantity + 1)} className="rounded-md border border-white/10 p-1.5 text-zinc-300"><Plus className="h-3.5 w-3.5" /></button>
                      <button type="button" aria-label={t('Remover item')} onClick={() => removeFromCart(item.drink.id)} className="ml-auto p-1.5 text-red-300"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                </article>
              ))}

            </div>

            <div className="space-y-3 border-t border-white/10 bg-[#0b0b0c] p-5">
              <div className="flex justify-between text-sm text-zinc-400"><span>{t('Subtotal')}</span><span>{formatPrice(total)}</span></div>
              <div className="flex justify-between text-sm text-zinc-400"><span>{t('Taxa de pedido mínimo')}</span><span>{minimumOrderFee ? formatPrice(minimumOrderFee) : t('Grátis')}</span></div>
              <button
                type="button"
                onClick={continueToCheckout}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3.5 font-bold text-black transition hover:bg-amber-300"
              >
                {t('Finalizar Compra')} <ArrowRight className="h-4 w-4" />
              </button>
              {!user && (
                <button
                  type="button"
                  onClick={() => { setOpen(false); navigate('/login'); }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:border-amber-400/30 hover:text-amber-300"
                >
                  <UserRound className="h-4 w-4" /> {t('Entrar ou criar conta')}
                </button>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
