const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Fix imports: keep single import from ./lib/useFirestore
code = code.replace(
  `import { useAuth } from "./lib/AuthContext";
import { useSubcollection } from "./lib/useFirestore";
import { LoginScreen } from "./components/LoginScreen";
import { useEvents, useSubcollection } from "./lib/useFirestore";`,
  `import { useAuth } from "./lib/AuthContext";
import { useEvents, useSubcollection } from "./lib/useFirestore";
import { LoginScreen } from "./components/LoginScreen";`
);

// We will rearrange App function body so all hooks are called at the top, then checks for loading / authUser happen after hooks.
// Let's locate `export default function App() {`
const appFuncStart = 'export default function App() {';
const splitIdx = code.indexOf(appFuncStart);

if (splitIdx !== -1) {
  const header = code.substring(0, splitIdx + appFuncStart.length);
  const body = code.substring(splitIdx + appFuncStart.length);

  // Remove the old early returns from the top of body
  let cleanBody = body
    .replace(/const \{ user: authUser, loading, tenantId \} = useAuth\(\);[\s\S]*?if \(!authUser\) return <LoginScreen \/>;/, '');

  // Put hooks at the very top of App body
  const allHooksAndSetup = `
  const { user: authUser, loading, tenantId } = useAuth();

  // Auth & Multi-tenant State
  const [user, setUser] = useState(INITIAL_USER);
  const [userMode, setUserMode] = useState<'TENANT' | 'SUPER_ADMIN'>('TENANT');
  const [superAdminTab, setSuperAdminTab] = useState<SuperAdminTab>('dashboard');
      
  const [tenants, setTenants] = useState<Tenant[]>(() => {
    const saved = localStorage.getItem('kadi_tenants');
    return saved ? JSON.parse(saved) : INITIAL_TENANTS;
  });
    
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
    
  // Core Data state with Firestore
  const { data: events, add: addEvent, update: updateEvent, remove: removeEvent } = useEvents();
  const [currentEventId, setCurrentEventId] = useState<string>('');
  const { data: contributors, add: addContributorWithId, update: updateContributor, remove: removeContributor } = useSubcollection<Contributor>('contributors', currentEventId);
  const { data: payments, add: addPaymentWithId, update: updatePayment, remove: removePayment } = useSubcollection<Payment>('payments', currentEventId);
  const { data: committee, add: addCommitteeMember, update: updateCommitteeMember, remove: removeCommitteeMember } = useSubcollection<CommitteeMember>('committee', currentEventId);
  const { data: meetings, add: addMeeting, update: updateMeeting, remove: removeMeeting } = useSubcollection<Meeting>('meetings', currentEventId);
  const { data: tasks, add: addTask, update: updateTask, remove: removeTask } = useSubcollection<Task>('tasks', currentEventId);
  const { data: budget, add: addBudgetItem, update: updateBudgetItem, remove: removeBudgetItem } = useSubcollection<BudgetItem>('budget', currentEventId);
  const { data: announcements, add: addAnnouncement, update: updateAnnouncement, remove: removeAnnouncement } = useSubcollection<Announcement>('announcements', currentEventId);
  const { data: auditLogs, add: addAuditLog } = useSubcollection<AuditLog>('audit_logs', currentEventId);
  const { data: notifications, add: addNotification } = useSubcollection<AppNotification>('notifications', currentEventId);
  const { data: smsCampaigns, add: addSmsCampaign } = useSubcollection<SmsCampaign>('sms_campaigns', currentEventId);

  const addContributor = (c: any) => addContributorWithId(c.id, c);
  const addWithId = (id: string, c: any) => addContributorWithId(id, c);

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

  // Compatibility wrappers for existing code
  const setEvents = (newEvents) => {};
  const setContributors = (newCons) => {};
  const setPayments = (newPays) => {};
  const setCommittee = (newComm) => {};
  const setMeetings = (newM) => {};
  const setTasks = (newT) => {};
  const setBudget = (newB) => {};
  const setAnnouncements = (newA) => {};
  const setAuditLogs = (newA) => {};
  const setNotifications = (newN) => {};
  const setSmsCampaigns = (newS) => {};

  // Now conditional returns AFTER all hooks!
  if (loading) return <div className="min-h-screen bg-[#07111F] text-white flex items-center justify-center">Inapakia...</div>;
  if (!authUser) return <LoginScreen />;
`;

  const newCode = header + allHooksAndSetup + cleanBody;
  fs.writeFileSync('src/App.tsx', newCode);
  console.log("Successfully patched App.tsx hook order.");
} else {
  console.error("Could not find App function start");
}
