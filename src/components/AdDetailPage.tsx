import { useEffect, useState } from 'react';
import { MapPin, Phone, Clock, ArrowLeft, Share2, Heart, BadgeCheck, Eye } from 'lucide-react';
import type { Ad } from '@/lib/types';
import { formatBDT, timeAgo } from '@/lib/types';
import { fetchAdById, fetchAdPhone } from '@/lib/queries';
import { isFavorite, toggleFavorite } from '@/lib/favorites';

interface Props {
  adId: string;
  navigate: (v: { page: 'ads' } | { page: 'home' }) => void;
}

export default function AdDetailPage({ adId, navigate }: Props) {
  const [ad, setAd] = useState<Ad | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImg, setActiveImg] = useState(0);
  const [fav, setFav] = useState(isFavorite(adId));
  const [phoneShown, setPhoneShown] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function showPhoneNumber() {
    setPhoneLoading(true);
    setPhoneError(null);
    try {
      const number = await fetchAdPhone(adId);
      if (number) {
        setPhoneNumber(number);
        setPhoneShown(true);
      } else {
        setPhoneError('বিক্রেতা ফোন নম্বর প্রকাশের অনুমতি দেননি।');
      }
    } catch {
      setPhoneError('ফোন নম্বর দেখতে লগইন করতে হবে।');
    } finally {
      setPhoneLoading(false);
    }
  }

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchAdById(adId);
        if (!data) setError('বিজ্ঞাপনটি খুঁজে পাওয়া যায়নি।');
        else setAd(data);
      } catch {
        setError('বিজ্ঞাপন লোড করা যায়নি।');
      } finally {
        setLoading(false);
      }
    })();
  }, [adId]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse">
        <div className="bg-white rounded-xl h-[420px]" />
      </div>
    );
  }

  if (error || !ad) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-neutral-700 font-semibold mb-4">{error ?? 'বিজ্ঞাপনটি পাওয়া যায়নি।'}</p>
        <button
          onClick={() => navigate({ page: 'ads' })}
          className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-emerald-700"
        >
          সব বিজ্ঞাপন দেখুন
        </button>
      </div>
    );
  }

  const images = ad.image_urls?.length ? ad.image_urls : ad.image_url ? [ad.image_url] : [];

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <button
        onClick={() => navigate({ page: 'ads' })}
        className="flex items-center gap-1.5 text-sm text-neutral-600 hover:text-emerald-700 mb-4"
      >
        <ArrowLeft size={16} />
        সব বিজ্ঞাপন
      </button>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: images + description */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
            <div className="relative aspect-[4/3] bg-neutral-100">
              {images.length > 0 && (
                <img
                  src={images[activeImg]}
                  alt={ad.title}
                  className="w-full h-full object-cover"
                />
              )}
              <button
                onClick={() => setFav(toggleFavorite(ad.id))}
                className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center shadow ${
                  fav ? 'bg-red-500 text-white' : 'bg-white/90 text-neutral-500 hover:text-red-500'
                }`}
                aria-label="প্রিয় তালিকায় যোগ করুন"
              >
                <Heart size={19} fill={fav ? 'currentColor' : 'none'} />
              </button>
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                      i === activeImg ? 'border-emerald-600' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-neutral-200 p-5">
            <h2 className="font-bold text-neutral-900 mb-3">বিবরণ</h2>
            <p className="text-neutral-700 text-sm leading-relaxed whitespace-pre-line">
              {ad.description || 'কোনো বিবরণ দেওয়া হয়নি।'}
            </p>
          </div>
        </div>

        {/* Right: info card */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-neutral-200 p-5">
            <div className="flex items-start justify-between gap-2">
              <h1 className="text-xl font-bold text-neutral-900 leading-snug">{ad.title}</h1>
              <button onClick={share} className="shrink-0 p-2 rounded-lg hover:bg-neutral-100 text-neutral-500" title="লিংক কপি করুন">
                <Share2 size={18} />
              </button>
            </div>
            <p className="text-3xl font-bold text-emerald-700 mt-3">{formatBDT(ad.price)}</p>
            {ad.is_negotiable && (
              <span className="inline-block mt-2 text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 rounded px-2 py-0.5">
                দামে আলোচনা সম্ভব
              </span>
            )}
            <div className="mt-4 space-y-2 text-sm text-neutral-600">
              <div className="flex items-center gap-2">
                <Clock size={15} className="text-neutral-400" />
                {timeAgo(ad.created_at)}
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={15} className="text-neutral-400" />
                {ad.location}, {ad.division}
              </div>
              <div className="flex items-center gap-2">
                <BadgeCheck size={15} className="text-neutral-400" />
                অবস্থা: {ad.condition}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-neutral-200 p-5">
            <h3 className="font-semibold text-neutral-900 mb-1">বিক্রেতার তথ্য</h3>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-lg">
                {ad.seller_name.charAt(0)}
              </span>
              <div>
                <p className="font-medium text-neutral-900">{ad.seller_name}</p>
                <p className="text-xs text-neutral-500">ব্যক্তিগত বিক্রেতা</p>
              </div>
            </div>
            {phoneShown && phoneNumber ? (
              <a
                href={`tel:${phoneNumber}`}
                className="flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-lg transition-colors"
              >
                <Phone size={18} />
                {phoneNumber}
              </a>
            ) : (
              <button
                onClick={showPhoneNumber}
                disabled={phoneLoading}
                className="flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold py-3 rounded-lg transition-colors"
              >
                <Eye size={18} />
                {phoneLoading ? 'লোড হচ্ছে...' : 'ফোন নম্বর দেখুন'}
              </button>
            )}
            {phoneError && (
              <p className="text-sm text-red-600 mt-2 text-center">{phoneError}</p>
            )}
            <p className="text-[11px] text-neutral-400 mt-3 text-center">
              লেনদেনের আগে নিজে জিনিসটা দেখে নিন। অগ্রিম টাকা পাঠাবেন না।
            </p>
          </div>

          {copied && (
            <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg px-4 py-2.5 text-sm text-center">
              লিংক কপি হয়েছে
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
