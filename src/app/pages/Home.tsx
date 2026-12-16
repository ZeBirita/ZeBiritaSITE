import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowRight, MapPin, Snowflake, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router';
import { Products } from './Products';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { isWithinOpeningHours } from '../data/openingHours';

const brands = ['Super Bock', 'Sagres', 'Heineken', 'Somersby', 'Coca-Cola', 'Sprite', 'Red Bull', 'Monster', "Gordon's", 'Smirnoff', 'Penacova'];
const moments = ['🧊 Saco com gelo', '⚡ Entrega rápida', '🌊 Praia & piscina', '🍢 Churrasco', '🔥 Esquenta', '🍺 Pronto a beber', '💬 Resenha', '❤️ Amigos'];
const heroImages = [
  { src: '/assets/SuperBock25clpack.jpg', alt: 'Saco com cervejas Super Bock e gelo' },
  { src: '/assets/Heineken25clpack.jpg', alt: 'Saco com cervejas Heineken e gelo' },
  { src: '/assets/Sagres25clpack.jpg', alt: 'Saco com cervejas Sagres e gelo' },
  { src: '/assets/Somersby20clpack.jpg', alt: 'Saco com Somersby e gelo' },
  { src: '/assets/combovodka70cl.jpg', alt: 'Combo de vodka gelado' },
  { src: '/assets/combogin70cl.jpg', alt: 'Combo de gin gelado' },
  { src: '/assets/RedBull35cl.jpg', alt: 'Bebida Red Bull gelada' },
];
const heroHeadlines = [
  { first: 'Bateu a sede?', second: 'Vai gelado e no saco com gelo.' },
  { first: 'O calor apertou?', second: 'Bebida gelada à sua porta.' },
  { first: 'Vai brindar hoje?', second: 'Deixe as bebidas por nossa conta.' },
  { first: 'Amigos a caminho?', second: 'Brinde com tudo bem gelado.' },
];

