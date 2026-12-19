import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CalendarClock, Package, RefreshCw, Save, Search, Sheet } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { drinks } from '../data/drinks';

type MenuProduct = { id: string; available: boolean; price: number };
type MenuHours = { day: string; closed: boolean; opensAt: string; closesAt: string };
type MenuData = { products: MenuProduct[]; hours: MenuHours[] };
type MenuChange =
  | ({ type: 'product'; expected: Pick<MenuProduct, 'available' | 'price'> } & MenuProduct)
  | ({ type: 'hours'; expected: Pick<MenuHours, 'closed' | 'opensAt' | 'closesAt'> } & MenuHours);

class MenuRequestError extends Error {
  constructor(readonly status: number) {
    super(`Menu API: HTTP ${status}`);
  }
}

const dayLabels: Record<string, string> = {
  segunda: 'Segunda-feira:', 'segunda-feira': 'Segunda-feira:', monday: 'Segunda-feira:',
  terca: 'Terça-feira:', 'terca-feira': 'Terça-feira:', tuesday: 'Terça-feira:',
  quarta: 'Quarta-feira:', 'quarta-feira': 'Quarta-feira:', wednesday: 'Quarta-feira:',
  quinta: 'Quinta-feira:', 'quinta-feira': 'Quinta-feira:', thursday: 'Quinta-feira:',
  sexta: 'Sexta-feira:', 'sexta-feira': 'Sexta-feira:', friday: 'Sexta-feira:',
  sabado: 'Sábado:', saturday: 'Sábado:', domingo: 'Domingo:', sunday: 'Domingo:',
};

const inputClassName = 'mt-1.5 block min-h-11 w-full min-w-0 rounded-xl border border-border bg-input-background px-3 py-2 text-foreground outline-none transition focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-40';
const saveButtonClassName = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary transition hover:border-primary hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50';
const checkLabelClassName = 'flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border bg-input-background px-3 py-2 text-sm transition hover:border-primary/40';
const checkboxClassName = 'h-4 w-4 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

function completeTimeMinutes(value: string) {
  const match = /^(\d{1,2}):?$/.exec(value);
  if (!match || Number(match[1]) > 23) return value;
  return `${match[1].padStart(2, '0')}:00`;
}

function updateTimeMinutes(value: string, previous: string) {
  const nextTime = /^(\d{2}):\d{2}$/.exec(value);
  const previousTime = /^(\d{2}):\d{2}$/.exec(previous);
  if (nextTime && previousTime && nextTime[1] !== previousTime[1]) return `${nextTime[1]}:00`;
  return completeTimeMinutes(value);
}

function isMenuData(value: unknown): value is MenuData {
  if (!value || typeof value !== 'object') return false;
  const data = value as Record<string, unknown>;
  return Array.isArray(data.products) && Array.isArray(data.hours)
    && data.products.every((item: unknown) => {
      if (!item || typeof item !== 'object') return false;
      const product = item as Record<string, unknown>;
      return typeof product.id === 'string' && typeof product.available === 'boolean'
        && typeof product.price === 'number' && Number.isFinite(product.price);
    })
    && data.hours.every((item: unknown) => {
      if (!item || typeof item !== 'object') return false;
      const hours = item as Record<string, unknown>;
      return typeof hours.day === 'string' && typeof hours.closed === 'boolean'
        && typeof hours.opensAt === 'string' && typeof hours.closesAt === 'string';
    });
}

function formatPrice(value: number) {
  return value.toFixed(2).replace('.', ',');
}

function normalizePriceInput(value: string) {
  const normalized = value.replace(/\./g, ',');
  if (/[^\d,]/.test(normalized)) return normalized;
  const separator = normalized.indexOf(',');
  if (separator === -1) return normalized;
  const integer = normalized.slice(0, separator);
  const fraction = normalized.slice(separator + 1).replace(/,/g, '').slice(0, 2);
  return `${integer},${fraction}`;
}

function formatPriceInput(value: string) {
  const normalized = normalizePriceInput(value);
  if (!/^\d+(?:,\d{0,2})?$/.test(normalized)) return normalized;
  const parsed = Number(normalized.replace(',', '.'));
  return Number.isFinite(parsed) && parsed <= 1000000 ? formatPrice(parsed) : normalized;
}

