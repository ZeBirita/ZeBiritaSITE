import { useEffect, useMemo, useState } from 'react';
import { Search, ShieldCheck, Users, ClipboardList, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { subscribeAllOrders, getRegisteredCustomers, Order, OrderStatus, updateOrderStatus } from '../data/orders';
import { formatPrice } from '../utils/price';
import { useLanguage } from '../context/LanguageContext';
import { localizedErrorMessage } from '../utils/localizedError';
import { AdminMenu } from '../components/AdminMenu';

type OrderFilter = 'all' | 'open' | 'pending' | 'completed' | 'cancelled';
type AdminTab = 'orders' | 'customers' | 'menu';

const statusNames: Record<OrderStatus, string> = {
  pending: 'Pendente',
  preparing: 'Em preparo',
  delivering: 'Saiu para entrega',
  completed: 'Concluído',
  cancelled: 'Cancelado',
};
const transitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ['preparing', 'cancelled'],
  preparing: ['delivering', 'cancelled'],
  delivering: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

function displayDate(value: Order['createdAt'], locale: string, t: (text: string) => string) {
  if (!value) return t('Data indisponível');
  const date = value instanceof Date ? value : value.toDate();
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function displayAddress(address: Order['address'] | null | undefined, t: (text: string) => string) {
  if (!address || ![address.street, address.number, address.complement, address.postalCode, address.city].some(Boolean)) {
    return t('Endereço não informado');
  }
  return [
    `${address.street}${address.number ? `, ${address.number}` : ''}`,
    address.complement,
    `${address.postalCode} ${address.city}`.trim(),
  ].filter(Boolean).join(', ');
}

export function Admin() {
  const { language, t } = useLanguage();
  const [tab, setTab] = useState<AdminTab>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Record<string, unknown>[]>([]);
  const [filter, setFilter] = useState<OrderFilter>('all');
  const [search, setSearch] = useState('');
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingCustomers, setLoadingCustomers] = useState(true);

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeAllOrders(
      (allOrders) => {
        if (!active) return;
        setOrders(allOrders);
        setLoadingOrders(false);
      },
      (error) => {
        if (!active) return;
        console.error('Não foi possível carregar os pedidos:', error);
        toast.error(localizedErrorMessage(error, 'Não foi possível carregar os dados administrativos.', t));
        setLoadingOrders(false);
      },
    );
    getRegisteredCustomers()
      .then((registeredCustomers) => {
        if (active) setCustomers(registeredCustomers as Record<string, unknown>[]);
      })
      .catch((error) => {
        if (!active) return;
        console.error('Não foi possível carregar os dados administrativos:', error);
        toast.error(localizedErrorMessage(error, 'Não foi possível carregar os dados administrativos.', t));
      })
      .finally(() => { if (active) setLoadingCustomers(false); });
    return () => { active = false; unsubscribe(); };
  }, []);

  const visibleOrders = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return orders.filter((order) => {
      const matchesFilter = filter === 'all'
        || (filter === 'open' && ['preparing', 'delivering'].includes(order.status))
        || (filter === 'pending' && order.status === 'pending')
        || (filter === 'completed' && order.status === 'completed')
        || (filter === 'cancelled' && order.status === 'cancelled');
      const matchesSearch = !term || [order.orderCode, order.userName, order.userPhone]
        .some((value) => value.toLocaleLowerCase().includes(term));
      return matchesFilter && matchesSearch;
    });
  }, [orders, filter, search]);

  const changeStatus = async (order: Order, status: OrderStatus) => {
    try {
      await updateOrderStatus(order.id, status);
      setOrders((current) => current.map((item) => item.id === order.id ? { ...item, status } : item));
      toast.success(`${t('Pedido')} ${order.orderCode} ${t('atualizado.')}`);
    } catch (error) {
      toast.error(localizedErrorMessage(error, 'Não foi possível atualizar o pedido.', t));
    }
  };

  return (
    <div className="min-h-screen px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="flex items-center gap-3 text-4xl font-bold text-primary"><ShieldCheck className="h-9 w-9" /> {t('Painel Administrativo')}</h1>
          <p className="mt-2 text-muted-foreground">{t('Gestão de pedidos, clientes e cardápio.')}</p>
        </div>

        <div className="mb-6 flex flex-wrap gap-2 border-b border-border">
          <button onClick={() => setTab('orders')} className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 ${tab === 'orders' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}><ClipboardList className="h-4 w-4" /> {t('Pedidos')} ({orders.length})</button>
          <button onClick={() => setTab('customers')} className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 ${tab === 'customers' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}><Users className="h-4 w-4" /> {t('Clientes')} ({customers.length})</button>
          <button onClick={() => setTab('menu')} className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 ${tab === 'menu' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}><BookOpen className="h-4 w-4" /> {t('Cardápio')}</button>
        </div>

        {tab === 'menu' ? <AdminMenu /> : (tab === 'orders' ? loadingOrders : loadingCustomers) ? <p className="py-10 text-center text-muted-foreground">{t('A carregar...')}</p> : tab === 'orders' ? (
          <>
            <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="relative block">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('Buscar código, nome ou telefone')} className="w-full rounded-lg border border-border bg-input-background py-3 pl-10 pr-4 outline-none focus:border-primary" />
              </label>
              <select value={filter} onChange={(event) => setFilter(event.target.value as OrderFilter)} className="rounded-lg border border-border bg-input-background px-4 py-3 outline-none focus:border-primary">
                <option value="all">{t('Todos')}</option>
                <option value="pending">{t('Pendentes')}</option>
                <option value="open">{t('Em andamento')}</option>
                <option value="completed">{t('Concluídos')}</option>
                <option value="cancelled">{t('Cancelados')}</option>
              </select>
            </div>
            {visibleOrders.length === 0 ? <p className="rounded-lg border border-border bg-card p-6 text-center text-muted-foreground">{t('Nenhum pedido encontrado.')}</p> : (
              <div className="space-y-4">
                {visibleOrders.map((order) => (
                  <article key={order.id} className="rounded-xl border border-border bg-card p-4 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h2 className="text-xl font-bold text-primary">{order.orderCode}</h2>
                        <p className="text-sm text-muted-foreground">{displayDate(order.createdAt, language === 'en' ? 'en-GB' : 'pt-PT', t)}</p>
                        <p className="mt-2 font-medium">{order.userName || t('Cliente')} · {order.userPhone || t('Sem telefone')}</p>
                        <p className="text-sm text-muted-foreground">{order.userEmail}</p>
                      </div>
                      <label className="text-sm text-muted-foreground">
                        {t('Estado')}
                        <select value={order.status} onChange={(event) => void changeStatus(order, event.target.value as OrderStatus)} disabled={transitions[order.status].length === 0} className="mt-1 block rounded-lg border border-border bg-input-background px-3 py-2 text-foreground disabled:opacity-60">
                          <option value={order.status}>{t(statusNames[order.status])}</option>
                          {transitions[order.status].map((status) => <option key={status} value={status}>{t(statusNames[status])}</option>)}
                        </select>
                      </label>
                    </div>
                    <ul className="my-4 space-y-1 border-y border-border py-3 text-sm">
                      {order.items.map((item) => <li key={item.id}>{item.quantity} × {t(item.name)} · {formatPrice(item.unitPrice)} {t('cada')}</li>)}
                    </ul>
                    <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                      <p>{t('Pagamento:')} {order.paymentMethod === 'mbway' ? 'MB Way' : order.paymentMethod === 'multibanco' ? t('Multibanco') : t('Dinheiro')}</p>
                      <p>{t('Telefone:')} {order.userPhone || '—'}</p>
                      <p className="sm:col-span-2">{t('Endereço:')} {displayAddress(order.address, t)}</p>
                      {order.notes && <p className="sm:col-span-2">{t('Observações:')} {order.notes}</p>}
                    </div>
                    <p className="mt-4 text-right text-xl font-bold">{t('Total:')} <span className="text-primary">{formatPrice(order.totalAmount)}</span></p>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : customers.length === 0 ? <p className="rounded-lg border border-border bg-card p-6 text-center text-muted-foreground">{t('Ainda não há clientes cadastrados.')}</p> : (
          <div className="space-y-3">
            {customers.map((customer, index) => {
              const customerAddress = customer.defaultAddress as Order['address'] | null;
              return (
                <article key={String(customer.uid ?? index)} className="rounded-xl border border-border bg-card p-4 sm:p-5">
                  <h2 className="font-bold">{String(customer.name || t('Sem nome'))}</h2>
                  <p className="text-sm text-muted-foreground">{String(customer.email || t('Sem e-mail'))} · {String(customer.phone || t('Sem telefone'))}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{displayAddress(customerAddress, t)}</p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
