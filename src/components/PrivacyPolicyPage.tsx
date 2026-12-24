import { ArrowLeft, ShieldCheck } from 'lucide-react';

export default function PrivacyPolicyPage({ onBack }: { onBack: () => void }) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button onClick={onBack} className="flex items-center gap-2 text-emerald-700 mb-6">
        <ArrowLeft size={18} /> ফিরে যান
      </button>

      <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <ShieldCheck size={30} className="text-emerald-600" />
          <h1 className="text-2xl font-bold text-neutral-900">Privacy Policy</h1>
        </div>
        <p className="text-sm text-neutral-500 mb-6">গোপনীয়তা নীতি — সর্বশেষ আপডেট: ২৩ ডিসেম্বর ২০২৬</p>

        <div className="space-y-6 text-neutral-700 leading-7">
          <section>
            <h2 className="font-bold text-lg text-neutral-900">১. আমরা কী তথ্য সংগ্রহ করি</h2>
            <p>অ্যাকাউন্ট তৈরি ও ব্যবহার করার সময় আপনার ইমেইল ঠিকানা এবং বিজ্ঞাপন দেওয়ার সময় আপনার দেওয়া নাম, ফোন নম্বর, পণ্যের বিবরণ, অবস্থান ও ছবির লিংক সংগ্রহ করা হতে পারে।</p>
          </section>

          <section>
            <h2 className="font-bold text-lg text-neutral-900">২. তথ্য ব্যবহারের উদ্দেশ্য</h2>
            <p>অ্যাকাউন্ট পরিচালনা, বিজ্ঞাপন প্রকাশ, ক্রেতা ও বিক্রেতার যোগাযোগ এবং সেবার নিরাপত্তা বজায় রাখতে এসব তথ্য ব্যবহার করা হয়।</p>
          </section>

          <section>
            <h2 className="font-bold text-lg text-neutral-900">৩. ফোন নম্বরের গোপনীয়তা</h2>
            <p>বিজ্ঞাপন দেওয়ার সময় ফোন নম্বর প্রকাশের অনুমতি দেওয়া বা না দেওয়ার সুযোগ রয়েছে। অনুমতি না দিলে ক্রেতাদের কাছে নম্বর প্রকাশ করা হবে না। অনুমতি দিলে লগইন করা ক্রেতা “ফোন নম্বর দেখুন” অপশন ব্যবহার করে নম্বর দেখতে পারবেন।</p>
          </section>

          <section>
            <h2 className="font-bold text-lg text-neutral-900">৪. তথ্য সংরক্ষণ ও নিরাপত্তা</h2>
            <p>অ্যাকাউন্ট ও বিজ্ঞাপনের তথ্য Supabase-এর সার্ভারে সংরক্ষিত হয়। তথ্য সুরক্ষায় অ্যাক্সেস নিয়ন্ত্রণ ও ডাটাবেস নিরাপত্তা নীতি ব্যবহার করা হয়। তবে ইন্টারনেটে কোনো ব্যবস্থাই শতভাগ ঝুঁকিমুক্ত নয়।</p>
          </section>

          <section>
            <h2 className="font-bold text-lg text-neutral-900">৫. তৃতীয় পক্ষের সেবা</h2>
            <p>ওয়েবসাইট পরিচালনায় Supabase-এর মতো প্রযুক্তি সেবা ব্যবহার করা হয়। এসব সেবার নিজস্ব গোপনীয়তা নীতি প্রযোজ্য হতে পারে।</p>
          </section>

          <section>
            <h2 className="font-bold text-lg text-neutral-900">৬. অ্যাকাউন্ট ও তথ্য মুছে ফেলা</h2>
            <p>আপনি Account Deletion পেজ থেকে নিজের অ্যাকাউন্ট মুছে ফেলতে পারবেন। অ্যাকাউন্ট মুছে ফেললে আপনার অ্যাকাউন্টের সঙ্গে যুক্ত বিজ্ঞাপনও মুছে ফেলা হবে।</p>
          </section>

          <section>
            <h2 className="font-bold text-lg text-neutral-900">৭. নীতিমালার পরিবর্তন</h2>
            <p>প্রয়োজন অনুযায়ী এই নীতিমালা পরিবর্তন হতে পারে। পরিবর্তিত নীতিমালা এই পেজে প্রকাশ করা হবে।</p>
          </section>

          <section>
            <h2 className="font-bold text-lg text-neutral-900">৮. যোগাযোগ</h2>
            <p>গোপনীয়তা সংক্রান্ত প্রশ্ন বা অনুরোধের জন্য: [এখানে যোগাযোগের ইমেইল যুক্ত করুন]</p>
          </section>
        </div>
      </div>
    </div>
  );
}
