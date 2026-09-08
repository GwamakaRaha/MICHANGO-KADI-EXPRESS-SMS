import React, { useState } from 'react';
import { Users, HeartHandshake, MessageSquare, ShieldCheck, ArrowRight, CheckCircle, Calendar, Sparkles } from 'lucide-react';
import { AuthModal } from './AuthModal';

interface LandingPageProps {
  onStart: () => void;
  onLogin: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart, onLogin }) => {
  const [authMode, setAuthMode] = useState<'signup' | 'login' | null>(null);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#07111F] text-slate-900 dark:text-white flex flex-col justify-between selection:bg-[#F58220] selection:text-slate-900 dark:text-white">
      {/* Header */}
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F58220] to-[#FF9A3D] flex items-center justify-center shadow-lg shadow-[#F58220]/20 font-bold text-xl text-slate-900 dark:text-white">
            K
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">Kadi Express Mchango</h1>
            <p className="text-xs text-[#D8AA45] font-medium">Simamia Michango & Kamati</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setAuthMode('login')}
            className="text-sm font-medium text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:text-white px-4 py-2 rounded-lg transition"
          >
            Ingia
          </button>
          <button
            onClick={() => setAuthMode('signup')}
            className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-[#F58220]/25 transition flex items-center gap-2"
          >
            Anza Sasa <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto w-full px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 px-4 py-2 rounded-full text-xs font-semibold text-[#D8AA45]">
            <Sparkles className="w-3.5 h-3.5 text-[#F58220]" /> Mfumo Maalum kwa Harusi, Send-off na Sherehe Tanzania
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#D8AA45] uppercase">
            Kadi Express Mchango
          </h1>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white">
            Simamia michango, kamati na maendeleo ya tukio lako.
          </h2>
          <p className="text-lg text-slate-700 dark:text-gray-300 max-w-xl leading-relaxed">
            Kusanya na fuatilia ahadi na michango, wasiliana na wachangiaji kwa urahisi, na simamia kamati yako sehemu moja.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
            <button
              onClick={() => setAuthMode('signup')}
              className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white font-bold px-8 py-4 rounded-xl shadow-xl shadow-[#F58220]/30 transition text-center flex items-center justify-center gap-3 text-base"
            >
              Anza Sasa
            </button>
            <button
              onClick={() => setAuthMode('login')}
              className="bg-white dark:bg-[#0B1B2D] hover:bg-[#132842] border border-slate-300 dark:border-gray-700 text-slate-700 dark:text-gray-200 font-semibold px-6 py-4 rounded-xl transition text-center"
            >
              Ingia
            </button>
            <a
              href="#how-it-works"
              className="text-center sm:text-left text-sm font-semibold text-[#D8AA45] hover:underline px-2 py-4"
            >
              Jinsi inavyofanya kazi
            </a>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-200 dark:border-gray-800/80">
            <div>
              <p className="text-3xl font-extrabold text-[#D8AA45]">TSh 20M+</p>
              <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Malengo Yanayosimamiwa</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-[#F58220]">100%</p>
              <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Uwazi wa Fedha</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-[#D8AA45]">WhatsApp</p>
              <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">& SMS Zilizounganishwa</p>
            </div>
          </div>
        </div>

        {/* Hero Visual Card / Dashboard preview */}
        <div className="lg:col-span-5">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800/80 rounded-2xl p-6 shadow-2xl shadow-black/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#F58220]/10 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-gray-800 mb-6">
              <div>
                <span className="text-xs text-slate-600 dark:text-gray-400">Tukio Linachoendelea</span>
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">Harusi ya John & Mary</h3>
              </div>
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-medium rounded-full border border-emerald-500/20">
                Inaendelea
              </span>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-xl border border-slate-200 dark:border-gray-800/80">
                <div className="flex justify-between items-center text-sm mb-2">
                  <span className="text-slate-600 dark:text-gray-400">Maendeleo ya Mchango</span>
                  <span className="font-bold text-[#D8AA45]">56.3%</span>
                </div>
                <div className="w-full bg-gray-800 h-3 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-[#F58220] to-[#D8AA45] h-full rounded-full" style={{ width: '56.3%' }}></div>
                </div>
                <div className="flex justify-between text-xs text-slate-600 dark:text-gray-400 mt-2">
                  <span>Zilizopokelewa: <strong className="text-slate-900 dark:text-white">TSh 11.25M</strong></span>
                  <span>Lengo: <strong className="text-slate-900 dark:text-white">TSh 20M</strong></span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 dark:bg-[#07111F] p-3 rounded-xl border border-slate-200 dark:border-gray-800">
                  <span className="text-xs text-slate-600 dark:text-gray-400">Ahadi Zote</span>
                  <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">TSh 16.45M</p>
                </div>
                <div className="bg-slate-50 dark:bg-[#07111F] p-3 rounded-xl border border-slate-200 dark:border-gray-800">
                  <span className="text-xs text-slate-600 dark:text-gray-400">Wachangiaji</span>
                  <p className="text-base font-bold text-[#F58220] mt-0.5">327 Waliosajiliwa</p>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs text-slate-600 dark:text-gray-400">
                <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-[#D8AA45]" /> 28 Novemba 2026</span>
                <span className="text-emerald-400 font-medium">Kamati Imara</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Grid */}
      <section className="bg-white dark:bg-[#0B1B2D] border-t border-slate-200 dark:border-gray-800/80 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Kila Kitu Unachohitaji kwa Tukio Lako</h2>
            <p className="text-slate-600 dark:text-gray-400 text-sm mt-3">Imeundwa kwa kuzingatia changamoto za kamati za michango nchini Tanzania.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-50 dark:bg-[#07111F] p-8 rounded-2xl border border-slate-200 dark:border-gray-800 hover:border-[#F58220]/50 transition">
              <div className="w-12 h-12 bg-[#F58220]/10 rounded-xl flex items-center justify-center text-[#F58220] mb-6">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Simamia Ahadi & Malipo</h3>
              <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed">
                Rekodi ahadi, fuatilia malipo kupitia M-Pesa, Airtel Money, Benki na Cash, na ujue salio la kila mchangiaji papo hapo.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-[#07111F] p-8 rounded-2xl border border-slate-200 dark:border-gray-800 hover:border-[#F58220]/50 transition">
              <div className="w-12 h-12 bg-[#D8AA45]/10 rounded-xl flex items-center justify-center text-[#D8AA45] mb-6">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">WhatsApp & SMS Mawasiliano</h3>
              <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed">
                Tuma taarifa za maendeleo kwenye vikundi vya WhatsApp kwa mbofyo mmoja na tuma vikumbusho vya SMS kwa walio na salio.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-[#07111F] p-8 rounded-2xl border border-slate-200 dark:border-gray-800 hover:border-[#F58220]/50 transition">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400 mb-6">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Usimamizi wa Kamati</h3>
              <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed">
                Panga mikutano,andika dakika,gawanya majukumu na fuatilia bajeti ya tukio lako kwa ufanisi wa hali ya juu.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-50 dark:bg-[#07111F] border-t border-slate-200 dark:border-gray-800 py-8 px-6 text-center text-xs text-gray-500">
        <p>© 2026 Kadi Express Mchango. Haki zote zimehifadhiwa. Simamia michango, kamati na maendeleo ya tukio lako.</p>
      </footer>

      {authMode && (
        <AuthModal
          initialMode={authMode}
          onClose={() => setAuthMode(null)}
          onSuccess={() => {
            setAuthMode(null);
            onStart();
          }}
        />
      )}
    </div>
  );
};
