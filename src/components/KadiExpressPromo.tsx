import React from 'react';
import { ExternalLink, Sparkles, QrCode, Users } from 'lucide-react';

export const KadiExpressPromo: React.FC = () => {
  return (
    <div className="space-y-6 pb-12 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Kadi Express (Digital Invitations & Guest Management)</h1>
        <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Huduma kamili ya mialiko ya kidijitali, RSVP na QR Check-in kwa ajili ya tukio lako.</p>
      </div>

      <div className="bg-gradient-to-br from-[#0B1B2D] to-[#132842] border border-[#F58220]/30 p-8 rounded-3xl shadow-2xl relative overflow-hidden space-y-6">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#F58220]/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#F58220] text-white font-extrabold flex items-center justify-center text-xl shadow-lg">
            K
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Kadi Express Ecosystem</h3>
            <p className="text-xs text-[#D8AA45] font-semibold">Simamia wageni na tukio lako kwa urahisi.</p>
          </div>
        </div>

        <p className="text-sm text-slate-700 dark:text-gray-300 leading-relaxed">
          Kadi Express Mchango inajikita kwenye usimamizi wa michango, ahadi, kamati na maendeleo. Kwa upande mwingine, <strong className="text-slate-900 dark:text-white">Kadi Express</strong> inashughulikia kikamilifu mialiko ya dijitali, RSVP za wageni, kuchapisha kadi zenye QR codes, na ufuatiliaji wa kuwasili langoni siku ya tukio (QR Check-in).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 flex items-start gap-3">
            <QrCode className="w-5 h-5 text-[#F58220] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Mialiko na QR Codes</h4>
              <p className="text-[11px] text-slate-600 dark:text-gray-400 mt-0.5">Tuma kadi za kipekee za kidijitali zenye QR code kwa kila mgeni.</p>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 flex items-start gap-3">
            <Users className="w-5 h-5 text-[#D8AA45] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">RSVP & Check-in</h4>
              <p className="text-[11px] text-slate-600 dark:text-gray-400 mt-0.5">Jua ni nani atahudhuria na fanya check-in langoni kwa sekunde.</p>
            </div>
          </div>
        </div>

        <div className="pt-4 flex items-center justify-between border-t border-slate-200 dark:border-gray-800">
          <span className="text-xs text-slate-600 dark:text-gray-400">Tembelea tovuti ya Kadi Express kujifunza zaidi.</span>
          <button
            onClick={() => alert('Kadi Express Web Portal: https://kadiexpress.tz')}
            className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-5 py-3 rounded-xl shadow-lg transition flex items-center gap-2"
          >
            Fahamu Zaidi <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
