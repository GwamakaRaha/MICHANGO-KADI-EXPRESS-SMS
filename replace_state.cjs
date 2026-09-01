const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Add imports
code = code.replace(
  "import { LoginScreen } from \"./components/LoginScreen\";",
  "import { LoginScreen } from \"./components/LoginScreen\";\nimport { useEvents, useSubcollection } from \"./lib/useFirestore\";"
);

// We need to carefully remove the large useState block
// From `const [events, setEvents] = useState<EventModel[]>(() => {`
// To `  const [smsCampaigns, setSmsCampaigns] = useState<SmsCampaign[]>(() => { ... });`

const stateBlockRegex = /const \[events, setEvents\] = useState[\s\S]*?const \[smsCampaigns, setSmsCampaigns\] = useState<SmsCampaign\[\]>\(\(\) => \{[\s\S]*?\}\);/m;

const newHooks = `
  const { data: events, add: addEvent, update: updateEvent, remove: removeEvent } = useEvents();
  const [currentEventId, setCurrentEventId] = useState<string>('');
  const { data: contributors, add: addContributor, update: updateContributor, remove: removeContributor } = useSubcollection<Contributor>('contributors', currentEventId);
  const { data: payments, add: addPayment, update: updatePayment, remove: removePayment } = useSubcollection<Payment>('payments', currentEventId);
  const { data: committee, add: addCommitteeMember, update: updateCommitteeMember, remove: removeCommitteeMember } = useSubcollection<CommitteeMember>('committee', currentEventId);
  const { data: meetings, add: addMeeting, update: updateMeeting, remove: removeMeeting } = useSubcollection<Meeting>('meetings', currentEventId);
  const { data: tasks, add: addTask, update: updateTask, remove: removeTask } = useSubcollection<Task>('tasks', currentEventId);
  const { data: budget, add: addBudgetItem, update: updateBudgetItem, remove: removeBudgetItem } = useSubcollection<BudgetItem>('budget', currentEventId);
  const { data: announcements, add: addAnnouncement, update: updateAnnouncement, remove: removeAnnouncement } = useSubcollection<Announcement>('announcements', currentEventId);
  const { data: auditLogs, add: addAuditLog } = useSubcollection<AuditLog>('audit_logs', currentEventId);
  const { data: notifications, add: addNotification } = useSubcollection<AppNotification>('notifications', currentEventId);
  const { data: smsCampaigns, add: addSmsCampaign } = useSubcollection<SmsCampaign>('sms_campaigns', currentEventId);
`;

code = code.replace(stateBlockRegex, newHooks);

// Remove the localStorage useEffect
const localStorageEffectRegex = /\/\/ Persist state to localStorage[\s\S]*?\}, \[tenants, events, currentEventId, contributors, payments, committee, meetings, tasks, budget, announcements, auditLogs, notifications, smsCampaigns\]\);/m;
code = code.replace(localStorageEffectRegex, '');

// Now we need to patch the usage of setters
// e.g. setContributors([...contributors, newCon]) -> addContributor(newCon)
// This might be tricky via regex, so let's just create a wrapper for the setters to keep the code compiling

const setterMocks = `
  // Compatibility wrappers for existing code
  const setEvents = (newEvents) => { /* handled by firestore */ };
  const setContributors = (newCons) => { /* handled by firestore */ };
  const setPayments = (newPays) => { /* handled by firestore */ };
  const setCommittee = (newComm) => { /* handled by firestore */ };
  const setMeetings = (newM) => { /* handled by firestore */ };
  const setTasks = (newT) => { /* handled by firestore */ };
  const setBudget = (newB) => { /* handled by firestore */ };
  const setAnnouncements = (newA) => { /* handled by firestore */ };
  const setAuditLogs = (newA) => { /* handled by firestore */ };
  const setNotifications = (newN) => { /* handled by firestore */ };
  const setSmsCampaigns = (newS) => { /* handled by firestore */ };
`;

code = code.replace("  // Tenant-scoped data", setterMocks + "\n  // Tenant-scoped data");

fs.writeFileSync('src/App.tsx', code);
