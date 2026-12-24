import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, Store, UserRound } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Mode = 'login' | 'signup' | 'reset';

interface Props { onSuccess: () => void }

export default function AuthPage({ onSuccess }: Props) {
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      if (mode === 'signup') {
        if (name.trim().length < 2) throw new Error('আপনার নাম কমপক্ষে ২ অক্ষরের হতে হবে।');
        if (password.length < 8) throw new Error('পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের দিন।');
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { data: { full_name: name.trim() } },
        });
        if (authError) throw authError;
        if (data.session) onSuccess();
        else setMessage('রেজিস্ট্রেশন হয়েছে। ইমেইলে পাঠানো verification link খুলে অ্যাকাউন্ট নিশ্চিত করুন, তারপর লগইন করুন।');
      } else if (mode === 'login') {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (authError) throw authError;
        onSuccess();
      } else {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
        if (authError) throw authError;
        setMessage('পাসওয়ার্ড রিসেট করার লিংক আপনার ইমেইলে পাঠানো হয়েছে।');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'কাজটি সম্পন্ন হয়নি। আবার চেষ্টা করুন।');
    } finally { setBusy(false); }
  }

  const inputClass = 'w-full rounded-xl border border-neutral-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100';
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white"><Store size={28} /></div>
          <h1 className="text-2xl font-bold text-neutral-900">{mode === 'signup' ? 'নতুন অ্যাকাউন্ট খুলুন' : mode === 'reset' ? 'পাসওয়ার্ড রিসেট' : 'আপনার অ্যাকাউন্টে লগইন করুন'}</h1>
          <p className="mt-2 text-sm text-neutral-500">পুরাতন বাজারে কেনা-বেচা শুরু করুন</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          {mode === 'signup' && <label className="block"><span className="mb-1.5 block text-sm font-medium text-neutral-700">আপনার নাম</span><span className="relative block"><UserRound className="absolute left-3.5 top-3.5 text-neutral-400" size={18}/><input required autoComplete="name" value={name} onChange={e => setName(e.target.value)} className={inputClass} placeholder="সম্পূর্ণ নাম" /></span></label>}
          <label className="block"><span className="mb-1.5 block text-sm font-medium text-neutral-700">ইমেইল</span><span className="relative block"><Mail className="absolute left-3.5 top-3.5 text-neutral-400" size={18}/><input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className={inputClass} placeholder="name@example.com" /></span></label>
          {mode !== 'reset' && <label className="block"><span className="mb-1.5 block text-sm font-medium text-neutral-700">পাসওয়ার্ড</span><span className="relative block"><LockKeyhole className="absolute left-3.5 top-3.5 text-neutral-400" size={18}/><input required minLength={8} type={showPassword ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} className={`${inputClass} pr-12`} placeholder="কমপক্ষে ৮ অক্ষর"/><button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-3 text-neutral-400" aria-label="পাসওয়ার্ড দেখুন">{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></span></label>}
          {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          {message && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">{busy ? 'অপেক্ষা করুন...' : mode === 'signup' ? 'রেজিস্ট্রেশন করুন' : mode === 'reset' ? 'রিসেট লিংক পাঠান' : 'লগইন করুন'}</button>
        </form>
        <div className="mt-5 space-y-3 text-center text-sm">
          {mode === 'login' && <><button onClick={() => { setMode('reset'); setError(''); setMessage(''); }} className="text-emerald-700 hover:underline">পাসওয়ার্ড ভুলে গেছেন?</button><p className="text-neutral-600">নতুন এখানে? <button onClick={() => { setMode('signup'); setError(''); setMessage(''); }} className="font-semibold text-emerald-700 hover:underline">অ্যাকাউন্ট খুলুন</button></p></>}
          {mode !== 'login' && <button onClick={() => { setMode('login'); setError(''); setMessage(''); }} className="font-semibold text-emerald-700 hover:underline">লগইন পেজে ফিরে যান</button>}
          <button onClick={onSuccess} className="mx-auto flex items-center gap-1 text-neutral-500 hover:text-neutral-800"><ArrowLeft size={15}/> হোমে ফিরে যান</button>
        </div>
      </div>
    </div>
  );
}
