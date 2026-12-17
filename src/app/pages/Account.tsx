import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Loader2, LogOut, PackageCheck, RefreshCw, Save, Shield, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { Address, newAddress } from '../types';
import { Order, OrderStatus, subscribeOrdersForUser } from '../data/orders';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/price';
import { useLanguage } from '../context/LanguageContext';
import { localizedErrorMessage } from '../utils/localizedError';
import { legalBusinessInfo } from '../config/legalBusinessInfo';

const statusNames: Record<OrderStatus, string> = {
  pending: 'Pendente',
  preparing: 'Em preparo',
  delivering: 'Saiu para entrega',
  completed: 'Concluído',
  cancelled: 'Cancelado',
};

type OrderSyncStatus = 'syncing' | 'synced' | 'error';

function formatDate(value: Order['createdAt'], locale: string, t: (text: string) => string) {
  if (!value) return t('Data indisponível');
  const date = value instanceof Date ? value : value.toDate();
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function formatAddress(address: Address, t: (text: string) => string) {
  const street = [address.street, address.number].filter(Boolean).join(', ');
  const city = [address.postalCode, address.city].filter(Boolean).join(' ');
  const parts = [
    street,
    address.complement,
    city,
  ].filter(Boolean);
  return parts.some(Boolean) ? parts.join(', ') : t('Endereço não informado');
}

export function Account() {
  const { user, profile, isAdmin, saveProfile, signOutUser } = useAuth();
  const { drinks, addToCart } = useCart();
  const { language, t } = useLanguage();
  const translateRef = useRef(t);
  translateRef.current = t;
  const activeUserIdRef = useRef<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState<Address>(newAddress);
  const [orders, setOrders] = useState<Order[]>([]);
  const [syncStatus, setSyncStatus] = useState<OrderSyncStatus>('syncing');
  const [syncError, setSyncError] = useState('');
  const [hasFinishedInitialCheck, setHasFinishedInitialCheck] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setPhone(profile.phone);
    setAddress(profile.defaultAddress ?? newAddress);
  }, [profile]);

  useEffect(() => {
    const userId = user?.uid;
    if (!userId) {
      activeUserIdRef.current = null;
      setOrders([]);
      setSyncStatus('syncing');
      setSyncError('');
      setHasFinishedInitialCheck(false);
      return;
    }

    if (activeUserIdRef.current !== userId) {
      activeUserIdRef.current = userId;
      setOrders([]);
      setHasFinishedInitialCheck(false);
    }

    let active = true;
    let hasTimedOut = false;
    let unsubscribe: (() => void) | undefined;
    const timeoutId = window.setTimeout(() => {
      if (!active) return;
      hasTimedOut = true;
      setHasFinishedInitialCheck(true);
      setSyncStatus('error');
      setSyncError(translateRef.current(
        'Não foi possível sincronizar pedidos em 10 segundos. Os dados em cache foram mantidos.',
      ));
    }, 10_000);

    setSyncStatus('syncing');
    setSyncError('');

    try {
      unsubscribe = subscribeOrdersForUser(
        userId,
        (nextOrders, fromCache) => {
          if (!active) return;
          setOrders(nextOrders);

          if (fromCache) {
            if (nextOrders.length > 0) setHasFinishedInitialCheck(true);
            if (!hasTimedOut) {
              setSyncError('');
              setSyncStatus('syncing');
            }
            return;
          }

          hasTimedOut = false;
          window.clearTimeout(timeoutId);
          setHasFinishedInitialCheck(true);
          setSyncError('');
          setSyncStatus('synced');
        },
        (error) => {
          if (!active) return;
          window.clearTimeout(timeoutId);
          console.error('Não foi possível sincronizar o histórico de pedidos:', error);
          setHasFinishedInitialCheck(true);
          setSyncStatus('error');
          setSyncError(translateRef.current(
            localizedErrorMessage(
              error,
              'Falha ao sincronizar pedidos. Verifique a ligação ou as permissões do Firestore; os dados em cache foram mantidos.',
              translateRef.current,
            ),
          ));
        },
      );
    } catch (error) {
      window.clearTimeout(timeoutId);
      console.error('Não foi possível iniciar a sincronização do histórico de pedidos:', error);
      setHasFinishedInitialCheck(true);
      setSyncStatus('error');
      setSyncError(translateRef.current(
        localizedErrorMessage(
          error,
          'Falha ao sincronizar pedidos. Verifique a ligação ou as permissões do Firestore; os dados em cache foram mantidos.',
          translateRef.current,
        ),
      ));
    }

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
      unsubscribe?.();
    };
  }, [user?.uid, retryAttempt]);

  const orderSyncLabel = syncStatus === 'syncing'
    ? 'Sincronizando pedidos...'
    : syncStatus === 'synced'
      ? 'Pedidos atualizados'
      : 'Falha na sincronização dos pedidos';
  const showInitialOrderLoading = !hasFinishedInitialCheck && orders.length === 0;

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      await saveProfile({ name: name.trim(), phone: phone.trim(), defaultAddress: address });
      toast.success(t('Os seus dados foram guardados.'));
    } catch (error) {
      toast.error(localizedErrorMessage(error, 'Não foi possível guardar os dados.', t));
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch (error) {
      toast.error(localizedErrorMessage(error, 'Não foi possível sair da conta.', t));
    }
  };

  const copyEmailDetail = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(t('Copiado para a área de transferência.'));
    } catch (error) {
      console.error('Não foi possível copiar:', error);
      toast.error(t('Não foi possível copiar. Selecione e copie o texto manualmente.'));
    }
  };

  const orderAgain = (order: Order) => {
    let added = 0;
    let unavailable = 0;
    for (const item of order.items) {
      const drink = drinks.find((candidate) => candidate.id === item.id);
      if (drink && addToCart(drink, item.quantity)) added += item.quantity;
      else unavailable += item.quantity;
    }
    if (added) {
      const label = added === 1 ? 'unidade adicionada ao carrinho.' : 'unidades adicionadas ao carrinho.';
      toast.success(`${added} ${t(label)}`);
    }
    if (unavailable) {
      const label = unavailable === 1
        ? 'unidade não pôde ser adicionada (indisponível ou fora do horário).'
        : 'unidades não puderam ser adicionadas (indisponíveis ou fora do horário).';
      toast.error(`${unavailable} ${t(label)}`);
    }
  };

  const deletionSubject = t('Pedido de exclusão de conta');
  const gmailParams = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: legalBusinessInfo.email,
    su: deletionSubject,
  });

  return (
    <div className="min-h-screen px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-primary">{t('Minha Conta')}</h1>
            <p className="mt-2 text-muted-foreground">{profile?.email}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isAdmin && <Link to="/admin" className="inline-flex items-center gap-2 rounded-lg border border-primary/40 px-4 py-2 text-primary hover:bg-primary/10"><Shield className="h-4 w-4" /> {t('Painel ADM')}</Link>}
            <button onClick={() => void handleSignOut()} className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 hover:border-primary/50"><LogOut className="h-4 w-4" /> {t('Sair')}</button>
          </div>
        </div>

        <section className="mb-8 rounded-xl border border-border bg-card p-5 sm:p-7">
          <h2 className="mb-5 flex items-center gap-2 text-2xl font-bold"><ShoppingBag className="h-6 w-6 text-primary" /> {t('Meus Dados e Endereço')}</h2>
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm">{t('Nome')}
                <input required value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-lg border border-border bg-input-background px-4 py-3 outline-none focus:border-primary" />
              </label>
              <label className="text-sm">{t('E-mail')}
                <input disabled value={profile?.email ?? ''} className="mt-2 w-full rounded-lg border border-border bg-secondary px-4 py-3 text-muted-foreground" />
              </label>
              <label className="text-sm">{t('Telefone / WhatsApp')}
                <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" placeholder="+351 912 345 678" className="mt-2 w-full rounded-lg border border-border bg-input-background px-4 py-3 outline-none focus:border-primary" />
              </label>
              <label className="text-sm">{t('Rua / Endereço')}
                <input value={address.street} onChange={(event) => setAddress({ ...address, street: event.target.value })} className="mt-2 w-full rounded-lg border border-border bg-input-background px-4 py-3 outline-none focus:border-primary" />
              </label>
              <label className="text-sm">{t('Número')}
                <input value={address.number} onChange={(event) => setAddress({ ...address, number: event.target.value })} className="mt-2 w-full rounded-lg border border-border bg-input-background px-4 py-3 outline-none focus:border-primary" />
              </label>
              <label className="text-sm">{t('Complemento')}
                <input value={address.complement ?? ''} onChange={(event) => setAddress({ ...address, complement: event.target.value })} className="mt-2 w-full rounded-lg border border-border bg-input-background px-4 py-3 outline-none focus:border-primary" />
              </label>
              <label className="text-sm">{t('Cidade')}
                <input value={address.city} onChange={(event) => setAddress({ ...address, city: event.target.value })} className="mt-2 w-full rounded-lg border border-border bg-input-background px-4 py-3 outline-none focus:border-primary" />
              </label>
              <label className="text-sm">{t('Código postal')}
                <input value={address.postalCode} onChange={(event) => setAddress({ ...address, postalCode: event.target.value })} className="mt-2 w-full rounded-lg border border-border bg-input-background px-4 py-3 outline-none focus:border-primary" />
              </label>
            </div>
            <button disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-50"><Save className="h-4 w-4" /> {saving ? t('A guardar...') : t('Guardar dados')}</button>
          </form>
        </section>

        <section className="mb-8 rounded-xl border border-border bg-card p-5 sm:p-7">
          <h2 className="mb-5 flex items-center gap-2 text-2xl font-bold">
            <PackageCheck className="h-6 w-6 text-primary" />
            {t('Meus Pedidos')}
            <span
              aria-label={t(orderSyncLabel)}
              title={t(orderSyncLabel)}
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                syncStatus === 'syncing'
                  ? 'animate-pulse bg-orange-400'
                  : syncStatus === 'synced'
                    ? 'bg-green-500'
                    : 'bg-red-500'
              }`}
            />
          </h2>

          {syncStatus === 'syncing' && (
            <p role="status" className="mb-4 text-sm text-muted-foreground">
              {t('A verificar a ligação ao servidor. O histórico em cache, quando disponível, continua visível.')}
            </p>
          )}

          {syncStatus === 'error' && (
            <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
              <p>{syncError}</p>
              <button
                type="button"
                onClick={() => setRetryAttempt((attempt) => attempt + 1)}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-red-300/40 px-3 py-2 font-medium hover:bg-red-500/10"
              >
                <RefreshCw className="h-4 w-4" />
                {t('Tentar novamente')}
              </button>
            </div>
          )}

          {showInitialOrderLoading ? (
            <p role="status" className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t('A carregar o histórico...')}
            </p>
          ) : orders.length === 0 && syncStatus !== 'error' ? (
            <p className="text-muted-foreground">{t('Ainda não tem pedidos registados.')}</p>
          ) : orders.length > 0 ? (
            <div className="space-y-4">
              {orders.map((order) => (
                <article key={order.id} className="rounded-lg border border-border p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-primary">{order.orderCode}</h3>
                      <p className="text-sm text-muted-foreground">{formatDate(order.createdAt, language === 'en' ? 'en-GB' : 'pt-PT', t)}</p>
                    </div>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">{t(statusNames[order.status] ?? order.status)}</span>
                  </div>
                  <ul className="my-3 space-y-1 text-sm">
                    {order.items.map((item) => <li key={item.id}>{item.quantity} × {t(item.name)} — {formatPrice(item.unitPrice)}</li>)}
                  </ul>
                  <div className="space-y-1 border-t border-border pt-3 text-sm text-muted-foreground">
                    <p>{t('Pagamento:')} {order.paymentMethod === 'mbway' ? 'MB Way' : order.paymentMethod === 'multibanco' ? t('Multibanco') : t('Dinheiro')}</p>
                    <p>{t('Entrega:')} {formatAddress(order.address, t)}</p>
                    <p className="text-lg font-bold text-foreground">{t('Total:')} {formatPrice(order.totalAmount)}</p>
                  </div>
                  <button onClick={() => orderAgain(order)} className="mt-4 rounded-lg border border-primary/40 px-4 py-2 font-medium text-primary hover:bg-primary/10">{t('Pedir Novamente')}</button>
                </article>
              ))}
            </div>
          ) : null}
        </section>

        <section className="rounded-xl border border-red-500/30 bg-card p-5 sm:p-7">
          <h2 className="text-xl font-bold">{t('Excluir Conta')}</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            {t('Para pedir a exclusão da conta e dos seus dados pessoais, envie-nos um e-mail. O pedido é tratado pelo responsável; a exclusão não é automática. Alguns registos podem ter de ser conservados por obrigação legal.')}
          </p>
          <div className="mt-4 flex flex-col items-start gap-5 lg:flex-row lg:gap-8">
            <a
              href={`mailto:${legalBusinessInfo.email}?subject=${encodeURIComponent(deletionSubject)}`}
              className="inline-flex min-h-11 items-center rounded-lg border border-red-400/50 px-4 py-2 font-semibold text-red-300 hover:bg-red-500/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-300"
            >
              {t('Solicitar exclusão de conta por e-mail')}
            </a>
            <div className="min-w-0 text-sm">
              <p className="text-muted-foreground">{t('Se o botão não funcionar ou se preferir, copie os dados abaixo ou abra o Gmail.')}</p>
              <div className="mt-3 space-y-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="break-all">{t('E-mail')}: {legalBusinessInfo.email}</span>
                  <button type="button" onClick={() => void copyEmailDetail(legalBusinessInfo.email)} className="min-h-11 text-primary underline underline-offset-2">{t('Copiar e-mail')}</button>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>{t('Assunto')}: {deletionSubject}</span>
                  <button type="button" onClick={() => void copyEmailDetail(deletionSubject)} className="min-h-11 text-primary underline underline-offset-2">{t('Copiar assunto')}</button>
                </div>
              </div>
              <a href={`https://mail.google.com/mail/?${gmailParams.toString()}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center text-primary underline underline-offset-2">{t('Abrir no Gmail (nova aba)')}</a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
