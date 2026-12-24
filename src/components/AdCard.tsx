import { Heart, MapPin, BadgeCheck } from 'lucide-react';
import type { Ad } from '@/lib/types';
import { formatBDT, timeAgo } from '@/lib/types';
import { isFavorite, toggleFavorite } from '@/lib/favorites';
import { useState } from 'react';

interface Props {
  ad: Ad;
  onSelect: (id: string) => void;
}

export default function AdCard({ ad, onSelect }: Props) {
  const [fav, setFav] = useState(isFavorite(ad.id));

  function handleFav(e: React.MouseEvent) {
    e.stopPropagation();
    setFav(toggleFavorite(ad.id));
  }

  return (
    <div
      onClick={() => onSelect(ad.id)}
      className="bg-white rounded-xl border border-neutral-200 overflow-hidden cursor-pointer hover:shadow-lg hover:-translate-y-0.5 transition-all group"
    >
      <div className="relative aspect-[4/3] bg-neutral-100 overflow-hidden">
        {ad.image_url ? (
          <img
            src={ad.image_url}
            alt={ad.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-400 text-sm">
            ছবি নেই
          </div>
        )}
        <button
          onClick={handleFav}
          aria-label="প্রিয় তালিকায় যোগ করুন"
          className={`absolute top-2 right-2 w-9 h-9 rounded-full flex items-center justify-center shadow transition-colors ${
            fav ? 'bg-red-500 text-white' : 'bg-white/90 text-neutral-500 hover:text-red-500'
          }`}
        >
          <Heart size={17} fill={fav ? 'currentColor' : 'none'} />
        </button>
        {ad.condition === 'নতুন' && (
          <span className="absolute top-2 left-2 bg-amber-500 text-white text-[11px] font-semibold px-2 py-0.5 rounded">
            নতুন
          </span>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-neutral-900 text-sm md:text-base line-clamp-1 group-hover:text-emerald-700">
          {ad.title}
        </h3>
        <p className="text-lg md:text-xl font-bold text-emerald-700 mt-1">{formatBDT(ad.price)}</p>
        <div className="flex items-center justify-between mt-2 text-xs text-neutral-500">
          <span className="flex items-center gap-1">
            <MapPin size={13} />
            {ad.location}
          </span>
          <span>{timeAgo(ad.created_at)}</span>
        </div>
      </div>
    </div>
  );
}
