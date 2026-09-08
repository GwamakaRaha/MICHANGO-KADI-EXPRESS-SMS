import React, { useState } from 'react';
import { EventModel, Meeting, Task } from '../types';
import { Calendar as CalendarIcon, Clock, CheckSquare, Users, Flag, AlertCircle, Sparkles } from 'lucide-react';

interface CalendarViewProps {
  currentEvent?: EventModel;
  event?: EventModel;
  meetings: Meeting[];
  tasks: Task[];
}

export const CalendarView: React.FC<CalendarViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-slate-900 dark:text-white">Hakuna tukio lililochaguliwa.</div>;
  const { meetings, tasks } = props;
  const [filterType, setFilterType] = useState<'All' | 'Meetings' | 'Tasks' | 'Milestones'>('All');

  // Combine all calendar events
  const calendarItems: {
    id: string;
    title: string;
    date: string;
    time?: string;
    type: 'Meeting' | 'Task' | 'Deadline' | 'EventDate' | 'Milestone';
    badgeColor: string;
    icon: React.ReactNode;
    details: string;
  }[] = [];

  // 1. Event Date
  if (currentEvent.date) {
    calendarItems.push({
      id: 'event-date',
      title: `Siku Kuu: ${currentEvent.name}`,
      date: currentEvent.date,
      time: '10:00',
      type: 'EventDate',
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      icon: <Sparkles className="w-4 h-4 text-emerald-400" />,
      details: `Mahali: ${currentEvent.location}`
    });
  }

  // 2. Contribution Deadline
  if (currentEvent.deadline) {
    calendarItems.push({
      id: 'event-deadline',
      title: 'Tarehe ya Mwisho ya Michango',
      date: currentEvent.deadline,
      time: '23:59',
      type: 'Deadline',
      badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      icon: <Flag className="w-4 h-4 text-rose-400" />,
      details: 'Kikomo cha ukusanyaji wa ahadi zote za mchango.'
    });
  }

  // 3. Meetings
  meetings.forEach(m => {
    calendarItems.push({
      id: m.id,
      title: `Mkutano: ${m.title}`,
      date: m.date,
      time: m.time,
      type: 'Meeting',
      badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      icon: <Users className="w-4 h-4 text-blue-400" />,
      details: `Mahali: ${m.location}`
    });
  });

  // 4. Tasks (Due dates)
  tasks.forEach(t => {
    calendarItems.push({
      id: t.id,
      title: `Jukumu: ${t.title} (${t.assignedTo})`,
      date: t.dueDate,
      time: '17:00',
      type: 'Task',
      badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      icon: <CheckSquare className="w-4 h-4 text-purple-400" />,
      details: `Kipaumbele: ${t.priority} | Hali: ${t.status}`
    });
  });

  // Sort by date
  calendarItems.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const filteredItems = (calendarItems || []).filter(item => {
    if (filterType === 'Meetings') return item.type === 'Meeting';
    if (filterType === 'Tasks') return item.type === 'Task';
    if (filterType === 'Milestones') return item.type === 'EventDate' || item.type === 'Deadline';
    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Kalenda ya Tukio (Event Calendar)</h1>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Ratiba kamili inayounganisha mikutano, majukumu, tarehe za mwisho na siku kuu ya {currentEvent.name}.</p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'All', label: 'Zote (All)' },
            { key: 'Meetings', label: 'Mikutano' },
            { key: 'Tasks', label: 'Majukumu' },
            { key: 'Milestones', label: 'Tarehe Muhimu' },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilterType(f.key as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition border ${filterType === f.key ? 'bg-[#F58220] border-[#F58220] text-slate-900 dark:text-white shadow-lg shadow-[#F58220]/25' : 'bg-white dark:bg-[#0B1B2D] border-slate-200 dark:border-gray-800 text-slate-700 dark:text-gray-300 hover:border-gray-600'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Timeline / List */}
      <div className="space-y-3">
        {filteredItems.length === 0 ? (
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-3xl p-12 text-center text-gray-500">
            Hakuna matukio yaliyopangwa kwenye kalenda kwa sasa.
          </div>
        ) : (
          (filteredItems || []).map((item, idx) => (
            <div key={item.id} className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg hover:border-slate-300 dark:border-gray-700 transition">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h3>
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${item.badgeColor}`}>
                      {item.type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-gray-400">{item.details}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center bg-slate-50 dark:bg-[#07111F] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-gray-800 text-xs text-slate-700 dark:text-gray-300 font-medium shrink-0">
                <CalendarIcon className="w-4 h-4 text-[#D8AA45]" />
                <span>{item.date}</span>
                {item.time && (
                  <>
                    <span className="text-gray-600">|</span>
                    <Clock className="w-3.5 h-3.5 text-slate-600 dark:text-gray-400" />
                    <span>{item.time}</span>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
