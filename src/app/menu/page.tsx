'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Navbar from '@/components/layout/Navbar';
import { menusApi, categoriesApi } from '@/lib/api';
import { Menu, Category } from '@/types';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { LoadingFull, EmptyState, formatRupiah } from '@/components/ui';
import { ShoppingCart, Plus, Minus, Search, UtensilsCrossed } from 'lucide-react';
import clsx from 'clsx';

export default function MenuPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { addItem, removeItem, items, updateQty } = useCart();
  const [menus, setMenus] = useState<Menu[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCat, setSelectedCat] = useState<number | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    async function load() {
      const [menusRes, catsRes] = await Promise.all([
        menusApi.getAll(),
        categoriesApi.getAll(),
      ]);
      setMenus(menusRes.data);
      setCategories(catsRes.data);
      setLoading(false);
    }
    load();
  }, []);

  const getQty = (menuId: number) =>
    items.find((i) => i.menu.id === menuId)?.quantity ?? 0;

  const filtered = menus.filter((m) => {
    const matchCat = selectedCat === null || m.categoryId === selectedCat;
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <LoadingFull />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 page-enter">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-4xl font-bold text-gray-900 mb-1">Menu</h1>
          <p className="text-gray-500">Pilih menu favoritmu</p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              className="input pl-10"
              placeholder="Cari menu…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setSelectedCat(null)}
              className={clsx(
                'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                selectedCat === null
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              )}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCat(cat.id)}
                className={clsx(
                  'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                  selectedCat === cat.id
                    ? 'bg-brand-600 text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<UtensilsCrossed className="w-16 h-16" />}
            title="Menu tidak ditemukan"
            desc="Coba ubah filter atau kata kunci pencarian"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((menu, i) => {
              const qty = getQty(menu.id);
              return (
                <div
                  key={menu.id}
                  className="card overflow-hidden group hover:shadow-md transition-all duration-300"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  {/* Image */}
                  <div className="relative h-44 bg-gradient-to-br from-orange-50 to-amber-100 overflow-hidden">
                    {menu.image ? (
                      <Image
                        src={menu.image}
                        alt={menu.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, 25vw"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <UtensilsCrossed className="w-12 h-12 text-orange-200" />
                      </div>
                    )}
                    {!menu.isAvailable && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <span className="text-white text-sm font-semibold bg-black/60 px-3 py-1 rounded-full">
                          Habis
                        </span>
                      </div>
                    )}
                    <div className="absolute top-2 left-2">
                      <span className="badge bg-white/90 text-gray-600 shadow-sm text-[10px]">
                        {menu.category.name}
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-1 line-clamp-1">
                      {menu.name}
                    </h3>
                    {menu.description && (
                      <p className="text-xs text-gray-400 mb-2 line-clamp-2">{menu.description}</p>
                    )}
                    <div className="flex items-center justify-between mt-3">
                      <span className="font-display font-bold text-brand-600">
                        {formatRupiah(menu.price)}
                      </span>

                      {menu.isAvailable ? (
                        qty === 0 ? (
                          <button
                            onClick={() => addItem(menu)}
                            className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-medium px-3 py-2 rounded-xl transition-all active:scale-95"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Tambah
                          </button>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQty(menu.id, qty - 1)}
                              className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5 text-gray-700" />
                            </button>
                            <span className="text-sm font-semibold w-5 text-center">{qty}</span>
                            <button
                              onClick={() => addItem(menu)}
                              className="w-7 h-7 rounded-lg bg-brand-600 hover:bg-brand-700 flex items-center justify-center transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5 text-white" />
                            </button>
                          </div>
                        )
                      ) : (
                        <span className="text-xs text-gray-400">Tidak tersedia</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
