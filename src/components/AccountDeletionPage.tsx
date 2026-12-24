import { useState } from 'react';
import { ArrowLeft, AlertTriangle, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function AccountDeletionPage({
  onBack,
  onDeleted,
}: {
  onBack: () => void;
  onDeleted: () => void;
}) {
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function deleteAccount() {
    if (confirmation !== 'DELETE') return;

    setLoading(true);
    setError('');

    const { data, error: functionError } =
      await supabase.functions.invoke('delete-account');

    if (functionError || !data?.success) {
      setError(data?.error || functionError?.message || 'অ্যাকাউন্ট মুছতে সমস্যা হয়েছে।');
      setLoading(false);
      return;
    }

    localStorage.removeItem('pb_favorites');
    await supabase.auth.signOut();
    onDeleted();
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button onClick={onBack} className="flex items-center gap-2 text-emerald-700 mb-6">
        <ArrowLeft size={18} /> ফিরে যান
      </button>

      <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4 text-rose-600">
          <AlertTriangle size={30} />
          <h1 className="text-2xl font-bold">Account Deletion</h1>
        </div>

        <p className="text-neutral-700 leading-7 mb-4">
          আপনি আপনার পুরাতন বাজার অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলতে যাচ্ছেন।
        </p>

        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 mb-6 text-rose-800">
          <p className="font-semibold mb-2">সতর্কতা: এই কাজটি ফেরানো যাবে না।</p>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            <li>আপনার অ্যাকাউন্ট মুছে যাবে।</li>
            <li>আপনার দেওয়া সব বিজ্ঞাপন মুছে যাবে।</li>
            <li>অ্যাকাউন্টে আবার প্রবেশ করতে নতুন করে নিবন্ধন করতে হবে।</li>
          </ul>
        </div>

        <label className="block text-sm font-medium text-neutral-700 mb-2">
          নিশ্চিত করতে নিচে ইংরেজিতে DELETE লিখুন।
        </label>
        <input
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          placeholder="DELETE"
          className="w-full border border-neutral-300 rounded-lg px-4 py-3 mb-4"
          autoComplete="off"
        />

        {error && <p className="text-sm text-rose-600 mb-4">{error}</p>}

        <button
          onClick={deleteAccount}
          disabled={confirmation !== 'DELETE' || loading}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-semibold py-3"
        >
          <Trash2 size={18} />
          {loading ? 'অ্যাকাউন্ট মুছে ফেলা হচ্ছে...' : 'স্থায়ীভাবে অ্যাকাউন্ট মুছুন'}
        </button>
      </div>
    </div>
  );
}
