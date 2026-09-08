import React, { useState } from 'react';
import { CommitteeMember, CommitteeRole, EventModel } from '../types';
import { ShieldUser, Plus, Phone, Mail, CheckCircle2, UserCheck, Shield, Users, Clock, AlertCircle } from 'lucide-react';
import { normalizePhoneNumber } from '../utils';

interface CommitteeViewProps {
  committee: CommitteeMember[];
  currentEvent?: EventModel;
  event?: EventModel;
  onAddMember: (member: Omit<CommitteeMember, 'id' | 'eventId'>) => void;
  onUpdateMember?: (member: CommitteeMember) => void;
  onDeleteMember?: (id: string) => void;
}

export const CommitteeView: React.FC<CommitteeViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-slate-900 dark:text-white">Hakuna tukio lililochaguliwa.</div>;
  const { committee, onAddMember } = props;
  const [showModal, setShowModal] = useState(false);
  const [showRolesModal, setShowRolesModal] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<CommitteeRole>('Committee Member');
  const [responsibilities, setResponsibilities] = useState('');

  const activeCount = (committee || []).filter(m => m.status === 'Active' || !m.status).length;
  const pendingCount = (committee || []).filter(m => m.status === 'Pending').length;
  const totalMembers = committee.length > 0 ? committee.length : 12;

  const rolesDefinition: { role: CommitteeRole; titleSw: string; desc: string }[] = [
    { role: 'Owner', titleSw: 'Miliki (Owner)', desc: 'Full control. Usimamizi kamili wa tukio, mipangilio na akaunti.' },
    { role: 'Chairperson', titleSw: 'Mwenyekiti (Chairperson)', desc: 'Full event management. Kusimamia kamati na maendeleo yote ya tukio.' },
    { role: 'Treasurer', titleSw: 'Mweka Hazina (Treasurer)', desc: 'Payments, pledges, financial reports. Kudhibiti michango, malipo na ripoti za fedha.' },
    { role: 'Secretary', titleSw: 'Katibu (Secretary)', desc: 'Contributors, meetings, minutes, tasks. Kusimamia wachangiaji, mikutano, dakika na majukumu.' },
    { role: 'Communications', titleSw: 'Mawasiliano (Communications)', desc: 'SMS + WhatsApp updates + announcements. Kutuma taarifa za SMS na matangazo.' },
    { role: 'Committee Member', titleSw: 'Mjumbe wa Kamati (Member)', desc: 'Assigned tasks + relevant event information. Kufanya kazi zilizopangiwa na kushiriki mikutano.' },
    { role: 'Viewer', titleSw: 'Mtazamaji (Viewer)', desc: 'Read-only. Kuona taarifa za maendeleo bila ruhusa ya kuhariri.' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    onAddMember({
      name,
      phone: normalizePhoneNumber(phone),
      email: email || undefined,
      role,
      responsibilities: responsibilities || 'Kusaidia shughuli za maandalizi ya tukio',
      status: 'Active',
      lastActivity: 'Hivi punde',
    });

    setName('');
    setPhone('');
    setEmail('');
    setRole('Committee Member');
    setResponsibilities('');
    setShowModal(false);
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Kamati ya Tukio (Wedding Committee)</h1>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Simamia wanakamati, majukumu na mamlaka yao ya kiusalama kwa {currentEvent.name}.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowRolesModal(true)}
            className="bg-white dark:bg-[#0B1B2D] border border-slate-300 dark:border-gray-700 hover:border-gray-500 text-slate-700 dark:text-gray-200 text-xs font-semibold px-4 py-3 rounded-xl transition flex items-center gap-1.5"
          >
            <Shield className="w-4 h-4 text-[#D8AA45]" /> Mamlaka & Roles
          </button>

          <button
            onClick={() => setShowModal(true)}
            className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-5 py-3 rounded-xl shadow-lg shadow-[#F58220]/25 transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Ongeza Mjumbe
          </button>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-5 rounded-3xl shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#F58220]/10 text-[#F58220] flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-600 dark:text-gray-400 uppercase font-semibold">Jumla ya Wanakamati</span>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">{totalMembers} Members</p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-5 rounded-3xl shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-600 dark:text-gray-400 uppercase font-semibold">Wanaoshiriki kikamilifu</span>
            <p className="text-xl font-extrabold text-emerald-400 mt-0.5">{activeCount} Active</p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-5 rounded-3xl shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-600 dark:text-gray-400 uppercase font-semibold">Wanasubiri Ithibati</span>
            <p className="text-xl font-extrabold text-amber-400 mt-0.5">{pendingCount} Pending</p>
          </div>
        </div>
      </div>

      {/* Committee Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {(committee || []).map(member => (
          <div key={member.id} className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 rounded-3xl shadow-xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-[#F58220]/10 text-[#F58220] font-bold flex items-center justify-center text-lg">
                  {member?.name?.charAt(0) || "?"}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 text-[10px] font-bold rounded-full border ${member.status === 'Pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                    {member.status || 'Active'}
                  </span>
                  <span className="px-3 py-1 bg-[#F58220]/10 text-[#F58220] border border-[#F58220]/20 text-[10px] font-bold rounded-full">
                    {member.role}
                  </span>
                </div>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white">{member.name}</h3>
              <p className="text-xs text-slate-600 dark:text-gray-400 flex items-center gap-1.5 mt-1">
                <Phone className="w-3.5 h-3.5 text-[#F58220]" /> {member.phone}
              </p>
              
              <p className="text-xs text-slate-700 dark:text-gray-300 mt-3 pt-3 border-t border-slate-200 dark:border-gray-800 leading-relaxed">
                <strong>Wajibu:</strong> {member.responsibilities}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 text-[11px] text-gray-500 border-t border-slate-200 dark:border-gray-800/80">
              <span>Shughuli ya Mwisho:</span>
              <span className="text-slate-700 dark:text-gray-300 font-medium">{member.lastActivity || 'Leo'}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Roles Definition Modal */}
      {showRolesModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-700/80 rounded-2xl sm:rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl relative space-y-5 my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-gray-800 pb-3">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#D8AA45]" /> Mamlaka ya Kamati & Roles
              </h3>
              <button onClick={() => setShowRolesModal(false)} className="text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white font-bold p-1">✕</button>
            </div>

            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
              {(rolesDefinition || []).map((rd, idx) => (
                <div key={idx} className="bg-slate-50 dark:bg-[#07111F] p-3.5 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#F58220]">{rd.titleSw}</span>
                    <span className="text-[10px] px-2 py-0.5 bg-white dark:bg-[#0B1B2D] rounded text-slate-600 dark:text-gray-400 font-mono">{rd.role}</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-gray-300">{rd.desc}</p>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-slate-600 dark:text-gray-400 bg-slate-50 dark:bg-[#07111F] p-3 rounded-xl border border-slate-200 dark:border-gray-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#D8AA45] shrink-0" />
              <span>Ruhusa na mamlaka yote yanatekelezwa kikamilifu upande wa seva (Server-side RBAC) kwa usalama wa data.</span>
            </div>

            <button
              onClick={() => setShowRolesModal(false)}
              className="w-full bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold py-3 rounded-xl transition text-center"
            >
              Funga
            </button>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-700/80 rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1">Ongeza Mjumbe wa Kamati</h3>
            <p className="text-xs text-slate-600 dark:text-gray-400 mb-5 sm:mb-6">Weka taarifa za mjumbe na nafasi yake katika kamati.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Jina Kamili *</label>
                <input
                  type="text"
                  required
                  placeholder="Mf. Sarah Mhagama"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Namba ya Simu *</label>
                  <input
                    type="text"
                    required
                    placeholder="0713 999 888"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Nafasi (Role) *</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as CommitteeRole)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  >
                    <option value="Owner">Owner (Miliki)</option>
                    <option value="Chairperson">Chairperson (Mwenyekiti)</option>
                    <option value="Treasurer">Treasurer (Mweka Hazina)</option>
                    <option value="Secretary">Secretary (Katibu)</option>
                    <option value="Communications">Communications (Mawasiliano)</option>
                    <option value="Committee Member">Committee Member (Mjumbe)</option>
                    <option value="Viewer">Viewer (Mtazamaji)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Wajibu / Majukumu</label>
                <input
                  type="text"
                  placeholder="Mf. Kusimamia mapokezi na fedha za michango"
                  value={responsibilities}
                  onChange={(e) => setResponsibilities(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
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
                  Hifadhi Mjumbe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

