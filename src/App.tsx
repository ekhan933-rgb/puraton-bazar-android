import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { LogIn, LogOut, UserRound } from 'lucide-react';
import AuthPage from '@/components/AuthPage';
import { supabase } from '@/lib/supabase';
import { Home, Search, PlusCircle, Heart, Store, Menu, X } from 'lucide-react';
import HomePage from '@/components/HomePage';
import AdsPage from '@/components/AdsPage';
import AdDetailPage from '@/components/AdDetailPage';
import PostAdPage from '@/components/PostAdPage';
import FavoritesPage from '@/components/FavoritesPage';
import PrivacyPolicyPage from '@/components/PrivacyPolicyPage';
import AccountDeletionPage from '@/components/AccountDeletionPage';
import { AD_FAVORITES_EVENT } from '@/lib/favorites';

export interface View {
  page: 'home' | 'ads' | 'detail' | 'post' | 'favorites' | 'auth' | 'privacy' | 'delete-account';
  adId?: string;
  category?: string;
  query?: string;
}

export default function App() {
  const [view, setView] = useState<View>({ page: 'home' });
  const [menuOpen, setMenuOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [favCount, setFavCount] = useState<number>(
    JSON.parse(localStorage.getItem('pb_favorites') || '[]').length
  );

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });
    return () => authListener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const update = () => {
      const favs = JSON.parse(localStorage.getItem('pb_favorites') || '[]') as string[];
      setFavCount(favs.length);
    };
    window.addEventListener(AD_FAVORITES_EVENT, update);
    return () => window.removeEventListener(AD_FAVORITES_EVENT, update);
  }, []);

  function navigate(v: View) {
    if (v.page === 'post' && !session) v = { page: 'auth' };
    setView(v);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }

  const navItems = [
    { key: 'home' as const, label: 'হোম', icon: Home },
    { key: 'ads' as const, label: 'সব বিজ্ঞাপন', icon: Search },
    { key: 'post' as const, label: 'বিজ্ঞাপন দিন', icon: PlusCircle },
    { key: 'favorites' as const, label: 'প্রিয় তালিকা', icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-neutral-100 flex flex-col">
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate({ page: 'home' })}
            className="flex items-center gap-2 shrink-0"
          >
            <span className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
              <Store size={20} />
            </span>
            <span className="text-xl font-bold text-neutral-900 hidden sm:block">
              পুরাতন বাজার
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => navigate({ page: key })}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  view.page === key
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                <Icon size={18} />
                {label}
                {key === 'favorites' && favCount > 0 && (
                  <span className="bg-emerald-600 text-white text-xs rounded-full px-1.5 py-0.5">
                    {new Intl.NumberFormat('bn-BD').format(favCount)}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {session ? (
            <div className="hidden md:flex items-center gap-2 text-sm text-neutral-600">
              <UserRound size={17} />
              <span className="max-w-32 truncate">{session.user.email}</span>
              <button onClick={async () => { await supabase.auth.signOut(); navigate({ page: 'home' }); }} className="text-rose-600 hover:text-rose-700 font-semibold">লগআউট</button>
            </div>
          ) : (
            <button onClick={() => navigate({ page: 'auth' })} className="hidden md:flex items-center gap-2 text-emerald-700 font-semibold text-sm px-3 py-2">
              <LogIn size={17} /> লগইন / রেজিস্ট্রেশন
            </button>
          )}

          <button
            onClick={() => navigate({ page: 'post' })}
            className="hidden md:flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
          >
            <PlusCircle size={18} />
            ফ্রি বিজ্ঞাপন দিন
          </button>

          <button
            className="md:hidden p-2 text-neutral-700"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="মেনু"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {menuOpen && (
          <nav className="md:hidden border-t border-neutral-200 bg-white px-4 py-2 flex flex-col">
            {navItems.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => navigate({ page: key })}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium ${
                  view.page === key
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-neutral-700'
                }`}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
            <button onClick={async () => { if (session) { await supabase.auth.signOut(); navigate({ page: 'home' }); } else navigate({ page: 'auth' }); }} className="flex items-center gap-3 px-3 py-3 text-sm font-medium text-emerald-700">
              {session ? <LogOut size={18} /> : <LogIn size={18} />}
              {session ? 'লগআউট' : 'লগইন / রেজিস্ট্রেশন'}
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {!authReady ? (
          <div className="py-20 text-center text-neutral-500">লোড হচ্ছে...</div>
        ) : null}
        {authReady && view.page === 'auth' && (
          <AuthPage onSuccess={() => navigate({ page: 'home' })} />
        )}
        {authReady && view.page === 'home' && <HomePage navigate={navigate} />}
        {authReady && view.page === 'ads' && (
          <AdsPage navigate={navigate} category={view.category} query={view.query} />
        )}
        {authReady && view.page === 'detail' && view.adId && (
          <AdDetailPage adId={view.adId} navigate={navigate} />
        )}
        {authReady && view.page === 'post' && <PostAdPage navigate={navigate} userId={session?.user.id ?? ''} />}
        {authReady && view.page === 'favorites' && <FavoritesPage navigate={navigate} />}
        {authReady && view.page === 'privacy' && (
          <PrivacyPolicyPage onBack={() => navigate({ page: 'home' })} />
        )}
        {authReady && view.page === 'delete-account' && !session && (
          <AuthPage onSuccess={() => navigate({ page: 'delete-account' })} />
        )}
        {authReady && view.page === 'delete-account' && session && (
          <AccountDeletionPage
            onBack={() => navigate({ page: 'home' })}
            onDeleted={() => navigate({ page: 'home' })}
          />
        )}
      </main>

      <footer className="bg-neutral-900 text-neutral-400 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-10 grid gap-8 sm:grid-cols-3 text-sm">
          <div>
            <div className="flex items-center gap-2 text-white font-bold text-lg mb-3">
              <Store size={20} />
              পুরাতন বাজার
            </div>
            <p>বাংলাদেশের বিশ্বস্ত অনলাইন মার্কেটপ্লেস। পুরাতন জিনিস বিক্রি করুন, নতুন সম্ভাবনা কিনুন।</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">জনপ্রিয় ক্যাটাগরি</h4>
            <ul className="space-y-2">
              <li><button onClick={() => navigate({ page: 'ads', category: 'mobile' })} className="hover:text-white">মোবাইল</button></li>
              <li><button onClick={() => navigate({ page: 'ads', category: 'cars' })} className="hover:text-white">গাড়ি</button></li>
              <li><button onClick={() => navigate({ page: 'ads', category: 'property' })} className="hover:text-white">রিয়েল এস্টেট</button></li>
              <li><button onClick={() => navigate({ page: 'privacy' })} className="hover:text-white">Privacy Policy</button></li>
              <li><button onClick={() => navigate({ page: 'delete-account' })} className="hover:text-white">Account Deletion</button></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">নিরাপদ লেনদেনের টিপস</h4>
            <ul className="space-y-2">
              <li>কেনার আগে জিনিসটা নিজে দেখে নিন</li>
              <li>সম্ভব হলে সরাসরি দেখা করুন</li>
              <li>অগ্রিম টাকা পাঠাবেন না</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-neutral-800 py-4 text-center text-xs">
          © ২০২৬ পুরাতন বাজার — সর্বস্বত্ব সংরক্ষিত
        </div>
      </footer>
    </div>
  );
}
