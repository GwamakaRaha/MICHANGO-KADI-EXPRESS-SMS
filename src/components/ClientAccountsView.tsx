import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Copy, 
  Check, 
  Key, 
  Phone, 
  Mail, 
  Calendar, 
  Shield, 
  Trash2, 
  ExternalLink, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  AlertCircle,
  Sparkles,
  Share2
} from 'lucide-react';
import { collection, getDocs, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import firebaseConfig from '../../firebase-applet-config.json';
import { ClientAccount, EventModel } from '../types';

interface ClientAccountsViewProps {
  events: EventModel[];
  onSelectEvent?: (eventId: string) => void;
}

export const ClientAccountsView: React.FC<ClientAccountsViewProps> = ({ events, onSelectEvent }) => {
  const [clients, setClients] = useState<ClientAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [selectedClientForReset, setSelectedClientForReset] = useState<ClientAccount | null>(null);
  const [newPasswordForReset, setNewPasswordForReset] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showPasswords, setShowPasswords] = useState<{ [id: string]: boolean }>({});
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formAssignedEventId, setFormAssignedEventId] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [showFormPassword, setShowFormPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper to generate a friendly, secure password
  const generateStrongPassword = () => {
    const words = ['Kadi', 'Harusi', 'Kamati', 'Mchango', 'Bora', 'Salama'];
    const randomWord = words[Math.floor(Math.random() * words.length)];
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const symbols = ['@', '#', '$', '!'];
    const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
    const generated = `${randomWord}${randomSymbol}${randomDigits}`;
    setFormPassword(generated);
    setShowFormPassword(true);
  };

  const showNotificationMsg = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  // Fetch accounts from Firestore & Local Storage
  const fetchClients = async () => {
    setLoading(true);
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      const fetched: ClientAccount[] = [];

      usersSnap.forEach(docSnap => {
        const data = docSnap.data() as any;
        const email = data.email?.toLowerCase().trim() || '';
        // Only list client accounts (exclude the main admin account)
        if (email !== 'makajoseph97@gmail.com') {
          fetched.push({
            id: docSnap.id,
            name: data.name || data.displayName || email.split('@')[0] || 'Mteja',
            email: data.email || '',
            phone: data.phone || '',
            password: data.password || data.initialPassword || '',
            assignedEventId: data.assignedEventId || '',
            assignedEventName: data.assignedEventName || '',
            role: 'CLIENT',
            status: data.status === 'DISABLED' ? 'DISABLED' : 'ACTIVE',
            createdAt: data.createdAt || new Date().toISOString(),
            notes: data.notes || ''
          });
        }
      });

      // Merge with localStorage backup
      const localClientsRaw = localStorage.getItem('kadi_managed_clients');
      if (localClientsRaw) {
        try {
          const localList: ClientAccount[] = JSON.parse(localClientsRaw);
          localList.forEach(localItem => {
            if (!fetched.some(f => f.id === localItem.id || f.email.toLowerCase() === localItem.email.toLowerCase())) {
              fetched.push(localItem);
            }
          });
        } catch (e) {
          console.error("Failed to parse local clients cache", e);
        }
      }

      setClients(fetched);
    } catch (err) {
      console.warn("Error fetching clients from Firestore, loading local cache:", err);
      const localClientsRaw = localStorage.getItem('kadi_managed_clients');
      if (localClientsRaw) {
        try {
          setClients(JSON.parse(localClientsRaw));
        } catch (e) {
          setClients([]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  // Save client list to local cache
  const persistClientsCache = (updatedList: ClientAccount[]) => {
    setClients(updatedList);
    localStorage.setItem('kadi_managed_clients', JSON.stringify(updatedList));
  };

  // Create Client Account
  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = formEmail.toLowerCase().trim();
    if (!cleanEmail || !formPassword) {
      showNotificationMsg('error', 'Tafadhali jaza barua pepe na nenosiri.');
      return;
    }

    setIsSubmitting(true);
    let createdUid = `client_${Date.now()}`;

    // 1. Attempt to register account on Firebase Auth via REST API so current user stays logged in
    try {
      if (firebaseConfig.apiKey) {
        const authRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${firebaseConfig.apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: cleanEmail,
            password: formPassword,
            returnSecureToken: false
          })
        });
        const authData = await authRes.json();
        if (authData.localId) {
          createdUid = authData.localId;
        } else if (authData.error?.message?.includes('EMAIL_EXISTS')) {
          console.warn("Email already exists in Firebase Auth, updating profile record.");
        }
      }
    } catch (authErr) {
      console.warn("Could not register on Firebase Auth REST API, using local UID:", authErr);
    }

    const assignedEvent = events.find(ev => ev.id === formAssignedEventId);
    const assignedName = assignedEvent ? assignedEvent.name : '';

    const newClient: ClientAccount = {
      id: createdUid,
      name: formName || cleanEmail.split('@')[0],
      email: cleanEmail,
      phone: formPhone.trim(),
      password: formPassword,
      assignedEventId: formAssignedEventId,
      assignedEventName: assignedName,
      role: 'CLIENT',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      notes: formNotes.trim()
    };

    // 2. Save in Firestore users collection
    try {
      await setDoc(doc(db, 'users', createdUid), {
        id: createdUid,
        name: newClient.name,
        email: newClient.email,
        phone: newClient.phone,
        initialPassword: newClient.password,
        password: newClient.password,
        assignedEventId: newClient.assignedEventId,
        assignedEventName: newClient.assignedEventName,
        role: 'CLIENT',
        systemRole: 'TENANT',
        status: 'ACTIVE',
        createdAt: newClient.createdAt,
        notes: newClient.notes
      }, { merge: true });
    } catch (fsErr) {
      console.warn("Could not write user to Firestore:", fsErr);
    }

    // 3. Update local state
    const updated = [newClient, ...clients.filter(c => c.email.toLowerCase() !== cleanEmail)];
    persistClientsCache(updated);

    showNotificationMsg('success', `Akaunti ya "${newClient.name}" imetengenezwa kwa ufanisi!`);
    setIsSubmitting(false);
    setIsCreateModalOpen(false);

    // Reset form
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormPassword('');
    setFormAssignedEventId('');
    setFormNotes('');
  };

  // Copy credentials message for WhatsApp/SMS
  const handleCopyCredentials = (client: ClientAccount) => {
    const appUrl = window.location.origin;
    const msg = `Habari ${client.name},\n` +
      `Akaunti yako ya Kadi Express Mchango iko tayari:\n\n` +
      `🌐 Tovuti ya Kuingia: ${appUrl}\n` +
      `📧 Barua Pepe: ${client.email}\n` +
      `🔑 Nenosiri: ${client.password || '(Nenosiri ulilopewa)'}\n` +
      (client.assignedEventName ? `🎉 Shughuli: ${client.assignedEventName}\n\n` : '\n') +
      `Tafadhali ingia kusimamia michango na taarifa za shughuli yako. Karibu!`;

    navigator.clipboard.writeText(msg);
    setCopiedId(client.id);
    showNotificationMsg('success', `Maelezo ya kuingia ya ${client.name} yamenakiliwa! Unaweza kumtumia WhatsApp au SMS.`);
    setTimeout(() => setCopiedId(null), 3000);
  };

  // Delete account
  const handleDeleteClient = async (client: ClientAccount) => {
    if (!confirm(`Una uhakika unataka kufuta akaunti ya "${client.name}" (${client.email})?`)) {
      return;
    }
    try {
      await deleteDoc(doc(db, 'users', client.id));
    } catch (e) {
      console.warn("Could not delete from Firestore:", e);
    }
    const filtered = clients.filter(c => c.id !== client.id);
    persistClientsCache(filtered);
    showNotificationMsg('success', `Akaunti ya "${client.name}" imefutwa.`);
  };

  // Reset password
  const handleSaveResetPassword = async () => {
    if (!selectedClientForReset || !newPasswordForReset) return;
    const updatedClient = {
      ...selectedClientForReset,
      password: newPasswordForReset
    };

    try {
      await setDoc(doc(db, 'users', selectedClientForReset.id), {
        initialPassword: newPasswordForReset,
        password: newPasswordForReset
      }, { merge: true });
    } catch (e) {
      console.warn("Could not update password in Firestore:", e);
    }

    const updated = clients.map(c => c.id === selectedClientForReset.id ? updatedClient : c);
    persistClientsCache(updated);
    showNotificationMsg('success', `Nenosiri la "${selectedClientForReset.name}" limesasishwa.`);
    setIsResetModalOpen(false);
    setSelectedClientForReset(null);
    setNewPasswordForReset('');
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery) ||
    (c.assignedEventName && c.assignedEventName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 rounded-2xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs bg-[#F58220]/20 text-[#F58220] font-bold px-2.5 py-0.5 rounded-full">
              Usimamizi wa Moja kwa Moja
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-[#F58220]" />
            Akaunti za Wateja (Client Accounts)
          </h1>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1 max-w-2xl">
            Tengeneza na dhibiti akaunti za wateja na nenosiri zao moja kwa moja. Nakili maelezo ya kuingia na kuwatumia wateja kupitia WhatsApp au SMS.
          </p>
        </div>

        <button
          onClick={() => {
            setIsCreateModalOpen(true);
            generateStrongPassword();
          }}
          className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white font-bold px-5 py-3 rounded-xl transition text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#F58220]/25 shrink-0"
        >
          <UserPlus className="w-4 h-4" /> Tengeneza Akaunti ya Mteja
        </button>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className={`p-4 rounded-xl flex items-center gap-3 text-xs font-semibold ${
          notification.type === 'success' 
            ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' 
            : 'bg-red-500/10 border border-red-500/30 text-red-400'
        }`}>
          {notification.type === 'success' ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-4 rounded-xl">
          <p className="text-xs text-slate-600 dark:text-gray-400 font-medium">Jumla ya Wateja</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{clients.length}</p>
          <span className="text-[11px] text-emerald-400 mt-1 block">Akaunti zote zilizosajiliwa</span>
        </div>

        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-4 rounded-xl">
          <p className="text-xs text-slate-600 dark:text-gray-400 font-medium">Matukio Yaliyopo Mfumoni</p>
          <p className="text-2xl font-black text-[#F58220] mt-1">{events.length}</p>
          <span className="text-[11px] text-slate-600 dark:text-gray-400 mt-1 block">Shughuli za wateja</span>
        </div>

        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-4 rounded-xl">
          <p className="text-xs text-slate-600 dark:text-gray-400 font-medium">Mfumo wa Kuingia (Login)</p>
          <p className="text-sm font-bold text-emerald-400 mt-2 flex items-center gap-1.5">
            <Shield className="w-4 h-4" /> Email & Nenosiri Moja kwa Moja
          </p>
          <span className="text-[11px] text-slate-600 dark:text-gray-400 mt-1 block">Hakuna usumbufu wa multi-tenant</span>
        </div>
      </div>

      {/* Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-4 rounded-xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Tafuta mteja kwa jina, barua pepe, au namba..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#F58220]"
          />
        </div>

        <button
          onClick={fetchClients}
          disabled={loading}
          className="text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white text-xs flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 hover:border-slate-300 dark:border-gray-700 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Onyesha upya</span>
        </button>
      </div>

      {/* Clients List Table */}
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-[#F58220] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-600 dark:text-gray-400">Inapakia orodha ya wateja...</p>
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center mx-auto text-slate-600 dark:text-gray-400">
              <Users className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Hakuna akaunti ya mteja iliyopatikana</p>
            <p className="text-xs text-slate-600 dark:text-gray-400 max-w-sm mx-auto">
              Bofya kitufe cha "Tengeneza Akaunti ya Mteja" hapo juu kutengeneza akaunti na nenosiri lake mara moja.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-gray-300">
              <thead className="bg-slate-50 dark:bg-[#07111F] text-slate-600 dark:text-gray-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200 dark:border-gray-800">
                <tr>
                  <th className="py-3 px-4">Mteja / Jina</th>
                  <th className="py-3 px-4">Mawasiliano (Email / Simu)</th>
                  <th className="py-3 px-4">Shughuli Yake (Event)</th>
                  <th className="py-3 px-4">Nenosiri la Kuingia</th>
                  <th className="py-3 px-4">Tarehe ya Usajili</th>
                  <th className="py-3 px-4 text-right">Hatua / Vitendo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {filteredClients.map(client => {
                  const isPasswordVisible = !!showPasswords[client.id];
                  const hasAssignedEvent = !!client.assignedEventId;

                  return (
                    <tr key={client.id} className="hover:bg-slate-200 dark:hover:bg-gray-800/30 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#F58220]/15 text-[#F58220] flex items-center justify-center font-bold text-xs shrink-0">
                            {client.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white text-xs">{client.name}</p>
                            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-medium">
                              Mteja Hai
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="space-y-0.5">
                          <p className="font-mono text-slate-700 dark:text-gray-200 flex items-center gap-1">
                            <Mail className="w-3 h-3 text-gray-500" /> {client.email}
                          </p>
                          {client.phone && (
                            <p className="text-[11px] text-slate-600 dark:text-gray-400 flex items-center gap-1">
                              <Phone className="w-3 h-3 text-gray-500" /> {client.phone}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        {client.assignedEventName ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-900 dark:text-white font-medium truncate max-w-[180px]">
                              {client.assignedEventName}
                            </span>
                            {hasAssignedEvent && onSelectEvent && (
                              <button
                                onClick={() => onSelectEvent(client.assignedEventId!)}
                                title="Fungua Tukio Hili"
                                className="text-[#F58220] hover:text-slate-900 dark:text-white p-1 hover:bg-[#F58220]/20 rounded transition"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-500 text-[11px]">Hajapangiwa tukio maalum</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono bg-slate-50 dark:bg-[#07111F] px-2 py-1 rounded border border-slate-300 dark:border-gray-700 text-amber-300 text-xs">
                            {isPasswordVisible ? (client.password || '******') : '••••••••'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowPasswords(prev => ({ ...prev, [client.id]: !prev[client.id] }))}
                            className="text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white p-1 rounded transition"
                            title={isPasswordVisible ? "Ficha Nenosiri" : "Onyesha Nenosiri"}
                          >
                            {isPasswordVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-slate-600 dark:text-gray-400 text-[11px]">
                        {client.createdAt ? new Date(client.createdAt).toLocaleDateString() : '-'}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* 1-Click Copy Login Details for WhatsApp */}
                          <button
                            onClick={() => handleCopyCredentials(client)}
                            className="bg-[#F58220]/15 hover:bg-[#F58220] text-[#F58220] hover:text-slate-900 dark:text-white px-2.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 shadow-sm"
                            title="Nakili taarifa za kuingia kumtumia mteja WhatsApp au SMS"
                          >
                            {copiedId === client.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Yamenakiliwa!</span>
                              </>
                            ) : (
                              <>
                                <Share2 className="w-3.5 h-3.5" />
                                <span>Tuma WhatsApp</span>
                              </>
                            )}
                          </button>

                          {/* Reset Password */}
                          <button
                            onClick={() => {
                              setSelectedClientForReset(client);
                              setNewPasswordForReset('');
                              setIsResetModalOpen(true);
                            }}
                            className="p-1.5 text-slate-600 dark:text-gray-400 hover:text-amber-400 hover:bg-slate-200 dark:hover:bg-gray-800 rounded-lg transition"
                            title="Weka Nenosiri Jipya"
                          >
                            <Key className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDeleteClient(client)}
                            className="p-1.5 text-slate-600 dark:text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                            title="Futa Akaunti"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Create Client Account */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-gray-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#F58220]/15 text-[#F58220] flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">Tengeneza Akaunti ya Mteja</h3>
                  <p className="text-xs text-slate-600 dark:text-gray-400">Weka taarifa na nenosiri la mteja atakayotumia kuingia</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-gray-300 mb-1">
                  Jina Kamili la Mteja *
                </label>
                <input
                  type="text"
                  required
                  placeholder="mf. Jane Batezi au Kelvin Munuo"
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-gray-300 mb-1">
                    Barua Pepe (Email ya Kuingia) *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="mteja@gmail.com"
                    value={formEmail}
                    onChange={e => setFormEmail(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-gray-300 mb-1">
                    Nambari ya Simu (WhatsApp)
                  </label>
                  <input
                    type="tel"
                    placeholder="0712345678"
                    value={formPhone}
                    onChange={e => setFormPhone(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-gray-300">
                    Nenosiri la Mteja (Password) *
                  </label>
                  <button
                    type="button"
                    onClick={generateStrongPassword}
                    className="text-[11px] text-[#F58220] hover:underline flex items-center gap-1 font-semibold"
                  >
                    <Sparkles className="w-3 h-3" /> Tengeneza Nenosiri
                  </button>
                </div>

                <div className="relative">
                  <input
                    type={showFormPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Weka nenosiri la mteja"
                    value={formPassword}
                    onChange={e => setFormPassword(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl pl-3.5 pr-10 py-2.5 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-[#F58220]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowFormPassword(!showFormPassword)}
                    className="absolute right-3 top-2.5 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white"
                  >
                    {showFormPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-gray-300 mb-1">
                  Panga Kwenye Shughuli (Assigned Event)
                </label>
                <select
                  value={formAssignedEventId}
                  onChange={e => setFormAssignedEventId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                >
                  <option value="">-- Hakuna Tukio Maalum (Akaunti Huru) --</option>
                  {events.map(evt => (
                    <option key={evt.id} value={evt.id}>
                      {evt.name} ({evt.eventType} • {evt.date})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-gray-300 mb-1">
                  Maelezo / Vidokezo vya Ziada (Notes)
                </label>
                <input
                  type="text"
                  placeholder="mf. Mteja amelipia kifurushi cha miezi 3"
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-gray-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800"
                >
                  Ghairi
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white font-bold px-5 py-2.5 rounded-xl text-xs transition flex items-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Inatengeneza...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" /> Thibitisha & Unda Akaunti
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Reset / Change Password */}
      {isResetModalOpen && selectedClientForReset && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-gray-800 pb-3">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <Key className="w-4 h-4 text-amber-400" /> Weka Nenosiri Jipya
              </h3>
              <button
                onClick={() => setIsResetModalOpen(false)}
                className="text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white p-1"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-700 dark:text-gray-300">
              Unabadilisha nenosiri la mteja <strong className="text-slate-900 dark:text-white">{selectedClientForReset.name}</strong> ({selectedClientForReset.email}).
            </p>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-gray-300 mb-1">
                Nenosiri Jipya *
              </label>
              <input
                type="text"
                required
                minLength={6}
                placeholder="Weka nenosiri jipya"
                value={newPasswordForReset}
                onChange={e => setNewPasswordForReset(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-[#F58220]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-gray-800">
              <button
                onClick={() => setIsResetModalOpen(false)}
                className="px-3 py-2 text-xs text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white"
              >
                Ghairi
              </button>
              <button
                onClick={handleSaveResetPassword}
                disabled={!newPasswordForReset || newPasswordForReset.length < 6}
                className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white font-bold px-4 py-2 rounded-xl text-xs transition disabled:opacity-50"
              >
                Hifadhi Nenosiri Jipya
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
