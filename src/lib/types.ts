export interface Ad {
  user_id?: string;
  id: string;
  title: string;
  description: string;
  price: number;
  is_negotiable: boolean;
  condition: string;
  category_slug: string;
  division: string;
  location: string;
  seller_name: string;
  seller_phone: string;
  image_url: string;
  image_urls: string[];
  status: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  sort_order: number;
}

export const DIVISIONS = [
  'ঢাকা',
  'চট্টগ্রাম',
  'রাজশাহী',
  'খুলনা',
  'সিলেট',
  'বরিশাল',
  'রংপুর',
  'ময়মনসিংহ',
  'কুমিল্লা',
] as const;

export function formatBDT(price: number): string {
  return '৳ ' + new Intl.NumberFormat('bn-BD').format(price);
}

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'এইমাত্র';
  if (mins < 60) return `${new Intl.NumberFormat('bn-BD').format(mins)} মিনিট আগে`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${new Intl.NumberFormat('bn-BD').format(hours)} ঘণ্টা আগে`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${new Intl.NumberFormat('bn-BD').format(days)} দিন আগে`;
  const months = Math.floor(days / 30);
  return `${new Intl.NumberFormat('bn-BD').format(months)} মাস আগে`;
}
