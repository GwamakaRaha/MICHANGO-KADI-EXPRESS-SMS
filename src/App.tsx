import React, { useState, useEffect } from 'react';
import { 
  EventModel, 
  Contributor, 
  Payment, 
  CommitteeMember, 
  Meeting, 
  Task, 
  BudgetItem, 
  Announcement, 
  AuditLog, 
  AppNotification, 
  SmsCampaign, 
  Tenant, 
  PaymentMethod 
} from './types';
import { 
  INITIAL_TENANTS, 
  INITIAL_USER, 
  INITIAL_EVENTS, 
  INITIAL_CONTRIBUTORS, 
  INITIAL_PAYMENTS, 
  INITIAL_COMMITTEE, 
  INITIAL_MEETINGS, 
  INITIAL_TASKS, 
  INITIAL_BUDGET, 
  INITIAL_ANNOUNCEMENTS, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_NOTIFICATIONS, 
  INITIAL_SMS_CAMPAIGNS 
} from './mockData';
import { Sidebar, ActiveTab, SuperAdminTab } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { ContributorsView } from './components/ContributorsView';
import { PledgesView } from './components/PledgesView';
import { PaymentsView } from './components/PaymentsView';
import { ProgressView } from './components/ProgressView';
import { SmsCenterView } from './components/SmsCenterView';
import { CommitteeView } from './components/CommitteeView';
import { MeetingsView } from './components/MeetingsView';
import { TasksView } from './components/TasksView';
import { BudgetView } from './components/BudgetView';
import { CalendarView } from './components/CalendarView';
import { AnnouncementsView } from './components/AnnouncementsView';
import { ReportsView } from './components/ReportsView';
import { AuditLogView } from './components/AuditLogView';
import { SettingsView } from './components/SettingsView';
import { KadiExpressPromo } from './components/KadiExpressPromo';
import { SuperAdminDashboardView } from './components/SuperAdminDashboardView';
import { SuperAdminTenantsView } from './components/SuperAdminTenantsView';
import { Plus, X, Calendar, Receipt, CheckSquare, ShieldCheck, Briefcase } from 'lucide-react';

