import { supabase } from './supabase';
import type { Ad, Category } from './types';

const PUBLIC_AD_FIELDS =
  'id,user_id,title,description,price,is_negotiable,condition,category_slug,division,location,seller_name,image_url,image_urls,status,created_at';

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order');

  if (error) throw error;
  return data ?? [];
}

export async function fetchAds(): Promise<Ad[]> {
  const { data, error } = await supabase
    .from('ads')
    .select(PUBLIC_AD_FIELDS)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Ad[];
}

export async function fetchAdById(id: string): Promise<Ad | null> {
  const { data, error } = await supabase
    .from('ads')
    .select(PUBLIC_AD_FIELDS)
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return (data as Ad) ?? null;
}

export async function fetchAdPhone(id: string): Promise<string | null> {
  const { data, error } = await supabase.rpc('reveal_ad_phone', {
    p_ad_id: id,
  });

  if (error) throw error;
  return data ?? null;
}

export async function postAd(
  ad: Omit<Ad, 'id' | 'status' | 'created_at'> & {
    user_id: string;
    phone_visible: boolean;
  }
): Promise<Ad> {
  const { data, error } = await supabase
    .from('ads')
    .insert({
      user_id: ad.user_id,
      title: ad.title,
      description: ad.description,
      price: ad.price,
      is_negotiable: ad.is_negotiable,
      condition: ad.condition,
      category_slug: ad.category_slug,
      division: ad.division,
      location: ad.location,
      seller_name: ad.seller_name,
      seller_phone: ad.seller_phone,
      phone_visible: ad.phone_visible,
      image_url: ad.image_url,
      image_urls: ad.image_urls,
    })
    .select(PUBLIC_AD_FIELDS)
    .single();

  if (error) throw error;
  return data as Ad;
}
