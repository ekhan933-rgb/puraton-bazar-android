import { useEffect, useState } from 'react';
import { Heart, ArrowLeft } from 'lucide-react';
import type { Ad } from '@/lib/types';
import { fetchAds } from '@/lib/queries';
import { getFavorites, AD_FAVORITES_EVENT } from '@/lib/favorites';
import AdCard from './AdCard';

interface Props {
  navigate: (v: { page: 'detail'; adId: string } | { page: 'ads' } | { page: 'home' }) => void;
}

export default function FavoritesPage({ navigate }: Props) {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favs, setFavs] = useState<string[]>(getFavorites());

  useEffect(() => {
    const onChange = () => setFavs(getFavorites());
    window.addEventListener(AD_FAVORITES_EVENT, onChange);
    return () => window.removeEventListener(AD_FAVORITES_EVENT, onChange);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        setAds(await fetchAds());
      } catch {
        setError('বিজ্ঞাপন লোড করা যায়নি।');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const favAds = ads.filter((a) => favs.includes(a.id));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate({ page: 'home' })}
        className="flex items-center gap-1.5 text-sm text-neutral-600 hover:text-emerald-700 mb-4"
      >
        <ArrowLeft size={16} />
        হোম
      </button>

      <h1 className="text-2xl font-bold text-neutral-900 mb-6">প্রিয় তালিকা</h1>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl h-72 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-3">{error}</div>
      ) : favAds.length === 0 ? (
        <div className="bg-white rounded-xl border border-neutral-200 py-16 text-center">
          <Heart size={40} className="mx-auto text-neutral-300 mb-4" />
          <p className="font-semibold text-neutral-700 mb-1">প্রিয় তালিকা এখন খালি</p>
          <p className="text-sm text-neutral-500 mb-6">
            পছন্দের বিজ্ঞাপনে হার্ট চিহ্নে ক্লিক করে এখানে সেভ করুন
          </p>
          <button
            onClick={() => navigate({ page: 'ads' })}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-lg"
          >
            বিজ্ঞাপন দেখুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {favAds.map((ad) => (
            <AdCard key={ad.id} ad={ad} onSelect={(id) => navigate({ page: 'detail', adId: id })} />
          ))}
        </div>
      )}
    </div>
  );
}
