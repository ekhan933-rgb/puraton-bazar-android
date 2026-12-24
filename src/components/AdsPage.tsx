import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { Ad, Category } from '@/lib/types';
import { DIVISIONS } from '@/lib/types';
import { fetchAds, fetchCategories } from '@/lib/queries';
import AdCard from './AdCard';
import { CategoryIcon } from './HomePage';

interface Props {
  navigate: (v: { page: 'detail'; adId: string } | { page: 'ads'; category?: string; query?: string }) => void;
  category?: string;
  query?: string;
}

export default function AdsPage({ navigate, category, query: initialQuery }: Props) {
  const [ads, setAds] = useState<Ad[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState(initialQuery ?? '');
  const [selCat, setSelCat] = useState(category ?? '');
  const [selDivision, setSelDivision] = useState('');
  const [sortAsc, setSortAsc] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [adsData, catsData] = await Promise.all([fetchAds(), fetchCategories()]);
        setAds(adsData);
        setCategories(catsData);
      } catch {
        setError('বিজ্ঞাপন লোড করা যায়নি। আবার চেষ্টা করুন।');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    setSelCat(category ?? '');
    setSearch(initialQuery ?? '');
  }, [category, initialQuery]);

  const filtered = useMemo(() => {
    let list = ads;
    if (selCat) list = list.filter((a) => a.category_slug === selCat);
    if (selDivision) list = list.filter((a) => a.division === selDivision);
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q)
      );
    }
    return [...list].sort((a, b) =>
      sortAsc ? a.price - b.price : b.price - a.price
    );
  }, [ads, selCat, selDivision, search, sortAsc]);

  const bn = (n: number) => new Intl.NumberFormat('bn-BD').format(n);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Search bar */}
      <div className="bg-white rounded-xl border border-neutral-200 p-3 flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="কী খুঁজছেন? যেমন: মোবাইল, গাড়ি, সোফা..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-neutral-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none text-sm"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-neutral-200 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
        >
          <SlidersHorizontal size={16} />
          ফিল্টার
        </button>
      </div>

      {showFilters && (
        <div className="bg-white rounded-xl border border-neutral-200 p-4 mb-6 grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1.5">বিভাগ</label>
            <select
              value={selDivision}
              onChange={(e) => setSelDivision(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-sm outline-none focus:border-emerald-500"
            >
              <option value="">সব বিভাগ</option>
              {DIVISIONS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1.5">ক্যাটাগরি</label>
            <select
              value={selCat}
              onChange={(e) => setSelCat(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-sm outline-none focus:border-emerald-500"
            >
              <option value="">সব ক্যাটাগরি</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1.5">দাম অনুযায়ী</label>
            <select
              value={sortAsc ? 'asc' : 'desc'}
              onChange={(e) => setSortAsc(e.target.value === 'asc')}
              className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-sm outline-none focus:border-emerald-500"
            >
              <option value="desc">দাম: বেশি থেকে কম</option>
              <option value="asc">দাম: কম থেকে বেশি</option>
            </select>
          </div>
          {(selDivision || selCat || search) && (
            <button
              onClick={() => {
                setSelDivision('');
                setSelCat('');
                setSearch('');
              }}
              className="flex items-center gap-1 text-sm text-red-600 hover:underline sm:col-span-3"
            >
              <X size={14} />
              সব ফিল্টার মুছুন
            </button>
          )}
        </div>
      )}

      {/* Category chips */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-4 -mx-1 px-1">
        <button
          onClick={() => setSelCat('')}
          className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
            selCat === ''
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white text-neutral-700 border-neutral-200 hover:border-emerald-400'
          }`}
        >
          সব
        </button>
        {categories.map((c) => (
          <button
            key={c.slug}
            onClick={() => setSelCat(c.slug)}
            className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
              selCat === c.slug
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-neutral-700 border-neutral-200 hover:border-emerald-400'
            }`}
          >
            <CategoryIcon slug={c.slug} size={15} />
            {c.name}
          </button>
        ))}
      </div>

      <p className="text-sm text-neutral-500 mb-4">
        {bn(filtered.length)} টি বিজ্ঞাপন পাওয়া গেছে
      </p>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl overflow-hidden animate-pulse">
              <div className="aspect-[4/3] bg-neutral-200" />
              <div className="p-3 space-y-2">
                <div className="h-4 bg-neutral-200 rounded" />
                <div className="h-5 bg-neutral-200 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-3">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-neutral-200 py-16 text-center">
          <Search size={40} className="mx-auto text-neutral-300 mb-4" />
          <p className="font-semibold text-neutral-700 mb-1">কোনো বিজ্ঞাপন পাওয়া যায়নি</p>
          <p className="text-sm text-neutral-500">অন্য কিছু খুঁজে দেখুন বা ফিল্টার বদলান</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((ad) => (
            <AdCard key={ad.id} ad={ad} onSelect={(id) => navigate({ page: 'detail', adId: id })} />
          ))}
        </div>
      )}
    </div>
  );
}