export function Home() {
  const { t } = useLanguage();
  const { openingHours } = useCart();
  const isOpen = isWithinOpeningHours(openingHours);
  const [activeHeroImage, setActiveHeroImage] = useState(0);
  const [activeHeadline, setActiveHeadline] = useState(0);
  const [snowflakes] = useState(() =>
    Array.from({ length: 10 }, (_, index) => ({
      id: index,
      left: Math.random() * 100,
      size: Math.round(12 + Math.random() * 10),
      sway: Math.round(Math.random() * 36 - 18),
      opacity: 0.4 + Math.random() * 0.5,
      duration: 2.5 + Math.random() * 2,
      delay: Math.random() * 3,
    })),
  );

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveHeroImage((current) => {
        const offset = Math.floor(Math.random() * (heroImages.length - 1)) + 1;
        return (current + offset) % heroImages.length;
      });
    }, 2_150);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveHeadline((current) => (current + 1) % heroHeadlines.length);
    }, 5_000);

    return () => window.clearInterval(intervalId);
  }, []);

  const scrollToCatalog = () => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="min-h-screen bg-transparent text-zinc-100 max-[767px]:-mt-8 max-[359px]:-mt-12">
      <section className="relative isolate overflow-hidden px-4 pb-20 pt-3 sm:px-6 sm:pb-24 sm:pt-8 lg:pt-10">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_55%_0%,rgba(245,158,11,0.14),transparent_58%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div className="max-w-2xl">
            <div className={`mb-7 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${isOpen ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300' : 'border-amber-500/25 bg-amber-500/10 text-amber-300'}`}>
              <span className={`h-2 w-2 rounded-full ${isOpen ? 'animate-pulse bg-emerald-400' : 'bg-amber-400'}`} />
              {!openingHours
                ? t('Horário indisponível • Consulte-nos')
                : isOpen
                  ? t('Aberto agora • Entrega rápida')
                  : (
                    <>
                      {t('Fechado no momento • Consulte o horário de funcionamento')}{' '}
                      <Link
                        to="/OurWork#horario-funcionamento"
                        className="underline underline-offset-2 transition hover:text-amber-200"
                      >
                        {t('aqui')}
                      </Link>
                    </>
                  )}
            </div>
            <h1 className="grid text-center text-5xl font-black leading-[1.03] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              {heroHeadlines.map((headline) => (
                <span key={headline.first} aria-hidden="true" className="invisible col-start-1 row-start-1 block">
                  <span className="block">{t(headline.first)}</span>
                  <span className="block">
                    {t(headline.second)}
                    <Snowflake aria-hidden="true" className="ml-1 inline-block h-[0.85em] w-[0.85em] align-[-0.06em]" />
                  </span>
                </span>
              ))}
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={activeHeadline}
                  initial={{ opacity: 0, y: 18, filter: 'blur(8px)', scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
                  exit={{ opacity: 0, y: -16, filter: 'blur(8px)', scale: 1.02 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="col-start-1 row-start-1 block self-center"
                >
                  <span className="block">{t(heroHeadlines[activeHeadline].first)}</span>
                  <span className="block text-amber-400">
                    {t(heroHeadlines[activeHeadline].second)}
                    <Snowflake aria-hidden="true" className="ml-1 inline-block h-[0.85em] w-[0.85em] align-[-0.06em]" />
                  </span>
                </motion.span>
              </AnimatePresence>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg">
              {t('Cerveja trincando e bebidas geladas entregues na sua porta em Portimão e arredores. Prontas para abrir e beber.')}
            </p>
            <div className="mt-8 w-fit max-[419px]:w-full">
              <div className="flex flex-col gap-3 min-[420px]:flex-row">
                <button onClick={scrollToCatalog} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 font-bold text-zinc-950 transition hover:bg-amber-300">
                  {t('Ver Cardápio Gelado')} <ArrowDown className="h-4 w-4" />
                </button>
                <a href="https://www.order.store/store/ze-birita/iRH6uteAVgG1x-BytF3OPg" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 font-semibold text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.08]">
                  {t('Pedir no Uber Eats')} <ArrowRight className="h-4 w-4" />
                </a>
              </div>
              <div className="mt-8 flex items-center justify-center gap-2 text-sm text-zinc-500"><MapPin className="h-4 w-4 text-sky-400" /> {t('Portimão e arredores')}</div>
            </div>
          </div>

          <motion.div initial={{ opacity: 0, y: 18, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .65 }} className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-8 rounded-full bg-amber-400/[0.08] blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-zinc-800/80 to-zinc-950 p-4 shadow-2xl sm:p-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-black/20" aria-label={t('Imagens de bebidas geladas')} aria-live="off">
              <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
                {snowflakes.map((flake) => (
                  <motion.div
                    key={flake.id}
                    initial={{ top: '-12%', opacity: 0 }}
                    animate={{
                      top: '112%',
                      x: [0, flake.sway, -flake.sway, 0],
                      opacity: [0, flake.opacity, flake.opacity, 0],
                    }}
                    transition={{ duration: flake.duration, delay: flake.delay, repeat: Infinity, ease: 'linear' }}
                    className="absolute text-sky-100 drop-shadow-[0_0_6px_rgba(186,230,253,0.8)]"
                    style={{ left: `${flake.left}%`, fontSize: flake.size }}
                  >
                    <Snowflake aria-hidden="true" size={flake.size} strokeWidth={1.7} />
                  </motion.div>
                ))}
              </div>
                <AnimatePresence initial={false}>
                  <motion.img
                    key={heroImages[activeHeroImage].src}
                    src={heroImages[activeHeroImage].src}
                    alt={t(heroImages[activeHeroImage].alt)}
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '-100%' }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </AnimatePresence>
              </div>
              <div className="flex items-center justify-between border-t border-white/[0.08] pt-5">
                <div><p className="text-xs uppercase tracking-[.2em] text-zinc-500">{t('O toque final')}</p><p className="mt-1 font-bold text-zinc-100">{t('Bebida gelada. Gelo a sério.')}</p></div>
                <div className="rounded-full bg-amber-400/10 p-3 text-amber-300"><Zap className="h-5 w-5" /></div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section aria-label={t('Marcas e ocasiões')} className="overflow-hidden border-y border-white/[0.07] bg-white/[0.02] py-5">
        <Marquee items={brands} reverse={false} />
        <Marquee items={moments.map(t)} reverse />
      </section>

      <section id="como-funciona" className="scroll-mt-24 px-4 pb-4 pt-14 sm:px-6 sm:pb-6 sm:pt-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div><p className="text-xs font-bold uppercase tracking-[.24em] text-amber-400">{t('Simples assim')}</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{t('Como Funciona')}</h2></div>
            <Link to="/como-funciona" className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-amber-300">{t('Mais informações')} <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              [t('01'), t('Escolha suas bebidas'), t('Monte seu pedido com cervejas, combos, destilados ou energéticos.'), '/assets/Heineken25clpack.jpg'],
              [t('02'), t('Vai no saco com gelo'), t('Preparamos tudo em um saco resistente cheio de gelo para manter a temperatura perfeita.'), '/assets/combovodka70cl.jpg'],
              [t('03'), t('Receba onde estiver'), t('Entrega ágil em Portimão direto na sua casa, alojamento ou encontro.'), '/assets/Sagres25clpack.jpg'],
            ].map(([number, title, copy, image]) => (
              <article key={number} className="group relative min-h-52 overflow-hidden rounded-2xl border border-white/[0.08] transition hover:border-amber-400/30">
                <img src={image} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-45 transition-transform duration-500 group-hover:scale-105" />
                <div aria-hidden="true" className="absolute inset-0 bg-zinc-950/75 backdrop-blur-[3px]" />
                <div className="relative z-10 p-6">
                  <span className="absolute -right-2 -top-8 -z-10 select-none text-8xl font-black text-white/[0.06] transition group-hover:text-amber-400/[0.1]">{number}</span>
                  <span className="text-sm font-bold tracking-widest text-amber-400">{number}</span>
                  <h3 className="mt-8 text-xl font-bold">{title}</h3>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-300">{copy}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Products />
    </div>
  );
}

function Marquee({ items, reverse }: { items: string[]; reverse: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const firstCopyRef = useRef<HTMLDivElement>(null);
  const [copyCount, setCopyCount] = useState(2);
  const [offset, setOffset] = useState(-1);
  const [hasMeasured, setHasMeasured] = useState(false);
  const itemsKey = items.join('|');

  useEffect(() => {
    const container = containerRef.current;
    const firstCopy = firstCopyRef.current;
    if (!container || !firstCopy) return;

    const updateMarqueeWidth = () => {
      const copyWidth = firstCopy.getBoundingClientRect().width;
      if (copyWidth <= 0) return;

      setCopyCount(Math.max(2, Math.ceil(container.clientWidth / copyWidth) + 2));
      setOffset(-copyWidth);
      setHasMeasured(true);
    };

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateMarqueeWidth);
      updateMarqueeWidth();
      return () => window.removeEventListener('resize', updateMarqueeWidth);
    }

    const observer = new ResizeObserver(updateMarqueeWidth);
    observer.observe(container);
    observer.observe(firstCopy);
    updateMarqueeWidth();
    return () => observer.disconnect();
  }, [itemsKey]);

  const trackStyle = { '--marquee-offset': `${offset}px` } as CSSProperties;

  return (
    <div ref={containerRef} className="group flex overflow-hidden px-2 py-2">
      <div style={trackStyle} className={`marquee-track flex w-max group-hover:[animation-play-state:paused] ${hasMeasured ? '' : 'marquee-track-paused'} ${reverse ? 'marquee-track-reverse' : ''}`}>
        {Array.from({ length: copyCount }, (_, copy) => (
          <div key={copy} ref={copy === 0 ? firstCopyRef : undefined} aria-hidden={copy > 0} className="flex shrink-0 items-center gap-3 pr-3">
            {items.map((item, index) => <span key={`${copy}-${item}-${index}`} className={`rounded-full border px-4 py-2 text-xs font-semibold sm:text-sm ${reverse ? 'border-sky-300/15 bg-sky-300/[0.04] text-sky-100/80' : 'border-white/10 bg-white/[0.035] text-zinc-300'}`}>{item}</span>)}
          </div>
        ))}
      </div>
    </div>
  );
}
