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
  CustomSmsTemplate,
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
import { HonorRollView } from './components/HonorRollView';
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
import { SuperAdminEventsView } from './components/SuperAdminEventsView';
import { SyncReportView } from './components/SyncReportView';
import { ContributorDetailModal } from './components/ContributorDetailModal';
import { Plus, X, Calendar, Receipt, CheckSquare, ShieldCheck, Briefcase } from 'lucide-react';

import { normalizePhoneNumber } from './utils';
import { useAuth } from "./lib/AuthContext";
import { useEvents, useSubcollection } from "./lib/useFirestore";
import { LoginScreen } from "./components/LoginScreen";

export default function App() {
  // 1. ALL HOOKS MUST BE CALLED UNCONDITIONALLY AT THE TOP
  const { user: authUser, loading, tenantId, logout } = useAuth();

  const [user, setUser] = useState(INITIAL_USER);
  const [userMode, setUserMode] = useState<'TENANT' | 'SUPER_ADMIN'>('TENANT');
  const [superAdminTab, setSuperAdminTab] = useState<SuperAdminTab>('dashboard');

  // Global Theme State
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('kadi_theme') as 'dark' | 'light') || 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    localStorage.setItem('kadi_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const userEmail = authUser?.email?.toLowerCase().trim();
  const isSuperAdmin = userEmail === "makajoseph97@gmail.com";
      
  const [tenants, setTenants] = useState<Tenant[]>(() => {
    const saved = localStorage.getItem('kadi_tenants');
    return saved ? JSON.parse(saved) : INITIAL_TENANTS;
  });
    
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
    
  // Core Data state with Firestore - Super Admin bypasses tenantId filtering
  const { data: events, add: addEvent, update: updateEvent, remove: removeEvent } = useEvents(isSuperAdmin);
  const [currentEventId, setCurrentEventId] = useState<string>('');
  const { data: contributors, add: addContributor, addWithId: addContributorWithId, update: updateContributor, remove: removeContributor } = useSubcollection<Contributor>('contributors', isSuperAdmin ? 'ALL' : currentEventId, isSuperAdmin);
  const { data: payments, add: addPayment, addWithId: addPaymentWithId, update: updatePayment, remove: removePayment } = useSubcollection<Payment>('payments', isSuperAdmin ? 'ALL' : currentEventId, isSuperAdmin);
  const { data: committee, add: addCommitteeMember, update: updateCommitteeMember, remove: removeCommitteeMember } = useSubcollection<CommitteeMember>('committee', isSuperAdmin ? 'ALL' : currentEventId, isSuperAdmin);
  const { data: meetings, add: addMeeting, update: updateMeeting, remove: removeMeeting } = useSubcollection<Meeting>('meetings', isSuperAdmin ? 'ALL' : currentEventId, isSuperAdmin);
  const { data: tasks, add: addTask, update: updateTask, remove: removeTask } = useSubcollection<Task>('tasks', isSuperAdmin ? 'ALL' : currentEventId, isSuperAdmin);
  const { data: budget, add: addBudgetItem, update: updateBudgetItem, remove: removeBudgetItem } = useSubcollection<BudgetItem>('budget', isSuperAdmin ? 'ALL' : currentEventId, isSuperAdmin);
  const { data: announcements, add: addAnnouncement, update: updateAnnouncement, remove: removeAnnouncement } = useSubcollection<Announcement>('announcements', isSuperAdmin ? 'ALL' : currentEventId, isSuperAdmin);
  const { data: auditLogs, add: addAuditLog } = useSubcollection<AuditLog>('audit_logs', isSuperAdmin ? 'ALL' : currentEventId, isSuperAdmin);
  const { data: notifications, add: addNotification } = useSubcollection<AppNotification>('notifications', isSuperAdmin ? 'ALL' : currentEventId, isSuperAdmin);
  const { data: smsCampaigns, add: addSmsCampaign } = useSubcollection<SmsCampaign>('sms_campaigns', isSuperAdmin ? 'ALL' : currentEventId, isSuperAdmin);
  const { data: smsTemplates, add: addSmsTemplate, remove: removeSmsTemplate } = useSubcollection<CustomSmsTemplate>('sms_templates', isSuperAdmin ? 'ALL' : currentEventId, isSuperAdmin);

  // removed duplicate addContributor
  

  // Selected contributor profile modal
  const [selectedContributor, setSelectedContributor] = useState<Contributor | null>(null);

  // Global modals triggered from quick actions
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
  const [newEventLocation, setNewEventLocation] = useState('Dar es Salaam');
  const [newEventDescription, setNewEventDescription] = useState('Tukio jipya la mchango');
  const [newEventPaymentMethods, setNewEventPaymentMethods] = useState<PaymentMethod[]>(['Cash', 'M-Pesa', 'Airtel Money', 'Bank']);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);

  // Committee initial inputs during event creation
  const [initChairpersonName, setInitChairpersonName] = useState('');
  const [initChairpersonPhone, setInitChairpersonPhone] = useState('');
  const [initTreasurerName, setInitTreasurerName] = useState('');
  const [initTreasurerPhone, setInitTreasurerPhone] = useState('');
  const [initSecretaryName, setInitSecretaryName] = useState('');
  const [initSecretaryPhone, setInitSecretaryPhone] = useState('');

  // Compatibility wrappers for existing code
  const setEvents = (newEvents: any) => {};
  const setContributors = (newCons: any) => {};
  const setPayments = (newPays: any) => {};
  const setCommittee = (newComm: any) => {};
  const setMeetings = (newM: any) => {};
  const setTasks = (newT: any) => {};
  const setBudget = (newB: any) => {};
  const setAnnouncements = (newA: any) => {};
  const setAuditLogs = (newA: any) => {};
  const setNotifications = (newN: any) => {};
  const setSmsCampaigns = (newS: any) => {};

  // Sync tenantId and systemRole from auth user
  useEffect(() => {
    if (authUser) {
      const email = authUser.email?.toLowerCase().trim() || '';
      const isSuper = email === "makajoseph97@gmail.com";
      const resolvedTenantId = tenantId || (isSuper ? 'ten-1' : `tenant-${authUser.uid}`);
      setUser(prev => ({
        ...prev,
        tenantId: resolvedTenantId,
        email: authUser.email || prev.email,
        name: authUser.displayName || prev.name || (email ? email.split('@')[0] : 'Mtumiaji'),
        systemRole: isSuper ? 'SUPER_ADMIN' : 'TENANT'
      }));

      // Non-super-admin users (such as janebatezi@gmail.com) are strictly locked to TENANT mode
      if (!isSuper) {
        setUserMode('TENANT');
      }
    }
  }, [tenantId, authUser]);

  // Set default current event ID if not set
  useEffect(() => {
    const tenantEventsList = (events || []).filter(e => e.tenantId === (tenantId || user.tenantId));
    if (tenantEventsList.length > 0 && (!currentEventId || !tenantEventsList.some(e => e.id === currentEventId))) {
      setCurrentEventId(tenantEventsList[0].id);
    }
  }, [events, tenantId, user.tenantId, currentEventId]);

  // 2. CONDITIONAL RETURNS HAPPEN AFTER ALL HOOKS
  if (loading) {
    return (
      <div className="min-h-screen bg-[#07111F] text-white flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-300 font-medium text-lg">Inapakia Kadi Express Mchango...</p>
      </div>
    );
  }

  if (!authUser) {
    return <LoginScreen />;
  }

  // Tenant-scoped data
  const currentTenantId = tenantId || user.tenantId;
  const currentTenant = tenants.find(t => t.id === currentTenantId);
  const tenantEvents = (events || []).filter(e => e.tenantId === currentTenantId);
  const currentEvent = tenantEvents.find(e => e.id === currentEventId) || tenantEvents[0] || {
    id: 'evt-default',
    tenantId: currentTenantId,
    userId: user.id,
    name: 'Tukio Langu',
    eventType: 'Harusi',
    date: '2026-12-31',
    location: 'Dar es Salaam',
    description: 'Tukio la harambee',
    targetAmount: 10000000,
    currency: 'TZS',
    status: 'ACTIVE',
    paymentMethods: ['M-Pesa', 'Cash', 'Bank'],
    createdAt: new Date().toISOString(),
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=KADI_EXPRESS_DEFAULT'
  };

  // Helper to deduplicate array by item id
  const dedupeById = <T extends Record<string, any>>(arr: T[]): T[] => {
    const map = new Map<string, T>();
    for (const item of arr) {
      const id = item?.id;
      if (id && !map.has(id)) {
        map.set(id, item);
      }
    }
    return Array.from(map.values());
  };

  // Filter tenant-scoped items
  const tenantContributors = dedupeById((contributors || []).filter(c => c.eventId === currentEvent.id || c.tenantId === currentTenantId));
  const tenantPayments = dedupeById((payments || []).filter(p => p.eventId === currentEvent.id || p.tenantId === currentTenantId));
  const tenantCommittee = dedupeById((committee || []).filter(m => m.eventId === currentEvent.id || m.tenantId === currentTenantId));
  const tenantMeetings = dedupeById((meetings || []).filter(m => m.eventId === currentEvent.id || m.tenantId === currentTenantId));
  const tenantTasks = dedupeById((tasks || []).filter(t => t.eventId === currentEvent.id || t.tenantId === currentTenantId));
  const tenantBudget = dedupeById((budget || []).filter(b => b.eventId === currentEvent.id || b.tenantId === currentTenantId));
  const tenantAnnouncements = dedupeById((announcements || []).filter(a => a.eventId === currentEvent.id || a.tenantId === currentTenantId));
  const tenantAuditLogs = dedupeById((auditLogs || []).filter(a => a.tenantId === currentTenantId));
  const tenantNotifications = dedupeById((notifications || []).filter(n => n.tenantId === currentTenantId));
  const tenantSmsCampaigns = dedupeById((smsCampaigns || []).filter(s => s.eventId === currentEvent.id || s.tenantId === currentTenantId));

  // Financial calculations
  const totalPledged = tenantContributors.reduce((acc, c) => acc + (Number(c.pledgedAmount) || 0), 0);
  const totalPaid = tenantPayments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
  const totalBalance = Math.max(0, totalPledged - totalPaid);
  const progressPercentage = totalPledged > 0 ? Math.min(100, Math.round((totalPaid / totalPledged) * 100)) : 0;

  // Handlers
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventName.trim()) return;

    setIsCreatingEvent(true);
    try {
      const generatedEvtId = `evt-${Date.now()}`;
      const newEvt: EventModel = {
        id: generatedEvtId,
        tenantId: currentTenantId,
        userId: user.id,
        name: newEventName.trim(),
        eventType: newEventType,
        date: newEventDate,
        location: newEventLocation || 'Dar es Salaam',
        description: newEventDescription || 'Tukio jipya la mchango',
        targetAmount: Number(newEventTarget) || 10000000,
        currency: newEventCurrency || 'TZS',
        status: 'ACTIVE',
        paymentMethods: newEventPaymentMethods || ['M-Pesa', 'Cash', 'Bank'],
        createdAt: new Date().toISOString(),
        qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=KADI_EXPRESS_${Date.now()}`
      };

      const docId = await addEvent(newEvt);
      const activeEvtId = docId || generatedEvtId;
      setCurrentEventId(activeEvtId);

      // If initial committee members were entered, add them
      if (initChairpersonName.trim()) {
        await addCommitteeMember({
          tenantId: currentTenantId,
          eventId: activeEvtId,
          name: initChairpersonName.trim(),
          role: 'Chairperson',
          phone: initChairpersonPhone || '+255 700 000 000',
          email: '',
          responsibilities: 'Uongozi wa Kamati',
          status: 'Active'
        });
      }
      if (initTreasurerName.trim()) {
        await addCommitteeMember({
          tenantId: currentTenantId,
          eventId: activeEvtId,
          name: initTreasurerName.trim(),
          role: 'Treasurer',
          phone: initTreasurerPhone || '+255 700 000 000',
          email: '',
          responsibilities: 'Usimamizi wa Malipo na Bajeti',
          status: 'Active'
        });
      }

      await addAuditLog({
        tenantId: currentTenantId,
        action: 'CREATED_EVENT',
        details: `Imeunda tukio jipya: ${newEventName}`,
        userName: user.name,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16)
      });

      setShowCreateEventModal(false);
      setNewEventName('');
      setInitChairpersonName('');
      setInitTreasurerName('');
      setInitSecretaryName('');
    } catch (err: any) {
      console.error("Error creating event:", err);
      alert(`Hitilafu imetokea wakati wa kuunda tukio: ${err?.message || 'Tafadhali jaribu tena.'}`);
    } finally {
      setIsCreatingEvent(false);
    }
  };

  const handleSelectTenant = (targetTenantId: string) => {
    setUser(prev => ({ ...prev, tenantId: targetTenantId }));
    const tenantEvts = (events || []).filter(e => e.tenantId === targetTenantId);
    if (tenantEvts.length > 0) {
      setCurrentEventId(tenantEvts[0].id);
    }
    setUserMode('TENANT');
    setActiveTab('dashboard');
  };

  return (
    <div className="min-h-screen bg-[#07111F] flex flex-col font-sans text-gray-100">
      {/* Navbar */}
      <Navbar
        user={{
          ...user,
          systemRole: isSuperAdmin ? 'SUPER_ADMIN' : 'TENANT'
        }}
        userName={user.name}
        currentEvent={currentEvent}
        events={isSuperAdmin ? (events || []) : tenantEvents}
        tenants={tenants}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSelectEvent={(eventId) => {
          const selectedEvt = (events || []).find(e => e.id === eventId);
          if (selectedEvt) {
            setCurrentEventId(eventId);
            setUser(prev => ({ ...prev, tenantId: selectedEvt.tenantId }));
          }
        }}
        userMode={userMode}
        setUserMode={setUserMode}
        notifications={tenantNotifications}
        smsBalance={currentTenant?.smsBalance || 500}
        onOpenCreateEvent={() => setShowCreateEventModal(true)}
        onCreateEventClick={() => setShowCreateEventModal(true)}
        onLogout={logout}
        onToggleMobileMenu={() => setMobileMenuOpen(prev => !prev)}
      />

      {/* Super Admin Support Mode Banner */}
      {isSuperAdmin && userMode === 'TENANT' && (
        <div className="bg-gradient-to-r from-[#F58220] via-[#FF9A3D] to-[#F58220] text-white px-4 py-2 flex items-center justify-between text-xs font-bold shadow-md z-30 border-b border-orange-600/30">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-4 h-4 animate-pulse shrink-0 text-white" />
            <span className="truncate">
              SUPER ADMIN SUPPORT MODE — Workspace: <strong className="underline font-mono">{currentTenant?.name || currentTenantId}</strong> | Event: <strong className="underline">{currentEvent?.name}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setUserMode('SUPER_ADMIN')}
              className="bg-black/40 hover:bg-black/60 px-3 py-1 rounded-lg text-white text-[11px] font-bold transition border border-white/20 shadow-sm"
            >
              Command Center (Global Admin)
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex min-w-0 relative">
        {/* Sidebar (Desktop Persistent & Mobile Drawer) */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          setActiveTab={setActiveTab}
          systemRole={isSuperAdmin ? 'SUPER_ADMIN' : 'TENANT'}
          userMode={userMode}
          setUserMode={setUserMode}
          onToggleUserMode={setUserMode}
          superAdminTab={superAdminTab}
          setSuperAdminTab={setSuperAdminTab}
          onSuperAdminTabChange={setSuperAdminTab}
          events={isSuperAdmin ? (events || []) : tenantEvents}
          currentEventId={currentEventId}
          setCurrentEventId={(eventId) => {
            const selectedEvt = (events || []).find(e => e.id === eventId);
            if (selectedEvt) {
              setCurrentEventId(eventId);
              setUser(prev => ({ ...prev, tenantId: selectedEvt.tenantId }));
            }
          }}
          onOpenCreateEvent={() => setShowCreateEventModal(true)}
          isMobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#07111F]">

        {/* Super Admin View Mode */}
        {isSuperAdmin && userMode === 'SUPER_ADMIN' ? (
          <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
            {superAdminTab === 'dashboard' && (
              <SuperAdminDashboardView
                tenants={tenants}
                events={events}
                contributors={contributors}
                payments={payments}
                smsCampaigns={smsCampaigns}
                auditLogs={auditLogs}
                onSelectTenant={(targetTenantId) => handleSelectTenant(targetTenantId)}
              />
            )}
            {superAdminTab === 'tenants' && (
              <SuperAdminTenantsView
                tenants={tenants}
                events={events}
                onToggleTenantStatus={(tenantIdToToggle) => {
                  setTenants(prev => {
                    const updated = prev.map(t => t.id === tenantIdToToggle ? { ...t, status: (t.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE') as any } : t);
                    localStorage.setItem('kadi_tenants', JSON.stringify(updated));
                    return updated;
                  });
                }}
                onSelectTenant={(targetTenantId) => handleSelectTenant(targetTenantId)}
              />
            )}
            {superAdminTab === 'events' && (
              <SuperAdminEventsView
                events={events}
                tenants={tenants}
                contributors={contributors}
                payments={payments}
                onSelectEvent={(eventId) => {
                  const selectedEvt = (events || []).find(e => e.id === eventId);
                  if (selectedEvt) {
                    setCurrentEventId(eventId);
                    setUser(prev => ({ ...prev, tenantId: selectedEvt.tenantId }));
                    setUserMode('TENANT');
                    setActiveTab('dashboard');
                  }
                }}
                onUpdateEventStatus={async (eventId, status) => {
                  await updateEvent(eventId, { status });
                }}
                onDeleteEvent={async (eventId) => {
                  await removeEvent(eventId);
                }}
                onOpenCreateEvent={() => setShowCreateEventModal(true)}
              />
            )}
            {superAdminTab === 'sms' && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Matumizi ya Meseji za SMS (Meseji Gateway)</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                    <p className="text-sm font-medium text-emerald-800">Jumla ya SMS Zilizotumwa</p>
                    <p className="text-3xl font-extrabold text-emerald-900 mt-2">14,850</p>
                  </div>
                  <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                    <p className="text-sm font-medium text-blue-800">Salio la Kampuni (API)</p>
                    <p className="text-3xl font-extrabold text-blue-900 mt-2">85,150 SMS</p>
                  </div>
                  <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100">
                    <p className="text-sm font-medium text-purple-800">Kampeni Zinazofanya Kazi</p>
                    <p className="text-3xl font-extrabold text-purple-900 mt-2">32</p>
                  </div>
                </div>
              </div>
            )}
            {superAdminTab === 'sync-report' && (
              <SyncReportView
                contributors={contributors}
                payments={payments}
                events={events}
                tenants={tenants}
                onUpdateContributor={async (id, updates, eventId) => {
                  await updateContributor(id, updates, eventId);
                }}
                onUpdatePayment={async (id, updates, eventId) => {
                  await updatePayment(id, updates, eventId);
                }}
              />
            )}
            {superAdminTab === 'audit' && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Kumbukumbu za Mfumo (Audit Logs)</h2>
                <div className="space-y-3">
                  {(auditLogs || []).slice(-10).map((log, idx) => (
                    <div key={log.id || idx} className="p-4 bg-gray-50 rounded-xl flex items-center justify-between text-sm">
                      <div>
                        <span className="font-semibold text-gray-900">{log.user || 'Admin'}</span>: {log.action} - <span className="text-gray-600">{log.details}</span>
                      </div>
                      <span className="text-xs text-gray-400">{log.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>
        ) : (
          /* Tenant User Workspace Mode */
          <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
            {activeTab === 'dashboard' && (
              <DashboardView
                event={currentEvent}
                contributors={tenantContributors}
                payments={tenantPayments}
                committee={tenantCommittee}
                tasks={tenantTasks}
                meetings={tenantMeetings}
                announcements={tenantAnnouncements}
                totalPledged={totalPledged}
                totalPaid={totalPaid}
                totalBalance={totalBalance}
                progressPercentage={progressPercentage}
                onNavigate={(tab) => setActiveTab(tab as ActiveTab)}
                onNavigateTab={(tab) => setActiveTab(tab as ActiveTab)}
                onOpenAddContributor={() => setActiveTab('contributors')}
                onOpenRecordPayment={() => setShowRecordPaymentModal(true)}
                onOpenAddTask={() => setActiveTab('tasks')}
                onOpenScheduleMeeting={() => setActiveTab('meetings')}
              />
            )}
            {activeTab === 'contributors' && (
              <ContributorsView
                contributors={tenantContributors}
                payments={tenantPayments}
                event={currentEvent}
                onAddContributor={(newCon) => {
                  const finalCon = {
                    ...newCon,
                    tenantId: currentTenantId,
                    eventId: currentEvent.id,
                    id: `con-${Date.now()}`
                  };
                  addContributor(finalCon);
                  addAuditLog({
                    tenantId: currentTenantId,
                    action: 'ADD_CONTRIBUTOR',
                    details: `Ameongeza mchangiaji: ${finalCon.name}`,
                    userName: user.name,
                    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16)
                  });
                }}
                onUpdateContributor={(updated) => {
                  updateContributor(updated.id, updated);
                }}
                onDeleteContributor={(id) => {
                  removeContributor(id);
                }}
                onRecordPaymentClick={(con) => {
                  setShowRecordPaymentModal(true);
                }}
                onSelectContributor={(con) => setSelectedContributor(con)}
                onImportContributors={(validRows) => {
                  validRows.forEach(c => {
                    addContributor({
                      name: c.name,
                      phone: normalizePhoneNumber(c.phone || ''),
                      email: c.email || '',
                      category: c.category || 'Mchangiaji Mwema',
                      pledgedAmount: Number(c.pledgedAmount) || 0,
                      notes: c.notes || 'Imported via CSV',
                      tenantId: currentTenantId,
                      eventId: currentEvent.id
                    });
                  });
                }}
                onImportBatch={(newContributors) => {
                  newContributors.forEach(c => {
                    const normPhone = normalizePhoneNumber(c.phone || '');
                    if (c.id) {
                      addContributorWithId(c.id, { ...c, phone: normPhone, tenantId: currentTenantId, eventId: currentEvent.id });
                    } else {
                      addContributor({
                        name: c.name,
                        phone: normPhone,
                        email: c.email || '',
                        category: c.category || 'Mchangiaji Mwema',
                        pledgedAmount: Number(c.pledgedAmount) || 0,
                        notes: c.notes || 'Imported via CSV',
                        tenantId: currentTenantId,
                        eventId: currentEvent.id
                      });
                    }
                  });
                }}
              />
            )}
            {activeTab === 'pledges' && (
              <PledgesView
                contributors={tenantContributors}
                payments={tenantPayments}
                event={currentEvent}
                onUpdatePledge={(conId, pledgedAmount, notes) => {
                  const target = tenantContributors.find(c => c.id === conId);
                  if (target) {
                    const updated = { ...target, pledgedAmount, notes: notes !== undefined ? notes : target.notes };
                    updateContributor(conId, updated);
                  }
                }}
              />
            )}
            {activeTab === 'payments' && (
              <PaymentsView
                payments={tenantPayments}
                contributors={tenantContributors}
                event={currentEvent}
                onAddPayment={(newPayment) => {
                  addPaymentWithId(newPayment.id, {
                    ...newPayment,
                    tenantId: currentTenantId,
                    eventId: currentEvent.id
                  });
                  addAuditLog({
                    tenantId: currentTenantId,
                    action: 'RECORD_PAYMENT',
                    details: `Amerekodi malipo ya ${newPayment.amount.toLocaleString()} TZS kwa ${newPayment.contributorName || 'Mchangiaji'}`,
                    userName: user.name,
                    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16)
                  });
                }}
                onImportBatch={(newPayments) => {
                  newPayments.forEach(p => {
                    addPaymentWithId(p.id, {
                      ...p,
                      tenantId: currentTenantId,
                      eventId: currentEvent.id
                    });
                  });
                  addAuditLog({
                    tenantId: currentTenantId,
                    action: 'BATCH_IMPORT_PAYMENTS',
                    details: `Ameingiza malipo ${newPayments.length} kwa pamoja (CSV)`,
                    userName: user.name,
                    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16)
                  });
                }}
                onUpdatePayment={(updated) => {
                  updatePayment(updated.id, updated);
                }}
                onDeletePayment={(id) => {
                  removePayment(id);
                }}
              />
            )}
            {activeTab === 'progress' && (
              <ProgressView
                event={currentEvent}
                contributors={tenantContributors}
                payments={tenantPayments}
                totalPledged={totalPledged}
                totalPaid={totalPaid}
                totalBalance={totalBalance}
                progressPercentage={progressPercentage}
                onNavigateToHonorRoll={() => setActiveTab('honor-roll')}
              />
            )}
            {activeTab === 'honor-roll' && (
              <HonorRollView
                currentEvent={currentEvent}
                event={currentEvent}
                contributors={tenantContributors}
                payments={tenantPayments}
              />
            )}
            {activeTab === 'sms' && (
              <SmsCenterView
                contributors={tenantContributors}
                payments={tenantPayments}
                event={currentEvent}
                currentEvent={currentEvent}
                smsBalance={user.smsBalance}
                smsCampaigns={tenantSmsCampaigns}
                customSmsTemplates={smsTemplates}
                onAddSmsTemplate={addSmsTemplate}
                onDeleteSmsTemplate={removeSmsTemplate}
                onSendCampaign={(camp) => {
                  const newCamp: SmsCampaign = {
                    ...camp,
                    tenantId: currentTenantId,
                    eventId: currentEvent.id,
                    id: `sms-${Date.now()}`
                  };
                  addSmsCampaign(newCamp);
                  setUser(prev => ({ ...prev, smsBalance: Math.max(0, prev.smsBalance - (camp.recipientCount || 0) * 25) }));
                }}
              />
            )}
            {activeTab === 'committee' && (
              <CommitteeView
                committee={tenantCommittee}
                event={currentEvent}
                onAddMember={(member) => {
                  addCommitteeMember({
                    ...member,
                    tenantId: currentTenantId,
                    eventId: currentEvent.id,
                    id: `comm-${Date.now()}`
                  });
                }}
                onUpdateMember={(updated) => {
                  updateCommitteeMember(updated.id, updated);
                }}
                onDeleteMember={(id) => {
                  removeCommitteeMember(id);
                }}
              />
            )}
            {activeTab === 'meetings' && (
              <MeetingsView
                meetings={tenantMeetings}
                event={currentEvent}
                onAddMeeting={(m) => {
                  addMeeting({
                    ...m,
                    tenantId: currentTenantId,
                    eventId: currentEvent.id,
                    id: `meet-${Date.now()}`
                  });
                }}
              />
            )}
            {activeTab === 'tasks' && (
              <TasksView
                tasks={tenantTasks}
                committee={tenantCommittee}
                event={currentEvent}
                onAddTask={(t) => {
                  addTask({
                    ...t,
                    tenantId: currentTenantId,
                    eventId: currentEvent.id,
                    id: `task-${Date.now()}`
                  });
                }}
                onToggleTask={(id) => {
                  const target = tenantTasks.find(t => t.id === id);
                  if (target) {
                    const nextStatus = target.status === 'Completed' ? 'To Do' : 'Completed';
                    updateTask(id, { status: nextStatus });
                  }
                }}
              />
            )}
            {activeTab === 'budget' && (
              <BudgetView
                budget={tenantBudget}
                event={currentEvent}
                onAddBudgetItem={(item) => {
                  addBudgetItem({
                    ...item,
                    tenantId: currentTenantId,
                    eventId: currentEvent.id,
                    id: `bg-${Date.now()}`
                  });
                }}
                onDeleteBudgetItem={(id) => {
                  removeBudgetItem(id);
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
                onAddAnnouncement={(a) => {
                  addAnnouncement({
                    ...a,
                    tenantId: currentTenantId,
                    eventId: currentEvent.id,
                    id: `ann-${Date.now()}`
                  });
                }}
              />
            )}
            {activeTab === 'reports' && (
              <ReportsView
                event={currentEvent}
                contributors={tenantContributors}
                payments={tenantPayments}
                budget={tenantBudget}
                committee={tenantCommittee}
                totalPledged={totalPledged}
                totalPaid={totalPaid}
                totalBalance={totalBalance}
              />
            )}
            {activeTab === 'audit' && (
              <AuditLogView logs={tenantAuditLogs} />
            )}
            {activeTab === 'settings' && (
              <SettingsView
                event={currentEvent}
                user={user}
                onUpdateEvent={(updated) => {
                  updateEvent(updated.id, updated);
                }}
              />
            )}
          </main>
        )}
      </div>
    </div>

      {/* Contributor Profile Detail Modal */}
      {selectedContributor && (
        <ContributorDetailModal
          contributor={selectedContributor}
          payments={(tenantPayments || []).filter(p => p.contributorId === selectedContributor.id || p.contributorName === selectedContributor.name)}
          currentEvent={currentEvent}
          onClose={() => setSelectedContributor(null)}
          onRecordPaymentClick={(contributorId) => {
            setSelectedContributor(null);
            setShowRecordPaymentModal(true);
          }}
          onSendSmsClick={(contributor) => {
            setSelectedContributor(null);
            setActiveTab('sms');
          }}
          onUpdate={(updated) => {
            updateContributor(updated.id, updated);
            setSelectedContributor(updated);
          }}
        />
      )}

      {/* Create Event Modal */}
      {showCreateEventModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 my-auto max-h-[90vh] overflow-y-auto border border-gray-100">
            <button
              onClick={() => setShowCreateEventModal(false)}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-3 mb-5 sm:mb-6">
              <div className="w-10 h-10 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-700 shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900">Tengeneza Tukio Jipya</h3>
                <p className="text-xs sm:text-sm text-gray-500">Weka taarifa za harambee au sherehe yako mpya</p>
              </div>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">Jina la Tukio</label>
                <input
                  type="text"
                  required
                  value={newEventName}
                  onChange={(e) => setNewEventName(e.target.value)}
                  placeholder="Mf. Harusi ya John & Mary"
                  className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">Aina ya Tukio</label>
                  <select
                    value={newEventType}
                    onChange={(e) => setNewEventType(e.target.value)}
                    className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  >
                    <option value="Harusi">Harusi</option>
                    <option value="Send-off">Send-off</option>
                    <option value="Kipaimara">Kipaimara</option>
                    <option value="Ubatizo">Ubatizo</option>
                    <option value="Msiba / Rambirambi">Msiba / Rambirambi</option>
                    <option value="Mradi wa Jamii">Mradi wa Jamii</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">Tarehe ya Tukio</label>
                  <input
                    type="date"
                    required
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">Lengo la Fedha (TZS)</label>
                <input
                  type="number"
                  required
                  value={newEventTarget}
                  onChange={(e) => setNewEventTarget(e.target.value)}
                  placeholder="15000000"
                  className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 sm:gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowCreateEventModal(false)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-gray-50 transition text-center"
                >
                  Ghairi
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-lg shadow-emerald-600/20 transition text-center"
                >
                  Hifadhi Tukio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Payment Quick Modal */}
      {showRecordPaymentModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 my-auto max-h-[90vh] overflow-y-auto border border-gray-100">
            <button
              onClick={() => setShowRecordPaymentModal(false)}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-3 mb-5 sm:mb-6">
              <div className="w-10 h-10 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-700 shrink-0">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900">Rekodi Mchango / Malipo</h3>
                <p className="text-xs sm:text-sm text-gray-500">Ingiza fedha zilizopokelewa kutoka kwa mchangiaji</p>
              </div>
            </div>

            <form
               onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget as HTMLFormElement;
                const formData = new FormData(form);
                const contributorName = (formData.get('contributorName') as string || '').trim();
                const amount = Number(formData.get('amount'));
                const paymentMethod = formData.get('paymentMethod') as PaymentMethod;
                const rawPhone = (formData.get('phone') as string || '').trim();
                const phone = normalizePhoneNumber(rawPhone);

                if (!contributorName || !amount) return;

                // Strict lookup check by phone number or normalized name to prevent duplicate creation
                const cleanInputPhone = phone ? normalizePhoneNumber(phone) : '';
                const cleanInputName = contributorName.toLowerCase();

                let existingCon = tenantContributors.find(c => {
                  const cPhone = c.phone ? normalizePhoneNumber(c.phone) : '';
                  const cName = c.name ? c.name.toLowerCase() : '';
                  const phoneMatch = cleanInputPhone && cPhone && (cPhone === cleanInputPhone || cPhone.includes(cleanInputPhone) || cleanInputPhone.includes(cPhone));
                  const nameMatch = cName === cleanInputName;
                  return phoneMatch || nameMatch;
                });

                let conId = existingCon ? existingCon.id : `con-${Date.now()}`;

                if (!existingCon) {
                  addContributorWithId(conId, {
                    tenantId: currentTenantId,
                    eventId: currentEvent.id,
                    name: contributorName,
                    phone: phone || '255700000000',
                    category: 'Family',
                    pledgedAmount: amount,
                    createdAt: new Date().toISOString()
                  });
                } else {
                  // If existing entity found, update phone if provided and currently missing or update record if needed
                  if (phone && !existingCon.phone) {
                    updateContributor(existingCon.id, {
                      ...existingCon,
                      phone
                    });
                  }
                }

                addPaymentWithId(`pay-${Date.now()}`, {
                  tenantId: currentTenantId,
                  eventId: currentEvent.id,
                  contributorId: conId,
                  amount,
                  method: paymentMethod || 'M-Pesa',
                  reference: `TXN${Math.floor(100000 + Math.random() * 900000)}`,
                  date: new Date().toISOString().replace('T', ' ').slice(0, 16),
                  notes: `Mchangiaji: ${contributorName}`,
                  recordedBy: user.name
                });

                setShowRecordPaymentModal(false);
                form.reset();
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">Jina la Mchangiaji</label>
                <input
                  type="text"
                  name="contributorName"
                  required
                  list="contributors-list"
                  placeholder="Andika jina kamili..."
                  className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                />
                <datalist id="contributors-list">
                  {(tenantContributors || []).map(c => (
                    <option key={c.id} value={c.name} />
                  ))}
                </datalist>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">Kiasi (TZS)</label>
                  <input
                    type="number"
                    name="amount"
                    required
                    placeholder="50000"
                    className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">Njia ya Malipo</label>
                  <select
                    name="paymentMethod"
                    className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  >
                    <option value="M-Pesa">M-Pesa</option>
                    <option value="Airtel Money">Airtel Money</option>
                    <option value="Tigo Pesa">Tigo Pesa</option>
                    <option value="Cash">Fedha Taslimu (Cash)</option>
                    <option value="Bank">Benki</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">Namba ya Simu (Hiari)</label>
                <input
                  type="text"
                  name="phone"
                  placeholder="+255 712 345 678"
                  className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 sm:gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowRecordPaymentModal(false)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-gray-50 transition text-center"
                >
                  Ghairi
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-lg shadow-emerald-600/20 transition text-center"
                >
                  Hifadhi Malipo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
