import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { motion } from 'framer-motion';
import {
    ArrowDownRight,
    ArrowUpRight,
    Clock3,
    MapPin,
    MessageCircle,
    Phone,
    Snowflake,
    Truck,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { weekdays, WeeklyOpeningHours } from '../data/openingHours';

const weekdayLabels: Record<(typeof weekdays)[number], string> = {
    monday: 'Segunda-feira:',
    tuesday: 'Terça-feira:',
    wednesday: 'Quarta-feira:',
    thursday: 'Quinta-feira:',
    friday: 'Sexta-feira:',
    saturday: 'Sábado:',
    sunday: 'Domingo:',
};

function formatSchedule(hours: WeeklyOpeningHours) {
    return weekdays.map((day) => ({
        day,
        label: weekdayLabels[day],
        hours: hours[day],
    }));
}

const mapsUrl = 'https://maps.app.goo.gl/Jev5mAsnELuVCPSY9';
const whatsappUrl = 'https://wa.me/351931835337';

export function OurWork() {
    const { pathname, hash } = useLocation();
    const { t } = useLanguage();
    const { openingHours, menuSyncStatus, menuSyncError } = useCart();
    const pageTitle = t('Como Funciona o Zé Birita');
    const brandName = 'Zé Birita';
    const brandNameIndex = pageTitle.indexOf(brandName);
    const today = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Europe/Lisbon',
        weekday: 'long',
    }).format(new Date()).toLowerCase();
    const deliverySteps = [
        {
            number: '01',
            title: t('Bem frescas (geladas)!'),
            description: t('Na temperatura ideal para consumo.'),
            image: '/assets/Heineken25clpack.jpg',
            alt: 'Bebida Gelada',
            tone: 'amber',
        },
        {
            number: '02',
            title: t('Tudo em um saco com gelo!'),
            description: t('Garantindo que continuará frescas (geladas).'),
            image: '/assets/SuperBock25clpack.jpg',
            alt: 'Saco com Gelo',
            tone: 'sky',
        },
    ];

    useEffect(() => {
        if (hash) {
            const frameId = window.requestAnimationFrame(() => {
                document.getElementById(hash.slice(1))?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                });
            });
            return () => window.cancelAnimationFrame(frameId);
        }

        window.scrollTo(0, 0);
    }, [pathname, hash]);

    return (
        <main className="relative min-h-screen overflow-hidden bg-transparent px-4 pb-20 pt-4 text-zinc-100 sm:px-6 sm:pt-8 lg:pt-10 max-[767px]:-mt-8 max-[359px]:-mt-12">
            <div className="relative z-10 mx-auto max-w-6xl">
                <motion.header
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12 text-center"
                >
                    <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/[0.07] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-sky-200">
                        <Snowflake className="h-4 w-4" />
                        {t('Delivery gelado')}
                    </span>
                    <h1 className="mt-6 text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                        {brandNameIndex >= 0 ? (
                            <>
                                {pageTitle.slice(0, brandNameIndex)}
                                <span className="text-amber-400">{brandName}</span>
                                {pageTitle.slice(brandNameIndex + brandName.length)}
                            </>
                        ) : pageTitle}
                    </h1>
                    <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-zinc-400 sm:text-lg">
                        {t('Temos o maior prazer em levar bebidas super geladas para a resenha com os amigos e prolongar os momentos que valem a pena.')}
                    </p>
                </motion.header>

                <nav
                    aria-label={t('Navegação por secções')}
                    className="mb-14 flex flex-wrap justify-center gap-2"
                >
                    {[
                        ['#como-chega', 'Como Chega'],
                        ['#video', 'Vídeo'],
                        ['#entrega', 'Entrega'],
                        ['#localizacao', 'Localização'],
                        ['#horario-funcionamento', 'Horários'],
                    ].map(([href, label]) => (
                        <Link
                            key={href}
                            to={href}
                            preventScrollReset
                            className="rounded-full border border-white/10 bg-zinc-900/70 px-4 py-2 text-sm font-medium text-zinc-300 backdrop-blur-md transition hover:border-amber-400/40 hover:text-amber-200"
                        >
                            {t(label)}
                        </Link>
                    ))}
                </nav>

                <section id="como-chega" className="scroll-mt-28 mb-16">
                    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
                                {t('Como Chega')}
                            </p>
                            <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">
                                {t('Você receberá as bebidas exatamente assim...')}
                            </h2>
                        </div>
                        <span className="inline-flex items-center gap-2 text-sm text-sky-200">
                            <Snowflake className="h-4 w-4" />
                            {t('Bebida gelada. Gelo a sério.')}
                        </span>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        {deliverySteps.map((step, index) => (
                            <motion.article
                                key={step.number}
                                initial={{ opacity: 0, y: 22 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ delay: index * 0.1, duration: 0.5 }}
                                whileHover={{ y: -4 }}
                                className="group overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/70 p-5 shadow-xl shadow-black/20 backdrop-blur-md transition-colors hover:border-amber-400/40 sm:p-7"
                            >
                                <div className="flex items-start gap-4">
                                    <span className={`text-4xl font-black leading-none ${step.tone === 'amber' ? 'text-amber-400' : 'text-sky-300'}`}>
                                        {step.number}
                                    </span>
                                    <div>
                                        <h3 className="text-xl font-bold text-white">{step.title}</h3>
                                        <p className="mt-2 text-sm leading-6 text-zinc-400">{step.description}</p>
                                    </div>
                                </div>
                                <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-800/80 to-zinc-950 p-3">
                                    <img
                                        src={step.image}
                                        alt={step.alt}
                                        className="h-72 w-full object-contain transition-transform duration-500 group-hover:scale-[1.04] sm:h-80"
                                    />
                                </div>
                            </motion.article>
                        ))}
                    </div>
                </section>

                <section className="mb-16 grid scroll-mt-28 gap-5 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
                    <motion.article
                        id="video"
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        className="scroll-mt-28 rounded-3xl border border-white/10 bg-zinc-900/70 p-5 shadow-xl shadow-black/20 backdrop-blur-md sm:p-7"
                    >
                        <div className="mb-5">
                            <p className="text-xs font-bold uppercase tracking-[0.22em] text-sky-300">{t('Vídeo')}</p>
                            <h2 className="mt-2 text-2xl font-black text-white">{t('Conheça um pouco mais do Zé Birita')}</h2>
                            <p className="mt-2 text-sm leading-6 text-zinc-400">{t('Veja como levamos a experiência Zé Birita até você.')}</p>
                        </div>
                        <div className="mx-auto max-w-[19rem] rounded-[2rem] border border-white/15 bg-black p-2 shadow-[0_0_50px_rgba(56,189,248,0.08)]">
                            <video
                                src="/assets/PropagandaBirita1.mp4"
                                controls
                                playsInline
                                preload="metadata"
                                aria-label={t('Conheça um pouco mais do Zé Birita')}
                                className="aspect-[9/16] w-full rounded-[1.5rem] bg-black object-contain"
                            />
                        </div>
                    </motion.article>

                    <motion.article
                        id="entrega"
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ delay: 0.08 }}
                        className="scroll-mt-28 rounded-3xl border border-white/10 bg-zinc-900/70 p-5 shadow-xl shadow-black/20 backdrop-blur-md sm:p-7"
                    >
                        <div className="mb-6 flex items-center gap-3">
                            <span className="rounded-2xl bg-amber-400/10 p-3 text-amber-300">
                                <Truck className="h-6 w-6" />
                            </span>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">{t('Entrega')}</p>
                                <h2 className="mt-1 text-2xl font-black text-white">{t('Regras de Entrega')}</h2>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between gap-4 rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-4">
                                <span className="font-semibold text-zinc-100">{t('Portimão:')}</span>
                                <span className="whitespace-nowrap text-lg font-black text-amber-300">1,00 €</span>
                            </div>
                            <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                                <span className="font-semibold text-zinc-100">{t('Alvor, Parchal e Ferragudo:')}</span>
                                <span className="whitespace-nowrap text-lg font-black text-amber-300">3,00 €</span>
                            </div>
                            <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                                <span className="font-semibold text-zinc-100">{t('Lagoa:')}</span>
                                <span className="whitespace-nowrap text-lg font-black text-amber-300">5,00 €</span>
                            </div>
                            <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                                <span className="font-semibold text-zinc-100">{t('Silves:')}</span>
                                <span className="whitespace-nowrap text-lg font-black text-amber-300">6,00 €</span>
                            </div>
                            <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                                <span className="font-semibold text-zinc-100">{t('Carvoeiro e Autódromo:')}</span>
                                <span className="whitespace-nowrap text-lg font-black text-amber-300">10,00 €</span>
                            </div>
                            <div className="rounded-2xl border border-sky-300/20 bg-sky-300/[0.05] p-4">
                                <p className="font-semibold text-zinc-100">{t('Demais localidades:')}</p>
                                <p className="mt-1 text-sm leading-6 text-zinc-400">
                                    {t('O valor será informado mediante contacto pelo WhatsApp.')}
                                </p>
                                <a
                                    href={whatsappUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-300 px-4 py-2 text-sm font-bold text-zinc-950 transition hover:bg-sky-200"
                                >
                                    <MessageCircle className="h-4 w-4" />
                                    {t('Contactar pelo WhatsApp')}
                                    <ArrowUpRight className="h-4 w-4" />
                                </a>
                            </div>
                        </div>
                    </motion.article>
                </section>

                <section className="mb-16 grid gap-5 lg:grid-cols-2">
                    <motion.article
                        id="localizacao"
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        className="scroll-mt-28 overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/70 shadow-xl shadow-black/20 backdrop-blur-md"
                    >
                        <div className="p-5 sm:p-7">
                            <p className="text-xs font-bold uppercase tracking-[0.22em] text-sky-300">{t('Localização')}</p>
                            <h2 className="mt-2 text-2xl font-black text-white">{t('Onde Estamos')}</h2>
                        </div>
                        <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t('Abrir localização do Zé Birita no Google Maps')}
                            className="group relative mx-5 mb-5 block overflow-hidden rounded-2xl border border-white/10 sm:mx-7 sm:mb-7"
                        >
                            <img
                                src="/assets/localizacao.png"
                                alt={t('Localização física do Zé Birita')}
                                className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-72"
                            />
                            <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pb-4 pt-12">
                                <span className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-zinc-950 transition group-hover:bg-amber-300">
                                    <MapPin className="h-4 w-4" />
                                    {t('Abrir localização do Zé Birita no Google Maps')}
                                </span>
                                <ArrowUpRight className="h-5 w-5 shrink-0 text-white" />
                            </span>
                        </a>
                        <div className="px-5 pb-5 sm:px-7 sm:pb-7">
                            <a href="tel:+351931835337" className="inline-flex items-center gap-2 text-sm font-medium text-zinc-300 transition hover:text-amber-200">
                                <Phone className="h-4 w-4 text-sky-300" />
                                {t('Telefone:')} (+351) 931 835 337
                            </a>
                        </div>
                    </motion.article>

                    <motion.article
                        id="horario-funcionamento"
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        className="scroll-mt-28 rounded-3xl border border-white/10 bg-zinc-900/70 p-5 shadow-xl shadow-black/20 backdrop-blur-md sm:p-7"
                    >
                        <div className="mb-5 flex items-center gap-3">
                            <span className="rounded-2xl bg-amber-400/10 p-3 text-amber-300">
                                <Clock3 className="h-6 w-6" />
                            </span>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">{t('Horários')}</p>
                                <h2 className="mt-1 text-2xl font-black text-white">{t('Horário de Funcionamento')}</h2>
                            </div>
                        </div>
                        {openingHours ? (
                            <>
                                {menuSyncStatus === 'error' && (
                                    <p className="mb-4 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm text-red-200" role="alert">
                                        {t('A mostrar os últimos horários carregados. A sincronização atual falhou:')} {menuSyncError}
                                    </p>
                                )}
                                <ul className="grid gap-2 sm:grid-cols-2">
                                    {formatSchedule(openingHours).map(({ day, label, hours }) => {
                                        const isToday = day === today;
                                        return (
                                            <li
                                                key={day}
                                                className={`flex min-h-16 items-center justify-between gap-3 rounded-xl border p-3 ${
                                                    isToday
                                                        ? 'border-amber-300/35 bg-amber-300/[0.08]'
                                                        : 'border-white/[0.07] bg-black/20'
                                                }`}
                                            >
                                                <span className={`text-sm font-semibold ${isToday ? 'text-amber-200' : 'text-zinc-300'}`}>
                                                    {t(label)}
                                                    {isToday && <span className="ml-2 text-[10px] font-bold uppercase tracking-wider text-amber-300">{t('Hoje')}</span>}
                                                </span>
                                                <span className={`text-right text-sm ${hours.closed ? 'text-zinc-500' : 'text-zinc-100'}`}>
                                                    {hours.closed
                                                        ? t('Fechado (Folga)')
                                                        : `${hours.opensAt} ${t('às')} ${hours.closesAt}`}
                                                </span>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </>
                        ) : (
                            <p className={menuSyncStatus === 'error' ? 'rounded-xl border border-red-400/20 bg-red-400/[0.06] p-4 text-sm text-red-200' : 'rounded-xl border border-white/10 bg-black/20 p-4 text-sm text-zinc-400'} role={menuSyncStatus === 'error' ? 'alert' : 'status'}>
                                {menuSyncStatus === 'error'
                                    ? `${t('Não foi possível carregar os horários.')}${menuSyncError ? ` ${menuSyncError}` : ''}`
                                    : t('Sincronizando cardápio...')}
                            </p>
                        )}
                    </motion.article>
                </section>

                <motion.footer
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="rounded-3xl border border-amber-300/20 bg-gradient-to-r from-amber-400/[0.12] via-zinc-900/90 to-sky-400/[0.08] p-7 text-center shadow-2xl shadow-black/20 sm:p-10"
                >
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">{t('Delivery gelado')}</p>
                    <h2 className="mx-auto mt-3 max-w-2xl text-2xl font-black text-white sm:text-3xl">
                        {t('Descubra quais bebidas super geladas levamos até você!')}
                    </h2>
                    <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="mt-6 inline-flex">
                        <Link
                            to="/#products-section"
                            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 font-bold text-zinc-950 shadow-lg shadow-amber-950/30 transition hover:bg-amber-300"
                        >
                            {t('Nossa Seleção')}
                            <ArrowDownRight className="h-5 w-5" />
                        </Link>
                    </motion.div>
                </motion.footer>
            </div>
        </main>
    );
}
