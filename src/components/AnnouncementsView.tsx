import React, { useState } from 'react';
import { Announcement, EventModel } from '../types';
import { Megaphone, Plus, Share2, MessageSquare, Calendar } from 'lucide-react';

interface AnnouncementsViewProps {
  announcements: Announcement[];
  currentEvent?: EventModel;
  event?: EventModel;
  onAddAnnouncement: (announcement: Omit<Announcement, 'id' | 'eventId' | 'date'>) => void;
}

export const AnnouncementsView: React.FC<AnnouncementsViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-slate-900 dark:text-white">Hakuna tukio lililochaguliwa.</div>;
  const { announcements, onAddAnnouncement } = props;
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetAudience, setTargetAudience] = useState<'Committee' | 'Contributors' | 'Everyone'>('Everyone');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    onAddAnnouncement({
      title,
      content,
      targetAudience,
      author: 'Joseph Maka',
    });

    setTitle('');
    setContent('');
    setShowModal(false);
  };

  const handleWhatsAppShare = (ann: Announcement) => {
    const text = `📢 *TAARIFA MUHIMU - ${currentEvent.name}*\n\n*${ann.title}*\n\n${ann.content}\n\n- ${ann.author}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Matangazo (Announcements)</h1>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Chapisha matangazo kwa ajili ya kamati au wachangiaji wa {currentEvent.name}.</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-5 py-3 rounded-xl shadow-lg shadow-[#F58220]/25 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Andika Tangazo Jipya
        </button>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {announcements.length === 0 ? (
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-3xl p-12 text-center text-gray-500">
            Hakuna matangazo yaliyochapishwa bado.
          </div>
        ) : (
          (announcements || []).map(ann => (
            <div key={ann.id} className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 rounded-3xl shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="px-3 py-1 bg-[#F58220]/10 text-[#F58220] border border-[#F58220]/20 text-[10px] font-bold rounded-full">
                    Walengwa: {ann.targetAudience}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-2">{ann.title}</h3>
                </div>
                <span className="text-xs text-slate-600 dark:text-gray-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#D8AA45]" /> {ann.date} • {ann.author}
                </span>
              </div>

              <p className="text-xs text-slate-700 dark:text-gray-200 bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 leading-relaxed whitespace-pre-wrap">
                {ann.content}
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => handleWhatsAppShare(ann)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-slate-900 dark:text-white text-xs font-bold px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-md"
                >
                  <Share2 className="w-3.5 h-3.5" /> Shiriki WhatsApp
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-700/80 rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1">Andika Tangazo Jipya</h3>
            <p className="text-xs text-slate-600 dark:text-gray-400 mb-5 sm:mb-6">Tangazo litasomwa na wanakamati au wachangiaji.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Kichwa cha Tangazo *</label>
                <input
                  type="text"
                  required
                  placeholder="Mf. Mabadiliko ya Ukumbi wa Sherehe"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Walengwa (Target Audience)</label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                >
                  <option value="Everyone">Kila Mtu (Everyone)</option>
                  <option value="Committee">Wanakamati Pekee (Committee)</option>
                  <option value="Contributors">Wachangiaji Pekee (Contributors)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Ujumbe wa Tangazo *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Andika ujumbe wako hapa..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl p-3.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                ></textarea>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 sm:gap-3 pt-4 border-t border-slate-200 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="w-full sm:w-auto bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-semibold px-4 py-2.5 rounded-xl transition text-center"
                >
                  Ghairi
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg transition text-center"
                >
                  Chapisha Tangazo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
