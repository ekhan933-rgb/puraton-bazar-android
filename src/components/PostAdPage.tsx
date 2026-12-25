import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, ImagePlus } from 'lucide-react';
import { DIVISIONS } from '@/lib/types';
import { fetchCategories, postAd } from '@/lib/queries';
import type { Category } from '@/lib/types';
import { supabase } from '@/lib/supabase';

interface Props {
  navigate: (v: { page: 'ads' } | { page: 'detail'; adId: string } | { page: 'home' }) => void;
  userId: string;
}

export default function PostAdPage({ navigate, userId }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    is_negotiable: false,
    condition: 'ব্যবহৃত',
    category_slug: '',
    division: 'ঢাকা',
    location: '',
    seller_name: '',
    seller_phone: '',
    image_url: '',
  });

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => setError('ক্যাটাগরি লোড করা যায়নি।'));
  }, []);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("শুধু ছবি নির্বাচন করুন।");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("ছবির সাইজ ৫ MB-এর কম হতে হবে।");
      return;
    }
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    set("image_url", "");
    setError(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.title.trim() || !form.category_slug || !form.location.trim() || !form.seller_name.trim()) {
      setError('অনুগ্রহ করে শিরোনাম, ক্যাটাগরি, এলাকা ও আপনার নাম লিখুন।');
      return;
    }
    if (!/^01\d{9}$/.test(form.seller_phone.trim())) {
      setError('সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 01712345678)।');
      return;
    }
    const price = Number(form.price);
    if (!form.price || !Number.isFinite(price) || price <= 0) {
      setError('সঠিক দাম লিখুন।');
      return;
    }
    const imageValue = form.image_url.trim();
    if (imageValue && !selectedImage) {
      try {
        const parsed = new URL(imageValue);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw new Error('Invalid protocol');
      } catch {
        setError('ছবির জন্য সঠিক http:// অথবা https:// লিংক দিন।');
        return;
      }
    }

    setSubmitting(true);
    try {
        let img = imageValue;
        if (selectedImage) {
          const ext = selectedImage.name.split(".").pop()?.toLowerCase() || "jpg";
          const filePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
          const { error: uploadError } = await supabase.storage.from("ad-images").upload(filePath, selectedImage, { contentType: selectedImage.type, upsert: false });
          if (uploadError) throw uploadError;
          const { data } = supabase.storage.from("ad-images").getPublicUrl(filePath);
          img = data.publicUrl;
        }
      const ad = await postAd({
        user_id: userId,
        title: form.title.trim(),
        description: form.description.trim(),
        price,
        is_negotiable: form.is_negotiable,
        condition: form.condition,
        category_slug: form.category_slug,
        division: form.division,
        location: form.location.trim(),
        seller_name: form.seller_name.trim(),
        seller_phone: form.seller_phone.trim(),
        image_url: img,
        image_urls: img ? [img] : [],
      });
      setSuccessId(ad.id);
    } catch {
      setError('বিজ্ঞাপন পোস্ট করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  }

  if (successId) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <CheckCircle2 size={64} className="mx-auto text-emerald-600 mb-5" />
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">বিজ্ঞাপন পোস্ট হয়েছে!</h2>
        <p className="text-neutral-600 mb-8">আপনার বিজ্ঞাপন এখন সবাই দেখতে পাচ্ছে।</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate({ page: 'detail', adId: successId })}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-lg"
          >
            বিজ্ঞাপনটি দেখুন
          </button>
          <button
            onClick={() => navigate({ page: 'ads' })}
            className="border border-neutral-300 hover:bg-neutral-50 text-neutral-700 font-semibold px-6 py-3 rounded-lg"
          >
            সব বিজ্ঞাপন
          </button>
        </div>
      </div>
    );
  }

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-lg border border-neutral-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none text-sm';
  const labelCls = 'block text-sm font-medium text-neutral-700 mb-1.5';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate({ page: 'home' })}
        className="flex items-center gap-1.5 text-sm text-neutral-600 hover:text-emerald-700 mb-4"
      >
        <ArrowLeft size={16} />
        হোম
      </button>

      <div className="bg-white rounded-xl border border-neutral-200 p-6 md:p-8">
        <h1 className="text-2xl font-bold text-neutral-900 mb-1">ফ্রি বিজ্ঞাপন দিন</h1>
        <p className="text-sm text-neutral-500 mb-6">
          আপনার অ্যাকাউন্ট দিয়ে নিরাপদে বিজ্ঞাপন পোস্ট করুন।
        </p>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className={labelCls}>বিজ্ঞাপনের শিরোনাম *</label>
            <input
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="যেমন: স্যামসাং গ্যালাক্সি S23 প্রায় নতুন"
              className={inputCls}
              maxLength={100}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>ক্যাটাগরি *</label>
              <select
                value={form.category_slug}
                onChange={(e) => set('category_slug', e.target.value)}
                className={inputCls}
              >
                <option value="">বেছে নিন</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>অবস্থা</label>
              <select
                value={form.condition}
                onChange={(e) => set('condition', e.target.value)}
                className={inputCls}
              >
                <option value="ব্যবহৃত">ব্যবহৃত</option>
                <option value="নতুন">নতুন</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>দাম (টাকা) *</label>
              <input
                type="number"
                min="1"
                value={form.price}
                onChange={(e) => set('price', e.target.value)}
                placeholder="যেমন: 25000"
                className={inputCls}
              />
            </div>
            <div className="flex items-end pb-2.5">
              <label className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_negotiable}
                  onChange={(e) => set('is_negotiable', e.target.checked)}
                  className="w-4 h-4 accent-emerald-600"
                />
                দামে আলোচনা সম্ভব
              </label>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>বিভাগ *</label>
              <select
                value={form.division}
                onChange={(e) => set('division', e.target.value)}
                className={inputCls}
              >
                {DIVISIONS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>এলাকা / শহর *</label>
              <input
                value={form.location}
                onChange={(e) => set('location', e.target.value)}
                placeholder="যেমন: ধানমন্ডি, ঢাকা"
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>বিবরণ</label>
            <textarea
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="জিনিসটার অবস্থা, কত দিন ব্যবহার করা হয়েছে, কেন বিক্রি করছেন — বিস্তারিত লিখুন।"
              rows={5}
              className={inputCls}
              maxLength={2000}
            />
          </div>

          <div>
            <label className={labelCls}>
              <span className="flex items-center gap-1.5">
                <ImagePlus size={15} />
                  ছবি নির্বাচন করুন (Gallery থেকে)
              </span>
            </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className={inputCls}
              />
              <p className="text-xs text-neutral-500 mt-1">সর্বোচ্চ ৫ MB সাইজের ছবি নির্বাচন করুন।</p>
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="নির্বাচিত ছবির প্রিভিউ"
                  className="mt-2 w-32 h-24 object-cover rounded-lg border border-neutral-200"
                />
              )}
          </div>

          <div className="border-t border-neutral-100 pt-4">
            <h3 className="text-sm font-semibold text-neutral-900 mb-3">আপনার তথ্য</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>আপনার নাম *</label>
                <input
                  value={form.seller_name}
                  onChange={(e) => set('seller_name', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>মোবাইল নম্বর *</label>
                <input
                  value={form.seller_phone}
                  onChange={(e) => set('seller_phone', e.target.value)}
                  placeholder="01712345678"
                  inputMode="numeric"
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-2.5 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold py-3.5 rounded-lg transition-colors"
          >
            {submitting ? 'পোস্ট হচ্ছে...' : 'বিজ্ঞাপন পোস্ট করুন'}
          </button>
        </form>
      </div>
    </div>
  );
}