export default function App() {
  // Auth & Multi-tenant State
  const [user, setUser] = useState(INITIAL_USER);
  const [userMode, setUserMode] = useState<'TENANT' | 'SUPER_ADMIN'>('TENANT');
  const [superAdminTab, setSuperAdminTab] = useState<SuperAdminTab>('dashboard');
  
  const [tenants, setTenants] = useState<Tenant[]>(() => {
    const saved = localStorage.getItem('kadi_tenants');
    return saved ? JSON.parse(saved) : INITIAL_TENANTS;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Core Data state with localStorage persistence
  const [events, setEvents] = useState<EventModel[]>(() => {
    const saved = localStorage.getItem('kadi_events');
    return saved ? JSON.parse(saved) : INITIAL_EVENTS;
  });

  const [currentEventId, setCurrentEventId] = useState<string>(() => {
    const saved = localStorage.getItem('kadi_current_event_id');
    return saved || INITIAL_EVENTS[0].id;
  });

  const [contributors, setContributors] = useState<Contributor[]>(() => {
    const saved = localStorage.getItem('kadi_contributors');
    return saved ? JSON.parse(saved) : INITIAL_CONTRIBUTORS;
  });

  const [payments, setPayments] = useState<Payment[]>(() => {
    const saved = localStorage.getItem('kadi_payments');
    return saved ? JSON.parse(saved) : INITIAL_PAYMENTS;
  });

  const [committee, setCommittee] = useState<CommitteeMember[]>(() => {
    const saved = localStorage.getItem('kadi_committee');
    return saved ? JSON.parse(saved) : INITIAL_COMMITTEE;
  });

  const [meetings, setMeetings] = useState<Meeting[]>(() => {
    const saved = localStorage.getItem('kadi_meetings');
    return saved ? JSON.parse(saved) : INITIAL_MEETINGS;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('kadi_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [budget, setBudget] = useState<BudgetItem[]>(() => {
    const saved = localStorage.getItem('kadi_budget');
    return saved ? JSON.parse(saved) : INITIAL_BUDGET;
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const saved = localStorage.getItem('kadi_announcements');
    return saved ? JSON.parse(saved) : INITIAL_ANNOUNCEMENTS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('kadi_audit_logs');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('kadi_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [smsCampaigns, setSmsCampaigns] = useState<SmsCampaign[]>(() => {
    const saved = localStorage.getItem('kadi_sms_campaigns');
    return saved ? JSON.parse(saved) : INITIAL_SMS_CAMPAIGNS;
  });

  // Selected contributor profile modal
  const [selectedContributor, setSelectedContributor] = useState<Contributor | null>(null);

  // Global modals triggered from quick actions
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);
  const [showRecordPaymentModal, setShowRecordPaymentModal] = useState(false);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showScheduleMeetingModal, setShowScheduleMeetingModal] = useState(false);

  // New Event Form State
  const [newEventName, setNewEventName] = useState('');
  const [newEventType, setNewEventType] = useState('Harusi');
  const [newEventDate, setNewEventDate] = useState('2026-12-31');
  const [newEventTarget, setNewEventTarget] = useState('15000000');
  const [newEventCurrency, setNewEventCurrency] = useState('TZS');
  const [newEventDeadline, setNewEventDeadline] = useState('2026-12-20');
  const [newEventPaymentMethods, setNewEventPaymentMethods] = useState<PaymentMethod[]>(['Cash', 'M-Pesa', 'Airtel Money', 'Bank']);
  
  // Committee initial inputs during event creation
  const [initChairpersonName, setInitChairpersonName] = useState('');
  const [initChairpersonPhone, setInitChairpersonPhone] = useState('');
  const [initTreasurerName, setInitTreasurerName] = useState('');
  const [initTreasurerPhone, setInitTreasurerPhone] = useState('');
  const [initSecretaryName, setInitSecretaryName] = useState('');
  const [initSecretaryPhone, setInitSecretaryPhone] = useState('');

  // Persist state to localStorage
  useEffect(() => {
    localStorage.setItem('kadi_tenants', JSON.stringify(tenants));
    localStorage.setItem('kadi_events', JSON.stringify(events));
    localStorage.setItem('kadi_current_event_id', currentEventId);
    localStorage.setItem('kadi_contributors', JSON.stringify(contributors));
    localStorage.setItem('kadi_payments', JSON.stringify(payments));
    localStorage.setItem('kadi_committee', JSON.stringify(committee));
    localStorage.setItem('kadi_meetings', JSON.stringify(meetings));
    localStorage.setItem('kadi_tasks', JSON.stringify(tasks));
    localStorage.setItem('kadi_budget', JSON.stringify(budget));
    localStorage.setItem('kadi_announcements', JSON.stringify(announcements));
    localStorage.setItem('kadi_audit_logs', JSON.stringify(auditLogs));
    localStorage.setItem('kadi_notifications', JSON.stringify(notifications));
    localStorage.setItem('kadi_sms_campaigns', JSON.stringify(smsCampaigns));
  }, [tenants, events, currentEventId, contributors, payments, committee, meetings, tasks, budget, announcements, auditLogs, notifications, smsCampaigns]);

  // Tenant-scoped data
  const currentTenantId = user.tenantId;
  const tenantEvents = events.filter(e => e.tenantId === currentTenantId);

  const defaultEvent: EventModel = {
    id: `evt-default-${currentTenantId}`,
    tenantId: currentTenantId,
    userId: user.id,
    name: 'Tukio Langu',
    eventType: 'Harusi',
    date: '2026-12-31',
    location: 'Dar es Salaam',
    description: 'Tukio la msingi',
    targetAmount: 10000000,
    currency: 'TZS',
    deadline: '',
    paymentMethods: ['Cash', 'M-Pesa', 'Airtel Money', 'Bank'],
    status: 'ACTIVE',
    createdAt: new Date().toISOString().split('T')[0],
  };

  const currentEvent = tenantEvents.find(e => e.id === currentEventId) || tenantEvents[0] || events.find(e => e.tenantId === currentTenantId) || events[0] || defaultEvent;

  const tenantContributors = contributors.filter(c => c.eventId === currentEvent.id);
  const tenantPayments = payments.filter(p => p.eventId === currentEvent.id);
  const tenantCommittee = committee.filter(m => m.eventId === currentEvent.id);
  const tenantMeetings = meetings.filter(m => m.eventId === currentEvent.id);
  const tenantTasks = tasks.filter(t => t.eventId === currentEvent.id);
  const tenantBudget = budget.filter(b => b.eventId === currentEvent.id);
  const tenantAnnouncements = announcements.filter(a => a.eventId === currentEvent.id);
  const tenantAuditLogs = auditLogs.filter(a => a.tenantId === currentTenantId);
  const tenantNotifications = notifications.filter(n => n.tenantId === currentTenantId);
  const tenantSmsCampaigns = smsCampaigns.filter(s => s.eventId === currentEvent.id);

  // Handlers
  const handleSelectEvent = (eventId: string) => {
    setCurrentEventId(eventId);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventName.trim()) return;

    const newId = `evt-${Date.now()}`;
    const newEvent: EventModel = {
      id: newId,
      tenantId: currentTenantId,
      userId: user.id,
      name: newEventName.trim(),
      eventType: newEventType,
      date: newEventDate,
      location: 'Dar es Salaam',
      description: `Tukio jipya la ${newEventType}`,
      targetAmount: Number(newEventTarget) || 10000000,
      currency: newEventCurrency,
      deadline: newEventDeadline,
      paymentMethods: newEventPaymentMethods,
      status: 'ACTIVE',
      createdAt: new Date().toISOString().split('T')[0],
    };

    setEvents([newEvent, ...events]);
    setCurrentEventId(newId);

    // Add initial committee if specified
    const newComms: CommitteeMember[] = [];
    if (initChairpersonName.trim()) {
      newComms.push({
        id: `com-${Date.now()}-1`,
        tenantId: currentTenantId,
        eventId: newId,
        name: initChairpersonName.trim(),
        phone: initChairpersonPhone.trim(),
        role: 'Chairperson',
        responsibilities: 'Mwenyekiti wa Kamati',
        status: 'Active',
      });
    }
    if (initTreasurerName.trim()) {
      newComms.push({
        id: `com-${Date.now()}-2`,
        tenantId: currentTenantId,
        eventId: newId,
        name: initTreasurerName.trim(),
        phone: initTreasurerPhone.trim(),
        role: 'Treasurer',
        responsibilities: 'Mweka Hazina',
        status: 'Active',
      });
    }
    if (initSecretaryName.trim()) {
      newComms.push({
        id: `com-${Date.now()}-3`,
        tenantId: currentTenantId,
        eventId: newId,
        name: initSecretaryName.trim(),
        phone: initSecretaryPhone.trim(),
        role: 'Secretary',
        responsibilities: 'Katibu',
        status: 'Active',
      });
    }

    if (newComms.length > 0) {
      setCommittee([...newComms, ...committee]);
    }

    // Audit log
    const newLog: AuditLog = {
      id: `aud-${Date.now()}`,
      tenantId: currentTenantId,
      eventId: newId,
      action: 'CREATE_EVENT',
      details: `Ametengeneza tukio jipya: ${newEventName}`,
      userName: user.name,
      timestamp: new Date().toLocaleString(),
    };
    setAuditLogs([newLog, ...auditLogs]);

    setShowCreateEventModal(false);
    setNewEventName('');
    setInitChairpersonName('');
    setInitChairpersonPhone('');
    setInitTreasurerName('');
    setInitTreasurerPhone('');
    setInitSecretaryName('');
    setInitSecretaryPhone('');
  };

  const handleToggleTenantStatus = (tenantId: string) => {
    setTenants(tenants.map(t => {
      if (t.id === tenantId) {
        const nextStatus = t.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  const handleSelectTenantFromAdmin = (tenantId: string) => {
    setUser({ ...user, tenantId });
    setUserMode('TENANT');
    const tEvents = events.filter(e => e.tenantId === tenantId);
    if (tEvents.length > 0) {
      setCurrentEventId(tEvents[0].id);
    }
  };

  return (
    <div className="min-h-screen bg-[#07111F] text-gray-100 flex flex-col font-sans selection:bg-[#F58220] selection:text-white">
      
      {/* Super Admin Support Banner if Super Admin in tenant view or global mode */}
      {userMode === 'SUPER_ADMIN' && (
        <div className="bg-amber-600 text-black px-4 py-2 text-xs font-bold flex items-center justify-between z-50">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            <span>SUPER ADMIN MODE — Platform Administration Active</span>
          </div>
          <button
            onClick={() => setUserMode('TENANT')}
            className="bg-black text-amber-400 px-3 py-1 rounded-md text-[11px] font-bold hover:bg-gray-900 transition"
          >
            Switch to Tenant Workspace View
          </button>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        events={tenantEvents}
        currentEvent={currentEvent}
        onSelectEvent={handleSelectEvent}
        onCreateEventClick={() => setShowCreateEventModal(true)}
        notifications={tenantNotifications}
        onMarkNotificationRead={(id) => {
          setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
        }}
        smsBalance={user.smsBalance}
        userName={user.name}
        onLogout={() => {
          localStorage.clear();
          window.location.reload();
        }}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          systemRole={user.systemRole}
          superAdminTab={superAdminTab}
          onSuperAdminTabChange={setSuperAdminTab}
          userMode={userMode}
          onToggleUserMode={setUserMode}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#040B14]">
          <div className="max-w-7xl mx-auto">

            {userMode === 'SUPER_ADMIN' ? (
              <>
                {superAdminTab === 'dashboard' && (
                  <SuperAdminDashboardView
                    tenants={tenants}
                    events={events}
                    contributors={contributors}
                    payments={payments}
                    smsCampaigns={smsCampaigns}
                    auditLogs={auditLogs}
                    onSelectTenant={handleSelectTenantFromAdmin}
                  />
                )}
                {superAdminTab === 'tenants' && (
                  <SuperAdminTenantsView
                    tenants={tenants}
                    events={events}
                    onToggleTenantStatus={handleToggleTenantStatus}
                    onSelectTenant={handleSelectTenantFromAdmin}
                  />
                )}
                {superAdminTab === 'events' && (
                  <div className="space-y-6 pb-12">
                    <h1 className="text-2xl font-extrabold text-white">All Platform Events ({events.length})</h1>
                    <div className="bg-[#0B1B2D] border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-gray-800 text-gray-400 uppercase text-[10px] bg-[#07111F]/50">
                            <th className="py-3 px-4">Event Name</th>
                            <th className="py-3 px-4">Tenant ID</th>
                            <th className="py-3 px-4">Type</th>
                            <th className="py-3 px-4">Date</th>
                            <th className="py-3 px-4">Target (TZS)</th>
                            <th className="py-3 px-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                          {events.map(ev => (
                            <tr key={ev.id} className="hover:bg-gray-800/30">
                              <td className="py-3 px-4 font-bold text-white">{ev.name}</td>
                              <td className="py-3 px-4 font-mono text-gray-400">{ev.tenantId}</td>
                              <td className="py-3 px-4 text-gray-300">{ev.eventType}</td>
                              <td className="py-3 px-4 text-gray-300">{ev.date}</td>
                              <td className="py-3 px-4 text-gray-300 font-bold">{ev.targetAmount.toLocaleString()}</td>
                              <td className="py-3 px-4">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                                  {ev.status || 'ACTIVE'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {superAdminTab === 'audit' && (
                  <AuditLogView auditLogs={auditLogs} />
                )}
              </>
            ) : (
              <>
                {activeTab === 'dashboard' && (
                  <DashboardView
                    event={currentEvent}
                    contributors={tenantContributors}
                    payments={tenantPayments}
                    tasks={tenantTasks}
                    meetings={tenantMeetings}
                    onNavigate={setActiveTab}
                    onOpenCreateEvent={() => setShowCreateEventModal(true)}
                  />
                )}

                {activeTab === 'contributors' && (
                  <ContributorsView
                    contributors={tenantContributors}
                    payments={tenantPayments}
                    event={currentEvent}
                    onAddContributor={(newCon) => {
                      setContributors([...contributors, { ...newCon, tenantId: currentTenantId, eventId: currentEvent.id }]);
                      const log: AuditLog = {
                        id: `aud-${Date.now()}`,
                        tenantId: currentTenantId,
                        eventId: currentEvent.id,
                        action: 'ADD_CONTRIBUTOR',
                        details: `Ameongeza mchangiaji mpya: ${newCon.name}`,
                        userName: user.name,
                        timestamp: new Date().toLocaleString(),
                      };
                      setAuditLogs([log, ...auditLogs]);
                    }}
                    onUpdateContributor={(updated) => {
                      setContributors(contributors.map(c => c.id === updated.id ? updated : c));
                    }}
                    onDeleteContributor={(id) => {
                      setContributors(contributors.filter(c => c.id !== id));
                    }}
                    onRecordPaymentClick={(con) => {
                      setSelectedContributor(con);
                      setShowRecordPaymentModal(true);
                    }}
                  />
                )}

                {activeTab === 'pledges' && (
                  <PledgesView
                    contributors={tenantContributors}
                    payments={tenantPayments}
                    event={currentEvent}
                    onUpdatePledge={(conId, pledgedAmount, notes) => {
                      setContributors(contributors.map(c => c.id === conId ? { ...c, pledgedAmount, notes: notes !== undefined ? notes : c.notes } : c));
                    }}
                  />
                )}

                {activeTab === 'payments' && (
                  <PaymentsView
                    payments={tenantPayments}
                    contributors={tenantContributors}
                    event={currentEvent}
                    onRecordPayment={(pay) => {
                      const newPayment: Payment = {
                        ...pay,
                        tenantId: currentTenantId,
                        eventId: currentEvent.id,
                        id: `pay-${Date.now()}`,
                        recordedBy: user.name,
                      };
                      setPayments([newPayment, ...payments]);
                      const con = tenantContributors.find(c => c.id === pay.contributorId);
                      const log: AuditLog = {
                        id: `aud-${Date.now()}`,
                        tenantId: currentTenantId,
                        eventId: currentEvent.id,
                        action: 'RECORD_PAYMENT',
                        details: `Amerekodi malipo ya TSh ${pay.amount.toLocaleString()} kutoka kwa ${con?.name || 'Mchangiaji'}`,
                        userName: user.name,
                        timestamp: new Date().toLocaleString(),
                      };
                      setAuditLogs([log, ...auditLogs]);
                    }}
                    onDeletePayment={(id) => {
                      setPayments(payments.filter(p => p.id !== id));
                    }}
                  />
                )}

                {activeTab === 'progress' && (
                  <ProgressView
                    event={currentEvent}
                    contributors={tenantContributors}
                    payments={tenantPayments}
                  />
                )}

                {activeTab === 'sms' && (
                  <SmsCenterView
                    event={currentEvent}
                    contributors={tenantContributors}
                    payments={tenantPayments}
                    smsBalance={user.smsBalance}
                    smsCampaigns={tenantSmsCampaigns}
                    onSendCampaign={(camp) => {
                      const newCamp: SmsCampaign = {
                        ...camp,
                        tenantId: currentTenantId,
                        eventId: currentEvent.id,
                        id: `sms-${Date.now()}`,
                        date: new Date().toLocaleString(),
                        status: 'Sent',
                      };
                      setSmsCampaigns([newCamp, ...smsCampaigns]);
                      setUser({ ...user, smsBalance: Math.max(0, user.smsBalance - camp.sentCount) });
                    }}
                  />
                )}

                {activeTab === 'committee' && (
                  <CommitteeView
                    committee={tenantCommittee}
                    event={currentEvent}
                    onAddMember={(mem) => {
                      setCommittee([...committee, { ...mem, tenantId: currentTenantId, eventId: currentEvent.id, id: `com-${Date.now()}` }]);
                    }}
                    onUpdateMember={(mem) => {
                      setCommittee(committee.map(m => m.id === mem.id ? mem : m));
                    }}
                    onDeleteMember={(id) => {
                      setCommittee(committee.filter(m => m.id !== id));
                    }}
                  />
                )}

                {activeTab === 'meetings' && (
                  <MeetingsView
                    meetings={tenantMeetings}
                    event={currentEvent}
                    onAddMeeting={(m) => {
                      setMeetings([...meetings, { ...m, tenantId: currentTenantId, eventId: currentEvent.id, id: `met-${Date.now()}` }]);
                    }}
                    onDeleteMeeting={(id) => {
                      setMeetings(meetings.filter(m => m.id !== id));
                    }}
                  />
                )}

                {activeTab === 'tasks' && (
                  <TasksView
                    tasks={tenantTasks}
                    event={currentEvent}
                    onAddTask={(t) => {
                      setTasks([...tasks, { ...t, tenantId: currentTenantId, eventId: currentEvent.id, id: `tsk-${Date.now()}` }]);
                    }}
                    onUpdateTaskStatus={(id, status) => {
                      setTasks(tasks.map(t => t.id === id ? { ...t, status } : t));
                    }}
                    onDeleteTask={(id) => {
                      setTasks(tasks.filter(t => t.id !== id));
                    }}
                  />
                )}

                {activeTab === 'budget' && (
                  <BudgetView
                    budget={tenantBudget}
                    event={currentEvent}
                    onAddBudgetItem={(item) => {
                      setBudget([...budget, { ...item, tenantId: currentTenantId, eventId: currentEvent.id, id: `bud-${Date.now()}` }]);
                    }}
                    onDeleteBudgetItem={(id) => {
                      setBudget(budget.filter(b => b.id !== id));
                    }}
                  />
                )}

                {activeTab === 'calendar' && (
                  <CalendarView
                    meetings={tenantMeetings}
                    tasks={tenantTasks}
                    event={currentEvent}
                  />
                )}

                {activeTab === 'announcements' && (
                  <AnnouncementsView
                    announcements={tenantAnnouncements}
                    event={currentEvent}
                    onAddAnnouncement={(ann) => {
                      setAnnouncements([...announcements, { ...ann, tenantId: currentTenantId, eventId: currentEvent.id, id: `ann-${Date.now()}`, date: new Date().toISOString().split('T')[0], author: user.name }]);
                    }}
                  />
                )}

                {activeTab === 'reports' && (
                  <ReportsView
                    event={currentEvent}
                    contributors={tenantContributors}
                    payments={tenantPayments}
                    budget={tenantBudget}
                  />
                )}

                {activeTab === 'audit' && (
                  <AuditLogView auditLogs={tenantAuditLogs} />
                )}

                {activeTab === 'settings' && (
                  <SettingsView
                    event={currentEvent}
                    onUpdateEvent={(updated) => {
                      setEvents(events.map(e => e.id === updated.id ? updated : e));
                    }}
                    onDeleteEvent={(id) => {
                      setEvents(events.filter(e => e.id !== id));
                    }}
                  />
                )}

                {activeTab === 'kadi-express' && (
                  <KadiExpressPromo />
                )}
              </>
            )}

          </div>
        </main>
      </div>

      {/* Create New Event Modal */}
      {showCreateEventModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0B1B2D] border border-gray-700 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-1">Tengeneza Tukio Jipya</h3>
            <p className="text-xs text-gray-400 mb-6">Weka taarifa za tukio lako jipya.</p>

            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Jina la Tukio *</label>
                <input
                  type="text"
                  required
                  placeholder="Mf. Harusi ya Juma & Baraka"
                  value={newEventName}
                  onChange={(e) => setNewEventName(e.target.value)}
                  className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Aina ya Tukio</label>
                  <select
                    value={newEventType}
                    onChange={(e) => setNewEventType(e.target.value)}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                  >
                    <option value="Harusi">Harusi</option>
                    <option value="Send-off">Send-off</option>
                    <option value="Birthday">Birthday</option>
                    <option value="Graduation">Graduation</option>
                    <option value="Fundraiser">Fundraiser</option>
                    <option value="Msiba">Msiba</option>
                    <option value="Church event">Church Event</option>
                    <option value="Community event">Community Event</option>
                    <option value="Family event">Family Event</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Tarehe ya Tukio</label>
                  <input
                    type="date"
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Lengo la Mchango (TSh)</label>
                  <input
                    type="number"
                    placeholder="20000000"
                    value={newEventTarget}
                    onChange={(e) => setNewEventTarget(e.target.value)}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Sarafu</label>
                  <select
                    value={newEventCurrency}
                    onChange={(e) => setNewEventCurrency(e.target.value)}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                  >
                    <option value="TZS">TZS</option>
                    <option value="USD">USD</option>
                    <option value="KES">KES</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Tarehe ya Mwisho ya Mchango (Optional)</label>
                <input
                  type="date"
                  value={newEventDeadline}
                  onChange={(e) => setNewEventDeadline(e.target.value)}
                  className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">Wajumbe wa Kamati (Optional)</label>
                <div className="space-y-2.5 bg-[#07111F] p-3.5 rounded-2xl border border-gray-800">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Jina la Mwenyekiti"
                      value={initChairpersonName}
                      onChange={(e) => setInitChairpersonName(e.target.value)}
                      className="bg-[#0B1B2D] border border-gray-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F58220]"
                    />
                    <input
                      type="text"
                      placeholder="Namba ya Simu"
                      value={initChairpersonPhone}
                      onChange={(e) => setInitChairpersonPhone(e.target.value)}
                      className="bg-[#0B1B2D] border border-gray-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F58220]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Jina la Mweka Hazina"
                      value={initTreasurerName}
                      onChange={(e) => setInitTreasurerName(e.target.value)}
                      className="bg-[#0B1B2D] border border-gray-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F58220]"
                    />
                    <input
                      type="text"
                      placeholder="Namba ya Simu"
                      value={initTreasurerPhone}
                      onChange={(e) => setInitTreasurerPhone(e.target.value)}
                      className="bg-[#0B1B2D] border border-gray-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F58220]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">Njia za Malipo</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['Cash', 'M-Pesa', 'Airtel Money', 'Mixx by Yas', 'HaloPesa', 'Bank', 'Cheque', 'Other'] as PaymentMethod[]).map((method) => {
                    const enabled = newEventPaymentMethods.includes(method);
                    return (
                      <button
                        type="button"
                        key={method}
                        onClick={() => {
                          if (enabled) {
                            if (newEventPaymentMethods.length > 1) {
                              setNewEventPaymentMethods(newEventPaymentMethods.filter(m => m !== method));
                            }
                          } else {
                            setNewEventPaymentMethods([...newEventPaymentMethods, method]);
                          }
                        }}
                        className={`px-2.5 py-2 rounded-xl text-[11px] font-semibold border text-left transition flex items-center justify-between ${
                          enabled ? 'bg-[#F58220]/10 border-[#F58220] text-white' : 'bg-[#07111F] border-gray-800 text-gray-400'
                        }`}
                      >
                        <span>{method}</span>
                        <span className={`w-3 h-3 rounded-full flex items-center justify-center text-[8px] ${enabled ? 'bg-[#F58220] text-white' : 'border border-gray-700'}`}>
                          {enabled ? '✓' : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateEventModal(false)}
                  className="bg-[#07111F] hover:bg-gray-800 text-gray-300 text-xs font-semibold px-4 py-2.5 rounded-xl transition"
                >
                  Ghairi
                </button>
                <button
                  type="submit"
                  className="bg-[#F58220] hover:bg-[#E07218] text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg transition"
                >
                  Tengeneza Tukio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
