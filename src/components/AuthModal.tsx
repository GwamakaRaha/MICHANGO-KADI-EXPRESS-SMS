import React, { useState } from 'react';
import { Sparkles, ArrowRight, X, Phone, Lock, User, Mail, CheckCircle2 } from 'lucide-react';

interface AuthModalProps {
  initialMode?: 'signup' | 'login';
  onClose: () => void;
  onSuccess: (userData: { name: string; phone: string; email?: string }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ initialMode = 'signup', onClose, onSuccess }) => {
  const [mode, setMode] = useState<'signup' | 'login' | 'welcome'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+255 ');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registeredUser, setRegisteredUser] = useState<{ name: string; phone: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'signup') {
      if (!fullName || !phone || !password) return;
      const user = { name: fullName, phone, email: email || undefined };
      setRegisteredUser(user);
      setMode('welcome');
    } else if (mode === 'login') {
      if (!phone || !password) return;
      onSuccess({ name: fullName || 'Joseph Maka', phone, email: email || undefined });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-300 dark:border-gray-700 rounded-3xl max-w-md w-full p-8 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white bg-slate-50 dark:bg-[#07111F] p-2 rounded-full border border-slate-200 dark:border-gray-800 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {mode === 'welcome' ? (
          <div className="text-center py-6 space-y-6">
            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#F58220] uppercase tracking-wider">Welcome</span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Karibu Kadi Express Mchango.</h2>
              <p className="text-xs text-slate-700 dark:text-gray-300">Akaunti yako imetengenezwa kikamilifu, {registeredUser?.name}. Sasa unaweza kuanzisha tukio lako la kwanza.</p>
            </div>

            <button
              onClick={() => {
                if (registeredUser) {
                  onSuccess(registeredUser);
                }
              }}
              className="w-full bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white font-bold py-4 rounded-xl shadow-lg shadow-[#F58220]/30 transition flex items-center justify-center gap-2 text-sm"
            >
              + Tengeneza Tukio <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 px-3 py-1 rounded-full text-[11px] font-semibold text-[#D8AA45] mb-3">
                <Sparkles className="w-3 h-3 text-[#F58220]" /> {mode === 'signup' ? 'Jisajili Bure' : 'Ingia Kwenye Akaunti'}
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {mode === 'signup' ? 'Unda Akaunti Yako' : 'Karibu Tena'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">
                {mode === 'signup' ? 'Simamia michango, kamati na maendeleo kwa urahisi.' : 'Ingiza namba yako na nenosiri ili kuendelea.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Jina Kamili (Full Name) *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="Joseph Maka"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Namba ya Simu (Phone Number) *</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="+255 712 345 678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
                <span className="text-[10px] text-gray-500 mt-1 block">Mfano: +255 712 345 678</span>
              </div>

              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Barua Pepe (Email) - Hiari</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      placeholder="joseph@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Nenosiri (Password) *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white font-bold py-3.5 rounded-xl shadow-lg shadow-[#F58220]/30 transition text-xs"
              >
                {mode === 'signup' ? 'Jisajili Sasa' : 'Ingia Kwenye Mfumo'}
              </button>
            </form>

            <div className="text-center pt-2 border-t border-slate-200 dark:border-gray-800">
              {mode === 'signup' ? (
                <p className="text-xs text-slate-600 dark:text-gray-400">
                  Una akaunti tayari?{' '}
                  <button onClick={() => setMode('login')} className="text-[#D8AA45] font-bold hover:underline">
                    Ingia hapa
                  </button>
                </p>
              ) : (
                <p className="text-xs text-slate-600 dark:text-gray-400">
                  Huna akaunti bado?{' '}
                  <button onClick={() => setMode('signup')} className="text-[#F58220] font-bold hover:underline">
                    Jisajili bure
                  </button>
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