function ProductEditor({ product, save }: { product: MenuProduct; save: (change: MenuChange) => Promise<boolean> }) {
  const { t } = useLanguage();
  const [price, setPrice] = useState(formatPrice(product.price));
  const [available, setAvailable] = useState(product.available);
  const [expected, setExpected] = useState({ available: product.available, price: product.price });
  const [saving, setSaving] = useState(false);
  const name = drinks.find((drink) => drink.id === product.id)?.name;
  const productName = name ? t(name) : `${t('Produto')} #${product.id}`;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = price.trim();
    const parsedPrice = Number(trimmed.replace(',', '.'));
    if (!/^\d+(?:,\d{0,2})?$/.test(trimmed) || !Number.isFinite(parsedPrice) || parsedPrice > 1000000) {
      toast.error(t('Introduza um preço válido com até duas casas decimais.'));
      return;
    }
    setSaving(true);
    try {
      if (await save({ type: 'product', id: product.id, available, price: parsedPrice, expected })) {
        setExpected({ available, price: parsedPrice });
        setPrice(formatPrice(parsedPrice));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-white/20 sm:grid-cols-2 sm:items-end lg:grid-cols-[minmax(0,1fr)_8rem_9rem_auto]">
      <fieldset disabled={saving} className="contents">
        <div className="min-w-0 self-center sm:col-span-2 lg:col-span-1">
          <p className="wrap-break-word font-semibold">{productName}</p>
          <p className="mt-1 text-xs text-muted-foreground">ID: {product.id}</p>
        </div>
        <label className="block text-xs font-semibold text-muted-foreground">{t('Preço (€)')}<input type="text" inputMode="decimal" required value={price} onChange={(event) => setPrice(normalizePriceInput(event.target.value))} onBlur={() => setPrice(formatPriceInput(price))} className={inputClassName} /></label>
        <label className={checkLabelClassName}><input type="checkbox" checked={available} onChange={(event) => setAvailable(event.target.checked)} className={checkboxClassName} />{t('Disponível')}</label>
        <button disabled={saving} aria-label={t('Guardar alterações de {item}').replace('{item}', productName)} className={`${saveButtonClassName} sm:col-span-2 lg:col-span-1`}><Save aria-hidden="true" className="h-4 w-4" />{saving ? t('A guardar...') : t('Guardar')}</button>
      </fieldset>
    </form>
  );
}

function HoursEditor({ hours, save }: { hours: MenuHours; save: (change: MenuChange) => Promise<boolean> }) {
  const { t } = useLanguage();
  const [closed, setClosed] = useState(hours.closed);
  const [opensAt, setOpensAt] = useState(hours.opensAt);
  const [closesAt, setClosesAt] = useState(hours.closesAt);
  const [expected, setExpected] = useState({ closed: hours.closed, opensAt: hours.opensAt, closesAt: hours.closesAt });
  const [saving, setSaving] = useState(false);
  const normalizedDay = hours.day.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const dayName = t(dayLabels[normalizedDay] ?? hours.day);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedOpensAt = completeTimeMinutes(opensAt);
    const normalizedClosesAt = completeTimeMinutes(closesAt);
    if (!closed && (!normalizedOpensAt || !normalizedClosesAt || normalizedOpensAt === normalizedClosesAt)) {
      toast.error(t('Indique horários de abertura e fecho diferentes.'));
      return;
    }
    setSaving(true);
    try {
      const next = {
        closed,
        opensAt: closed ? '' : normalizedOpensAt,
        closesAt: closed ? '' : normalizedClosesAt,
      };
      if (await save({ type: 'hours', day: hours.day, ...next, expected })) setExpected(next);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-white/20 sm:grid-cols-2 sm:items-end lg:grid-cols-[minmax(10rem,1fr)_auto_minmax(15rem,19rem)_auto]">
      <fieldset disabled={saving} className="contents">
        <p className="self-center font-semibold sm:col-span-2 lg:col-span-1">{dayName}</p>
        <label className={checkLabelClassName}><input type="checkbox" checked={closed} onChange={(event) => setClosed(event.target.checked)} className={checkboxClassName} />{t('Fechado')}</label>
        <div className="grid min-w-0 gap-3 min-[380px]:grid-cols-2">
          <label className="block min-w-0 text-xs font-semibold text-muted-foreground">{t('Abertura')}<input type="time" required={!closed} disabled={closed} value={opensAt} onChange={(event) => setOpensAt(updateTimeMinutes(event.target.value, opensAt))} onBlur={(event) => setOpensAt(completeTimeMinutes(event.currentTarget.value))} className={`${inputClassName} [color-scheme:dark]`} /></label>
          <label className="block min-w-0 text-xs font-semibold text-muted-foreground">{t('Fecho')}<input type="time" required={!closed} disabled={closed} value={closesAt} onChange={(event) => setClosesAt(updateTimeMinutes(event.target.value, closesAt))} onBlur={(event) => setClosesAt(completeTimeMinutes(event.currentTarget.value))} className={`${inputClassName} [color-scheme:dark]`} /></label>
        </div>
        <button disabled={saving} aria-label={t('Guardar alterações de {item}').replace('{item}', dayName)} className={`${saveButtonClassName} sm:col-span-2 lg:col-span-1`}><Save aria-hidden="true" className="h-4 w-4" />{saving ? t('A guardar...') : t('Guardar')}</button>
      </fieldset>
    </form>
  );
}

export function AdminMenu() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [menu, setMenu] = useState<MenuData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [revision, setRevision] = useState(0);

  const request = useCallback(async (change?: MenuChange): Promise<unknown> => {
    if (!user) throw new Error('Missing authenticated user');
    const token = await user.getIdToken();
    const response = await fetch('/api/admin/menu', {
      method: change ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${token}`, ...(change ? { 'Content-Type': 'application/json' } : {}) },
      ...(change ? { body: JSON.stringify(change) } : {}),
      cache: 'no-store',
    });
    if (!response.ok) throw new MenuRequestError(response.status);
    return response.json();
  }, [user]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    request().then((data) => {
      if (!isMenuData(data)) throw new Error('Invalid menu API response');
      if (active) setMenu(data);
    }).catch((failure: unknown) => {
      console.error('Não foi possível carregar o cardápio administrativo:', failure);
      if (active) setError(true);
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [request, revision]);

  const save = async (change: MenuChange) => {
    try {
      const result = await request(change);
      if (!result || typeof result !== 'object' || !('ok' in result) || result.ok !== true) {
        throw new Error('Invalid menu update response');
      }
      toast.success(t('Alteração guardada na planilha.'));
      return true;
    } catch (failure) {
      console.error('Não foi possível atualizar a planilha:', failure);
      toast.error(t(failure instanceof MenuRequestError && failure.status === 409
        ? 'Os dados mudaram ou contêm fórmulas. Recarregue e confira a planilha antes de guardar.'
        : 'Não foi possível confirmar a gravação. Recarregue a planilha antes de tentar novamente.'));
      return false;
    }
  };

  if (loading) return <p className="py-10 text-center text-muted-foreground">{t('A carregar...')}</p>;
  if (error || !menu) return (
    <div role="alert" className="rounded-xl border border-red-500/30 bg-card p-5">
      <p>{t('Não foi possível carregar o cardápio da planilha. Verifique a configuração e a ligação.')}</p>
      <button onClick={() => setRevision((value) => value + 1)} className="mt-3 min-h-11 text-primary underline">{t('Tentar novamente')}</button>
    </div>
  );
  const term = search.trim().toLocaleLowerCase();
  const visibleProducts = menu.products.filter((product) => {
    const name = drinks.find((drink) => drink.id === product.id)?.name ?? '';
    return `${product.id} ${name} ${t(name)}`.toLocaleLowerCase().includes(term);
  });

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-primary/10 p-2 text-primary"><Sheet aria-hidden="true" className="h-5 w-5" /></div>
          <div className="space-y-1">
            <p className="text-sm font-semibold">{t('Guarde cada produto ou dia após editar.')}</p>
            <p className="max-w-2xl text-sm text-muted-foreground">{t('As alterações são guardadas na planilha. Atualize os dados antes de editar se outra pessoa também estiver a alterá-la.')}</p>
          </div>
        </div>
        <button onClick={() => setRevision((value) => value + 1)} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold transition hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><RefreshCw aria-hidden="true" className="h-4 w-4" />{t('Recarregar dados da planilha')}</button>
      </div>
      <section>
        <div className="mb-5 flex items-start gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary"><Package aria-hidden="true" className="h-5 w-5" /></div>
          <div><h2 className="text-xl font-bold">{t('Produtos')}</h2><p className="mt-1 text-sm text-muted-foreground">{t('Edite o preço e a disponibilidade de cada produto.')}</p></div>
        </div>
        <label className="mb-4 block text-xs font-semibold text-muted-foreground">{t('Pesquisar produto ou ID')}<span className="relative mt-1.5 block"><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={search} onChange={(event) => setSearch(event.target.value)} className={`${inputClassName} mt-0 pl-10`} /></span></label>
        {visibleProducts.length === 0 ? <p className="rounded-2xl border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">{t('Nenhum produto encontrado.')}</p> : <div className="space-y-3">{visibleProducts.map((product) => <ProductEditor key={`${revision}-${product.id}`} product={product} save={save} />)}</div>}
      </section>
      <section>
        <div className="mb-5 flex items-start gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary"><CalendarClock aria-hidden="true" className="h-5 w-5" /></div>
          <div><h2 className="text-xl font-bold">{t('Horários')}</h2><p className="mt-1 text-sm text-muted-foreground">{t('Defina os horários ou assinale os dias em que está fechado.')}</p></div>
        </div>
        <div className="space-y-3">{menu.hours.map((hours) => <HoursEditor key={`${revision}-${hours.day}`} hours={hours} save={save} />)}</div>
      </section>
    </div>
  );
}
