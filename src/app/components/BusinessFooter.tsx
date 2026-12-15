import { Instagram, MapPin, MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { weekdays } from '../data/openingHours';
import { useLanguage } from '../context/LanguageContext';

const dayLabels: Record<(typeof weekdays)[number], string> = {
  monday: 'Segunda-feira:',
  tuesday: 'Terça-feira:',
  wednesday: 'Quarta-feira:',
  thursday: 'Quinta-feira:',
  friday: 'Sexta-feira:',
  saturday: 'Sábado:',
  sunday: 'Domingo:',
};

const uberEatsUrl = 'https://www.order.store/store/ze-birita/iRH6uteAVgG1x-BytF3OPg';
const googleMapsUrl = 'https://maps.app.goo.gl/Jev5mAsnELuVCPSY9';
const googleReviewUrl = 'https://g.page/r/Cf98cWyAInRrEAE/review';
const whatsappUrl = 'https://wa.me/351931835337';
const instagramUrl = import.meta.env.VITE_INSTAGRAM_URL?.trim();

export function BusinessFooter() {
  const { openingHours } = useCart();
  const { t } = useLanguage();

  return (
    <footer className="border-t border-white/10 bg-[#080809] px-4 pb-8 pt-12">
      <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <a href="/#" className="flex items-center gap-3">
            <img src="/assets/LogograndeBIRITA.png" alt="" className="h-14 w-auto object-contain" />
            <span className="font-black tracking-wider text-amber-400">ZÉ BIRITA</span>
          </a>
          <p className="mt-4 max-w-xs text-sm leading-6 text-zinc-400">
            {t('Bebidas geladas, preparadas no saco com gelo e entregues em Portimão.')}
          </p>
          <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm text-sky-300 hover:text-sky-200">
            <MapPin className="h-4 w-4" /> {t('Onde Estamos')}
          </a>
        </div>

        <div>
          <h2 className="text-center font-bold text-white">{t('Horário de Funcionamento')}</h2>
          {openingHours ? (
            <ul className="mx-auto mt-3 w-fit space-y-1.5 text-sm text-zinc-400">
              {weekdays.map((day) => {
                const hours = openingHours[day];
                return (
                  <li key={day} className="flex justify-between gap-15">
                    <span>{t(dayLabels[day])}</span>
                    <span>{hours.closed ? t('Fechado (Folga)') : `${hours.opensAt} ${t('às')} ${hours.closesAt}`}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-zinc-400">{t('Consulte os horários atualizados na página Como Funciona.')}</p>
          )}
        </div>

        <div className="sm:col-span-2 sm:justify-self-end sm:text-right lg:col-span-1">
          <h2 className="font-bold text-white">{t('Fale connosco')}</h2>
          <div className="mt-3 flex flex-wrap gap-2 sm:justify-end">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="rounded-full border border-white/10 p-3 text-zinc-300 transition hover:border-amber-400/50 hover:text-amber-300"><MessageCircle className="h-5 w-5" /></a>
            <a href={uberEatsUrl} target="_blank" rel="noopener noreferrer" aria-label="Uber Eats" className="rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-300 transition hover:border-amber-400/50 hover:text-amber-300">Uber Eats</a>
            {instagramUrl && <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="rounded-full border border-white/10 p-3 text-zinc-300 transition hover:border-amber-400/50 hover:text-amber-300"><Instagram className="h-5 w-5" /></a>}
          </div>
          <a href={googleReviewUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl border border-amber-400/30 px-4 py-2 text-sm font-semibold text-amber-300 transition hover:bg-amber-400/10 sm:ml-auto">
            {t('Avalie a sua experiência')}
          </a>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-7xl flex-col gap-2 border-t border-white/10 pt-5 text-xs leading-5 text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Zé Birita · Portimão, Portugal</p>
        <p>{t('Venda e consumo de bebidas alcoólicas proibidos a menores de 18 anos.')}</p>
      </div>
    </footer>
  );
}
