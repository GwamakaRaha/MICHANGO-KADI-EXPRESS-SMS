import React, { useState } from 'react';
import { Meeting, EventModel } from '../types';
import { Calendar, Plus, MapPin, Clock, Users, CheckCircle2, Trash2, ArrowUp, ArrowDown } from 'lucide-react';

interface MeetingsViewProps {
  meetings: Meeting[];
  currentEvent?: EventModel;
  event?: EventModel;
  onScheduleMeeting?: (meeting: Omit<Meeting, 'id' | 'eventId'>) => void;
  onAddMeeting?: (meeting: Omit<Meeting, 'id' | 'eventId'>) => void;
  onDeleteMeeting?: (id: string) => void;
  isOpenModal?: boolean;
  onCloseModal?: () => void;
}

export const MeetingsView: React.FC<MeetingsViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-slate-900 dark:text-white">Hakuna tukio lililochaguliwa.</div>;
  const {
    meetings,
    onScheduleMeeting,
    onAddMeeting,
    onDeleteMeeting,
    isOpenModal = false,
    onCloseModal,
  } = props;
  const [showModal, setShowModal] = useState(isOpenModal);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('16:00');
  const [location, setLocation] = useState('Dar es Salaam');
  const [description, setDescription] = useState('');
  
  // Default mandatory agenda items as requested
  const defaultAgendas = [
    'Contribution progress (Maendeleo ya michango)',
    'Outstanding pledges (Ahadi ambazo bado hazijalipwa)',
    'Venue (Maandalizi ya ukumbi)',
    'Catering (Chakula na vinywaji)',
    'Invitations (Kadi na mialiko)',
    'Budget (Bajeti na matumizi)',
    'Other matters (Mengineyo)'
  ];
  const [agendaList, setAgendaList] = useState<string[]>(defaultAgendas);
  const [newAgendaInput, setNewAgendaInput] = useState('');

  const handleAddAgenda = () => {
    if (!newAgendaInput.trim()) return;
    setAgendaList([...agendaList, newAgendaInput.trim()]);
    setNewAgendaInput('');
  };

  const handleRemoveAgenda = (index: number) => {
    setAgendaList((agendaList || []).filter((_, idx) => idx !== index));
  };

  const handleMoveAgenda = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= agendaList.length) return;
    const updated = [...agendaList];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setAgendaList(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date) return;

    onScheduleMeeting({
      title,
      date,
      time: time || '16:00',
      location: location || 'Dar es Salaam',
      description: description || undefined,
      agenda: agendaList,
      status: 'Upcoming',
    });

    setTitle('');
    setDate('');
    setTime('16:00');
    setLocation('');
    setDescription('');
    setAgendaList(defaultAgendas);
    setShowModal(false);
    if (onCloseModal) onCloseModal();
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Mikutano ya Kamati (Meetings & Agenda)</h1>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Panga mikutano, simamia ajenda na rekodi maamuzi ya kamati ya {currentEvent.name}.</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-5 py-3 rounded-xl shadow-lg shadow-[#F58220]/25 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Panga Mkutano Mpya
        </button>
      </div>

      {/* Meetings List */}
      <div className="space-y-4">
        {meetings.length === 0 ? (
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-3xl p-12 text-center text-gray-500">
            Hakuna mikutano iliyopangwa kwa sasa. Bonyeza "Panga Mkutano Mpya" kuanza.
          </div>
        ) : (
          (meetings || []).map(meet => (
            <div key={meet.id} className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 rounded-3xl shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold rounded-full">
                    {meet.status}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-2">{meet.title}</h3>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-700 dark:text-gray-300">
                  <span className="flex items-center gap-1 bg-slate-50 dark:bg-[#07111F] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-gray-800">
                    <Calendar className="w-3.5 h-3.5 text-[#F58220]" /> {meet.date}
                  </span>
                  <span className="flex items-center gap-1 bg-slate-50 dark:bg-[#07111F] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-gray-800">
                    <Clock className="w-3.5 h-3.5 text-[#D8AA45]" /> {meet.time}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-gray-400 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gray-500" /> {meet.location}
              </p>

              {meet.description && (
                <p className="text-xs text-slate-700 dark:text-gray-300 bg-slate-50 dark:bg-[#07111F] p-3 rounded-xl border border-slate-200 dark:border-gray-800">
                  {meet.description}
                </p>
              )}

              {meet.agenda && meet.agenda.length > 0 && (
                <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-2">
                  <p className="text-xs font-bold text-slate-700 dark:text-gray-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D8AA45]" /> Ajenda za Mkutano:
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-gray-300 pl-6 list-disc">
                    {(meet.agenda || []).map((item, idx) => (
                      <li key={idx} className="leading-relaxed">{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Schedule Meeting Modal */}
      {(showModal || isOpenModal) && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-700/80 rounded-2xl sm:rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1">Panga Mkutano Mpya wa Kamati</h3>
            <p className="text-xs text-slate-600 dark:text-gray-400 mb-5 sm:mb-6">Weka tarehe, wakati na panga ajenda za mkutano kwa urahisi.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Kichwa cha Mkutano *</label>
                <input
                  type="text"
                  required
                  placeholder="Mf. Wedding Committee Meeting #4"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Tarehe *</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Wakati (Time)</label>
                  <input
                    type="text"
                    placeholder="16:00"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Mahali (Location)</label>
                <input
                  type="text"
                  placeholder="Mf. Mbezi / PPF Tower"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Maelezo (Optional)</label>
                <input
                  type="text"
                  placeholder="Mf. Kikao maalum cha kupitia maandalizi ya mwisho"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              {/* Interactive Agenda Manager */}
              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-gray-800">
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-200">Ajenda za Mkutano (Meeting Agendas)</label>
                <p className="text-[11px] text-slate-600 dark:text-gray-400">Ongeza, futa au panga upya (reorder) ajenda za mkutano huu:</p>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ongeza ajenda nyingine..."
                    value={newAgendaInput}
                    onChange={(e) => setNewAgendaInput(e.target.value)}
                    className="flex-1 bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                  <button
                    type="button"
                    onClick={handleAddAgenda}
                    className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-4 py-2 rounded-xl transition"
                  >
                    Weka
                  </button>
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 pt-1">
                  {(agendaList || []).map((item, idx) => (
                    <div key={idx} className="bg-slate-50 dark:bg-[#07111F] p-2.5 rounded-xl border border-slate-200 dark:border-gray-800 flex items-center justify-between text-xs">
                      <span className="text-slate-700 dark:text-gray-200 truncate pr-2"><strong className="text-[#D8AA45] mr-2">{idx + 1}.</strong>{item}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveAgenda(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveAgenda(idx, 'down')}
                          disabled={idx === agendaList.length - 1}
                          className="p-1 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveAgenda(idx)}
                          className="p-1 text-red-400 hover:text-red-300 ml-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 sm:gap-3 pt-4 border-t border-slate-200 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    if (onCloseModal) onCloseModal();
                  }}
                  className="w-full sm:w-auto bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-semibold px-4 py-2.5 rounded-xl transition text-center"
                >
                  Ghairi
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg transition text-center"
                >
                  Hifadhi Mkutano
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

