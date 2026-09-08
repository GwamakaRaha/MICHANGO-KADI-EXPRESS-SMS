import React, { useState } from 'react';
import { Task, TaskPriority, TaskStatus, EventModel } from '../types';
import { CheckSquare, Plus, Calendar, User, AlertCircle, CheckCircle2 } from 'lucide-react';

interface TasksViewProps {
  tasks: Task[];
  currentEvent?: EventModel;
  event?: EventModel;
  onAddTask: (task: Omit<Task, 'id' | 'eventId'>) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  onDeleteTask?: (id: string) => void;
  isOpenModal?: boolean;
  onCloseModal?: () => void;
}

export const TasksView: React.FC<TasksViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-slate-900 dark:text-white">Hakuna tukio lililochaguliwa.</div>;
  const {
    tasks,
    onAddTask,
    onUpdateTaskStatus,
    onDeleteTask,
    isOpenModal = false,
    onCloseModal,
  } = props;
  const [showModal, setShowModal] = useState(isOpenModal);
  const [title, setTitle] = useState('');
  const [assignedTo, setAssignedTo] = useState('Joseph Maka');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('High');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    onAddTask({
      title,
      assignedTo,
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      priority,
      status: 'To Do',
      description: description || undefined,
    });

    setTitle('');
    setDescription('');
    setShowModal(false);
    if (onCloseModal) onCloseModal();
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Majukumu (Task Management)</h1>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Gawanya na ufuatilie majukumu ya maandalizi ya {currentEvent.name}.</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-5 py-3 rounded-xl shadow-lg shadow-[#F58220]/25 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Ongeza Jukumu Jipya
        </button>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {tasks.length === 0 ? (
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-3xl p-12 text-center text-gray-500">
            Hakuna majukumu yaliyowekwa bado.
          </div>
        ) : (
          (tasks || []).map(task => (
            <div key={task.id} className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
              <div className="flex items-start gap-3.5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                  task.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-purple-500/10 text-purple-400'
                }`}>
                  <CheckSquare className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{task.title}</h3>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      task.priority === 'Urgent' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                      task.priority === 'High' ? 'bg-amber-500/10 text-amber-400' : 'bg-blue-500/10 text-blue-400'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                  {task.description && <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">{task.description}</p>}
                  <p className="text-[11px] text-slate-600 dark:text-gray-400 mt-2 flex items-center gap-3">
                    <span className="flex items-center gap-1"><User className="w-3 h-3 text-[#F58220]" /> {task.assignedTo}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-[#D8AA45]" /> Mwisho: {task.dueDate}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <select
                  value={task.status}
                  onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as TaskStatus)}
                  className="bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed (Imekamilika)</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Task Modal */}
      {(showModal || isOpenModal) && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-700/80 rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1">Ongeza Jukumu Jipya</h3>
            <p className="text-xs text-slate-600 dark:text-gray-400 mb-5 sm:mb-6">Mkabidhi mjumbe wa kamati jukumu la kutekeleza.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Kichwa cha Jukumu *</label>
                <input
                  type="text"
                  required
                  placeholder="Mf. Thibitisha malipo ya ukumbi"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Mkabidhi (Assigned To)</label>
                  <input
                    type="text"
                    placeholder="Sarah Mhagama"
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Kipaumbele (Priority)</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent (Dharura)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Tarehe ya Mwisho (Due Date)</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Maelezo</label>
                <textarea
                  rows={2}
                  placeholder="Maelezo ya ziada..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                ></textarea>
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
                  Hifadhi Jukumu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
