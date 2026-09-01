import React, { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Mail, Lock, Sparkles, AlertCircle, ArrowRight, UserCheck, ShieldCheck } from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const { login, loginWithEmail, registerWithEmail, loginDemo, loading, error: authError } = useAuth();
  
  const [tab, setTab] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setLocalError(null);
    setIsSubmitting(true);
    try {
      await login();
    } catch (err: any) {
      // error set in context or local catch
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!email || !password) return;
    setIsSubmitting(true);

    try {
      if (tab === 'REGISTER') {
        await registerWithEmail(email, password, name || 'Mtumiaji Mpya');
      } else {
        await loginWithEmail(email, password);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setLocalError(null);
    setIsSubmitting(true);
    try {
      await loginDemo('Mwenyekiti wa Kamati');
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-[#07111F] flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="bg-[#0B1B2D] border border-gray-800 p-6 sm:p-10 rounded-3xl max-w-md w-full shadow-2xl relative">
        <div className="text-center space-y-2 mb-8">
          <div className="w-14 h-14 bg-[#F58220]/10 border border-[#F58220]/30 rounded-2xl flex items-center justify-center mx-auto text-[#F58220]">
            <Sparkles className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Kadi Express Mchango</h1>
          <p className="text-xs text-gray-400">Mfumo wa Kisasa wa Usimamizi wa Harambee & Kamati</p>
        </div>

        {displayError && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 p-3.5 rounded-2xl flex items-start gap-2.5 text-xs text-red-400 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{displayError}</span>
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-[#F58220] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs font-semibold text-gray-400">Inathibitisha akaunti yako...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Auth Mode Tabs */}
            <div className="flex bg-[#07111F] p-1 rounded-2xl border border-gray-800 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTab('LOGIN')}
                className={`flex-1 py-2 rounded-xl transition ${tab === 'LOGIN' ? 'bg-[#F58220] text-white shadow' : 'text-gray-400 hover:text-white'}`}
              >
                Ingia Akaunti
              </button>
              <button
                type="button"
                onClick={() => setTab('REGISTER')}
                className={`flex-1 py-2 rounded-xl transition ${tab === 'REGISTER' ? 'bg-[#F58220] text-white shadow' : 'text-gray-400 hover:text-white'}`}
              >
                Unda Akaunti
              </button>
            </div>

            {/* Google Sign In Button */}
            <button
              onClick={handleGoogleLogin}
              disabled={isSubmitting}
              className="w-full bg-[#07111F] hover:bg-gray-800 border border-gray-700 hover:border-gray-600 text-white font-semibold py-3 px-4 rounded-xl transition text-xs flex items-center justify-center gap-3 shadow-sm disabled:opacity-50"
            >
              <svg className="w-4 h-4 bg-white rounded-full p-0.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              {tab === 'REGISTER' ? 'Jisajili na Google' : 'Ingia na Google'}
            </button>

            <div className="relative flex items-center justify-center">
              <div className="border-t border-gray-800 w-full"></div>
              <span className="bg-[#0B1B2D] px-3 text-[10px] text-gray-500 uppercase font-bold tracking-wider relative">au tumia barua pepe</span>
            </div>

            {/* Email Form */}
            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              {tab === 'REGISTER' && (
                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1">Jina Kamili *</label>
                  <input
                    type="text"
                    required
                    placeholder="Joseph Maka"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-gray-300 mb-1">Barua Pepe (Email) *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-2.5" />
                  <input
                    type="email"
                    required
                    placeholder="joseph@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-300 mb-1">Nenosiri (Password) *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-2.5" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#F58220] hover:bg-[#E07218] text-white font-bold py-3 px-4 rounded-xl transition text-xs shadow-lg shadow-[#F58220]/25 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {tab === 'REGISTER' ? 'Tengeneza Akaunti' : 'Ingia Mfumoni'} <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-2 border-t border-gray-800 text-center">
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={isSubmitting}
                className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-semibold py-2.5 px-4 rounded-xl text-xs transition flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" /> Ingia Mara Moja (Demo Access)
              </button>
              <span className="text-[10px] text-gray-500 mt-1 block">Ruhusa ya haraka ya kujaribu mfumo bila popup.</span>
            </div>
          </div>
        )}

        <div className="mt-8 pt-4 border-t border-gray-800 text-center text-[10px] text-gray-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Multi-Tenant Architecture & Cloud Firestore Sync
        </div>
      </div>
    </div>
  );
};

