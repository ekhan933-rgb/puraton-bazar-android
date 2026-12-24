import { useEffect, useState } from 'react';
import { ChevronRight, Sparkles, ShieldCheck, Clock, Smartphone, Car, Bike, Building2, Laptop, Armchair, Tag } from 'lucide-react';
import type { Ad, Category } from '@/lib/types';
import { fetchAds, fetchCategories } from '@/lib/queries';
import AdCard from './AdCard';

interface Props {
  navigate: (v: { page: 'ads'; category?: string; query?: string } | { page: 'post' } | { page: 'home' } | { page: 'detail'; adId: string }) => void;
}

const iconMap: Record<string, typeof Tag> = {
  mobile: Smartphone,
  cars: Car,
  bikes: Bike,
  property: Building2,
  electronics: Laptop,
  furniture: Armchair,
};

export function CategoryIcon({ slug, size = 24 }: { slug: string; size?: number }) {
  const Icon = iconMap[slug] ?? Tag;
  return <Icon size={size} />;
}

export default function HomePage({ navigate }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [latest, setLatest] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [cats, ads] = await Promise.all([fetchCategories(), fetchAds()]);
        setCategories(cats);
        setLatest(ads.slice(0, 8));
      } catch {
        setError('বিজ্ঞাপন লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      <section className="bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-14 md:py-20 text-center">
          <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4">
            পুরাতন জিনিসের নতুন ঠিকানা
          </h1>
          <p className="text-emerald-50 text-base md:text-lg mb-8 max-w-2xl mx-auto">
            বাংলাদেশের সবচেয়ে সহজ ক্লাসিফাইড মার্কেটপ্লেস — যা খুঁজছেন সব এক জায়গায়।
          </p>
          <button
            onClick={() => navigate({ page: 'post' })}
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-8 py-3.5 rounded-xl shadow-lg transition-all hover:shadow-xl hover:-translate-y-0.5"
          >
            <Sparkles size={20} />
            ফ্রি বিজ্ঞাপন দিন
          </button>
        </div>
      </section>

      <section className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center justify-center gap-2 text-neutral-700">
            <ShieldCheck className="text-emerald-600" size={20} />
            ১০০% ফ্রি বিজ্ঞাপন
          </div>
          <div className="flex items-center justify-center gap-2 text-neutral-700">
            <Clock className="text-emerald-600" size={20} />
            মিনিটেই পোস্ট হয়
          </div>
          <div className="flex items-center justify-center gap-2 text-neutral-700">
            <Sparkles className="text-emerald-600" size={20} />
            সারা বাংলাদেশে
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-10">
        <h2 className="text-xl md:text-2xl font-bold text-neutral-900 mb-6">ক্যাটাগরি সমূহ</h2>
        {loading ? (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl h-28 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => navigate({ page: 'ads', category: cat.slug })}
                className="bg-white rounded-xl border border-neutral-200 p-4 flex flex-col items-center gap-3 hover:border-emerald-500 hover:shadow-md transition-all group"
              >
                <span className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <CategoryIcon slug={cat.slug} />
                </span>
                <span className="text-sm font-medium text-neutral-800">{cat.name}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-neutral-900">সাম্প্রতিক বিজ্ঞাপন</h2>
          <button
            onClick={() => navigate({ page: 'ads' })}
            className="flex items-center gap-1 text-emerald-700 font-medium text-sm hover:gap-2 transition-all"
          >
            সব দেখুন
            <ChevronRight size={16} />
          </button>
        </div>
        {error && (
          <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-3">{error}</div>
        )}
        {!loading && !error && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {latest.map((ad) => (
              <AdCard key={ad.id} ad={ad} onSelect={(id) => navigate({ page: 'detail', adId: id })} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
