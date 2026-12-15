import { useState } from 'react';
import { motion } from 'motion/react';
import { Loader2, Search } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { categories } from '../types';
import { DrinkCard } from '../components/DrinkCard';
import { useLanguage } from '../context/LanguageContext';

export function Products() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const {
    drinks,
    availability,
    menuSyncStatus,
    isStoreOpen,
    hasLoadedMenu,
  } = useCart();
  const { t } = useLanguage();

  const filteredDrinks = drinks
    .filter((drink) => {
      const drinkCategories = Array.isArray(drink.category) ? drink.category : [drink.category];
      const spiritCategories = ['destilado', 'vodka', 'gin', 'whisky', 'tequila', 'champagne'];
      const matchesCategory = selectedCategory === 'all'
        || drinkCategories.includes(selectedCategory)
        || (selectedCategory === 'destilado' && drinkCategories.some((category) => spiritCategories.includes(category)));
      const matchesSearch = drink.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (a.featured && !b.featured) {
        return -1;
      }
      if (!a.featured && b.featured) {
        return 1;
      }
      return Number(a.id) - Number(b.id);
    });

  return (
    <section id="catalogo" className="scroll-mt-24 bg-transparent px-4 pb-8 pt-6 text-zinc-100 sm:px-6 sm:pb-12 sm:pt-8">
      <div id="products-section" className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="mb-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
            {t('Nossa Seleção')}
          </h1>
          <p className="text-zinc-400">
            {t('Explore nossa seleção e garanta sua bebida gelada.')}
          </p>
        </motion.div>

        <div className="mb-6 space-y-5">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder={t('Buscar bebidas...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#121215] py-3 pl-10 pr-4 text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-amber-400/50"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <motion.button
                key={category.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCategory(category.id)}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-all ${
                  selectedCategory === category.id
                    ? 'border-amber-400 bg-amber-400 text-zinc-950'
                    : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-amber-400/40'
                  }`}
              >
                <span className="mr-2">{category.icon}</span>
                {t(category.name)}
              </motion.button>
            ))}
          </div>

        </div>

        {menuSyncStatus === 'loading' && !hasLoadedMenu && (
          <div className="flex items-center justify-center gap-3 py-16 text-zinc-400" role="status">
            <Loader2 className="h-5 w-5 animate-spin" />
            {t('Sincronizando cardápio...')}
          </div>
        )}

        {menuSyncStatus === 'error' && (
          <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-4 text-sm text-amber-100/80" role="status">
            <p className="font-semibold">{t('Não foi possível carregar o cardápio atualizado.')}</p>
            <p className="mt-1">{t('O cardápio continua disponível para consulta, mas não é possível adicionar produtos agora.')}</p>
          </div>
        )}

        {menuSyncStatus === 'ready' && !isStoreOpen && (
          <div className="mb-6 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-4 text-sm text-amber-100/80" role="status">
            {t('Estamos fora do horário de funcionamento. O cardápio continua disponível para consulta, mas não é possível adicionar produtos agora.')}
          </div>
        )}

        {hasLoadedMenu && (
          <>
            <div className="mb-6">
              <p className="text-sm text-zinc-500">
                {t('Mostrando')} {filteredDrinks.length} {t(filteredDrinks.length === 1 ? 'produto' : 'produtos')}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {filteredDrinks.map((drink, index) => (
                <motion.div
                  key={drink.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="h-full"
                >
                  <DrinkCard
                    drink={drink}
                    isAvailable={availability[drink.id] !== false}
                    isStoreOpen={isStoreOpen}
                    isSyncPending={menuSyncStatus !== 'ready'}
                    canAddToCart={menuSyncStatus === 'ready' && isStoreOpen && availability[drink.id] !== false}
                  />
                </motion.div>
              ))}
            </div>
          </>
        )}

        {hasLoadedMenu && filteredDrinks.length === 0 && (
          <div className="text-center py-16">
            <p className="text-zinc-400 text-lg">
              {t('Nenhum produto encontrado com os filtros selecionados.')}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
