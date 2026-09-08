import React, { useState, useRef } from 'react';
import { Payment, Contributor, PaymentMethod, EventModel } from '../types';
import { formatTZS } from '../utils';
import { 
  Receipt, 
  Plus, 
  Search, 
  Calendar, 
  User, 
  CreditCard, 
  Share2, 
  Upload, 
  Download, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle, 
  X, 
  Check, 
  FileText,
  Filter,
  Trash2
} from 'lucide-react';

interface PaymentsViewProps {
  payments: Payment[];
  contributors: Contributor[];
  currentEvent?: EventModel;
  event?: EventModel;
  onAddPayment?: (payment: Payment) => void;
  onRecordPayment?: (payment: Omit<Payment, 'id' | 'eventId'>) => void;
  onImportBatch?: (payments: Payment[]) => void;
  onImportPayments?: (payments: Payment[]) => void;
  onUpdatePayment?: (payment: Payment) => void;
  onDeletePayment?: (id: string) => void;
  isOpenRecordModal?: boolean;
  onCloseRecordModal?: () => void;
}

interface ParsedPaymentRow {
  id: string;
  contributorIdentifier: string; // name or phone
  contributorId?: string;
  contributorName?: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  reference: string;
  notes: string;
  isValid: boolean;
  isMatched: boolean;
  errorMessage?: string;
}

export const PaymentsView: React.FC<PaymentsViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-slate-900 dark:text-white">Hakuna tukio lililochaguliwa.</div>;

  const {
    payments = [],
    contributors = [],
    onRecordPayment,
    onAddPayment,
    onImportBatch,
    onImportPayments,
    isOpenRecordModal = false,
    onCloseRecordModal,
    onDeletePayment,
  } = props;

  const [showModal, setShowModal] = useState(isOpenRecordModal);
  const [showImportModal, setShowImportModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [methodFilter, setMethodFilter] = useState<string>('All');
  
  // Single Record Form fields
  const [selectedContributorId, setSelectedContributorId] = useState(contributors[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('M-Pesa');
  const [reference, setReference] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  // CSV Import State
  const [importText, setImportText] = useState('');
  const [importRows, setImportRows] = useState<ParsedPaymentRow[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importSuccessMsg, setImportSuccessMsg] = useState<string | null>(null);
  const [importErrorMsg, setImportErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const totalCollected = (payments || []).reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const filteredPayments = (payments || []).filter(p => {
    const contributor = contributors.find(c => c.id === p.contributorId);
    const name = contributor?.name || (p as any).contributorName || '';
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) || 
           (p.reference && p.reference.toLowerCase().includes(searchTerm.toLowerCase())) ||
           p.method.toLowerCase().includes(searchTerm.toLowerCase()) ||
           (p.date && p.date.includes(searchTerm));
    const matchesMethod = methodFilter === 'All' || p.method === methodFilter;
    return matchesSearch && matchesMethod;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContributorId || !amount) return;

    const selectedCon = contributors.find(c => c.id === selectedContributorId);
    const newPaymentObj: Payment = {
      id: `pay-${Date.now()}`,
      tenantId: currentEvent.tenantId || 'tenant-default',
      eventId: currentEvent.id,
      contributorId: selectedContributorId,
      contributorName: selectedCon?.name || 'Mchangiaji',
      amount: Number(amount),
      date: paymentDate || new Date().toISOString().split('T')[0],
      method,
      reference: reference.trim() || undefined,
      notes: notes.trim() || undefined,
      recordedBy: 'Msimamizi',
      createdAt: new Date().toISOString()
    };

    if (onAddPayment) {
      onAddPayment(newPaymentObj);
    } else if (onRecordPayment) {
      onRecordPayment({
        contributorId: selectedContributorId,
        amount: Number(amount),
        date: paymentDate || new Date().toISOString().split('T')[0],
        method,
        reference: reference.trim() || undefined,
        notes: notes.trim() || undefined,
        recordedBy: 'Msimamizi',
      });
    }

    setAmount('');
    setReference('');
    setNotes('');
    setShowModal(false);
    if (onCloseRecordModal) onCloseRecordModal();
  };

  const handleShareReceipt = (pay: Payment) => {
    const contributor = contributors.find(c => c.id === pay.contributorId);
    const contributorName = contributor?.name || (pay as any).contributorName || 'Mchangiaji';
    const text = `🧾 *UTHIBITISHO WA MALIPO (RECEIPT)*\n` +
      `📍 *${currentEvent.name}*\n\n` +
      `Habari ${contributorName}, tunathibitisha kupokea mchango wako:\n\n` +
      `💰 *Kiasi:* ${formatTZS(pay.amount)}\n` +
      `📅 *Tarehe:* ${pay.date}\n` +
      `💳 *Njia ya Malipo:* ${pay.method}\n` +
      (pay.reference ? `🔖 *Rejea (Ref):* ${pay.reference}\n` : '') +
      `\nAsante sana kwa mchango na ushirikiano wako mkubwa! 🙏✨\n\n_Kadi Express Mchango_`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  // CSV Parsing helper
  const parseCSVContent = (text: string) => {
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length === 0) {
      setImportRows([]);
      return;
    }

    // Check if line 0 is a header
    const firstLineLower = lines[0].toLowerCase();
    const startIndex = (firstLineLower.includes('jina') || firstLineLower.includes('name') || firstLineLower.includes('simu') || firstLineLower.includes('kiasi') || firstLineLower.includes('amount')) ? 1 : 0;

    const dataLines = lines.slice(startIndex);
    const parsed: ParsedPaymentRow[] = dataLines.map((line, index) => {
      // Split by comma or semicolon or tab
      const parts = line.includes('\t') 
        ? line.split('\t').map(p => p.trim()) 
        : line.includes(';') 
          ? line.split(';').map(p => p.trim()) 
          : line.split(',').map(p => p.trim());

      const rawIdentifier = parts[0] || '';
      const rawAmount = parts[1]?.replace(/[^\d.]/g, '') || '0';
      const rawDate = parts[2] || new Date().toISOString().split('T')[0];
      const rawMethod = parts[3] || 'M-Pesa';
      const rawRef = parts[4] || '';
      const rawNotes = parts[5] || '';

      const numericAmount = Number(rawAmount) || 0;
      
      // Match contributor by name (case-insensitive) or phone number digits
      const cleanIdent = rawIdentifier.toLowerCase();
      const identDigits = rawIdentifier.replace(/\D/g, '');

      let matchedContributor = contributors.find(c => {
        if (!c) return false;
        const nameMatch = c.name?.toLowerCase() === cleanIdent || c.name?.toLowerCase().includes(cleanIdent);
        const phoneDigits = (c.phone || '').replace(/\D/g, '');
        const phoneMatch = identDigits && phoneDigits && (phoneDigits.includes(identDigits) || identDigits.includes(phoneDigits));
        return nameMatch || phoneMatch;
      });

      // Normalize payment method
      const validMethods: PaymentMethod[] = ['M-Pesa', 'Cash', 'Airtel Money', 'Mixx by Yas', 'HaloPesa', 'Bank', 'Cheque', 'Other'];
      let normalizedMethod: PaymentMethod = 'M-Pesa';
      const methodFound = validMethods.find(m => m.toLowerCase() === rawMethod.toLowerCase());
      if (methodFound) {
        normalizedMethod = methodFound;
      } else if (rawMethod.toLowerCase().includes('pesa') || rawMethod.toLowerCase().includes('voda')) {
        normalizedMethod = 'M-Pesa';
      } else if (rawMethod.toLowerCase().includes('airtel')) {
        normalizedMethod = 'Airtel Money';
      } else if (rawMethod.toLowerCase().includes('tigo') || rawMethod.toLowerCase().includes('yas')) {
        normalizedMethod = 'Mixx by Yas';
      } else if (rawMethod.toLowerCase().includes('halo')) {
        normalizedMethod = 'HaloPesa';
      } else if (rawMethod.toLowerCase().includes('benki') || rawMethod.toLowerCase().includes('bank')) {
        normalizedMethod = 'Bank';
      } else if (rawMethod.toLowerCase().includes('taslimu') || rawMethod.toLowerCase().includes('cash')) {
        normalizedMethod = 'Cash';
      }

      const isValidAmount = numericAmount > 0;
      const isValidIdentifier = Boolean(rawIdentifier.trim());
      const isValid = isValidAmount && isValidIdentifier;

      let errorMsg = '';
      if (!isValidIdentifier) errorMsg = 'Jina au namba ya simu inakosekana.';
      else if (!isValidAmount) errorMsg = 'Kiasi cha malipo si sahihi (lazima kiwe zaidi ya 0).';
      else if (!matchedContributor) errorMsg = 'Mchangiaji hajatambuliwa (atawekwa kama jina jipya).';

      return {
        id: `row-${index}-${Date.now()}`,
        contributorIdentifier: rawIdentifier,
        contributorId: matchedContributor ? matchedContributor.id : undefined,
        contributorName: matchedContributor ? matchedContributor.name : rawIdentifier,
        amount: numericAmount,
        date: rawDate.match(/^\d{4}-\d{2}-\d{2}$/) ? rawDate : new Date().toISOString().split('T')[0],
        method: normalizedMethod,
        reference: rawRef,
        notes: rawNotes,
        isValid,
        isMatched: Boolean(matchedContributor),
        errorMessage: errorMsg
      };
    });

    setImportRows(parsed);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setImportText(content);
        parseCSVContent(content);
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadSampleCSV = () => {
    const sampleRows = [
      'Jina_au_Simu,Kiasi,Tarehe,Njia,Rejea,Maelezo',
      'Amina Hassan,150000,2026-09-01,M-Pesa,MPESA872361,Awamu ya 1',
      '0712345678,300000,2026-09-02,Bank,NMB981273,Malipo kamili ya ahadi',
      'Joseph Maka,50000,2026-09-03,Cash,REC-001,Pesa taslimu',
      'Mary John,200000,2026-09-04,Airtel Money,AIRTEL76123,Kikao cha kamati'
    ].join('\n');

    const blob = new Blob([sampleRows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `kadi_express_malipo_template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExecuteImport = () => {
    const validRows = importRows.filter(r => r.isValid);
    if (validRows.length === 0) {
      setImportErrorMsg('Hakuna mistari halali ya kuingiza. Tafadhali hakiki data yako.');
      return;
    }

    setIsImporting(true);
    setImportErrorMsg(null);

    try {
      const newPayments: Payment[] = validRows.map(r => {
        // Fallback matching contributor if available
        const con = contributors.find(c => c.id === r.contributorId || c.name.toLowerCase() === r.contributorIdentifier.toLowerCase());
        const fallbackConId = con ? con.id : (contributors[0]?.id || `con-${Date.now()}`);
        const fallbackConName = con ? con.name : r.contributorIdentifier;

        return {
          id: `pay-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          tenantId: currentEvent.tenantId || 'tenant-default',
          eventId: currentEvent.id,
          contributorId: fallbackConId,
          contributorName: fallbackConName,
          amount: r.amount,
          date: r.date,
          method: r.method,
          reference: r.reference || 'CSV Import',
          notes: r.notes ? `${r.notes} (Imported via CSV)` : 'Imported via CSV',
          recordedBy: 'Batch CSV Import',
          createdAt: new Date().toISOString()
        };
      });

      if (onImportBatch) {
        onImportBatch(newPayments);
      } else if (onImportPayments) {
        onImportPayments(newPayments);
      } else if (onAddPayment) {
        newPayments.forEach(p => onAddPayment(p));
      } else if (onRecordPayment) {
        newPayments.forEach(p => {
          onRecordPayment({
            contributorId: p.contributorId,
            amount: p.amount,
            date: p.date,
            method: p.method,
            reference: p.reference,
            notes: p.notes,
            recordedBy: 'CSV Import'
          });
        });
      }

      setImportSuccessMsg(`Malipo ${validRows.length} yameingizwa na kurekodiwa kwa mafanikio!`);
      setTimeout(() => {
        setShowImportModal(false);
        setImportText('');
        setImportRows([]);
        setImportSuccessMsg(null);
      }, 1800);
    } catch (err: any) {
      console.error('Error importing batch payments:', err);
      setImportErrorMsg(`Hitilafu wakati wa kuingiza malipo: ${err?.message || 'Tafadhali jaribu tena'}`);
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Main Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Malipo (Payment Ledger)</h1>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Rekodi, fuatilia na ingiza malipo ya michango kwa ajili ya {currentEvent.name}.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="bg-white dark:bg-[#0B1B2D] hover:bg-slate-100 dark:hover:bg-[#122740] border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-sm"
          >
            <Upload className="w-4 h-4 text-[#D8AA45]" /> Import Malipo (CSV)
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-[#F58220]/25 transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Rekodi Malipo Mapya
          </button>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-5 sm:p-6 rounded-3xl shadow-xl flex items-center justify-between">
        <div>
          <span className="text-xs text-slate-600 dark:text-gray-400 block font-medium">Jumla ya Fedha Zilizopokelewa</span>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-1 font-mono">{formatTZS(totalCollected)}</p>
          <p className="text-[11px] text-slate-600 dark:text-gray-400 mt-1 font-medium">Jumla ya miamala: <strong className="text-slate-900 dark:text-white">{(payments || []).length}</strong></p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
          <Receipt className="w-6 h-6" />
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3 sm:gap-4 items-stretch md:items-center justify-between shadow-lg">
        <div className="relative w-full md:w-96 flex items-center">
          <Search className="absolute left-3.5 w-4 h-4 text-slate-600 dark:text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Tafuta kwa jina, rejea (ref), njia au tarehe..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 rounded-xl pl-10 pr-9 py-2.5 text-xs text-slate-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#F58220] transition"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 p-1 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white transition rounded-full hover:bg-slate-200 dark:hover:bg-gray-800"
              title="Futa utafutaji"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 justify-between md:justify-end">
          {(searchTerm || methodFilter !== 'All') && (
            <span className="text-[11px] font-medium text-slate-600 dark:text-gray-400 bg-slate-50 dark:bg-[#07111F] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-gray-800">
              Matokeo: <strong className="text-[#F58220] font-mono">{filteredPayments.length}</strong> / {(payments || []).length}
            </span>
          )}

          <div className="flex items-center gap-2">
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
            >
              <option value="All">Njia Zote za Malipo</option>
              <option value="M-Pesa">M-Pesa</option>
              <option value="Cash">Cash (Taslimu)</option>
              <option value="Airtel Money">Airtel Money</option>
              <option value="Mixx by Yas">Mixx by Yas</option>
              <option value="HaloPesa">HaloPesa</option>
              <option value="Bank">Bank Deposit</option>
              <option value="Cheque">Cheque</option>
              <option value="Other">Nyingine</option>
            </select>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#07111F]/80 border-b border-slate-200 dark:border-gray-800 text-[11px] font-semibold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="py-4 px-6">Tarehe</th>
                <th className="py-4 px-4">Mchangiaji</th>
                <th className="py-4 px-4">Njia ya Malipo</th>
                <th className="py-4 px-4">Kiasi</th>
                <th className="py-4 px-4">Rejea (Reference)</th>
                <th className="py-4 px-4">Imeandikwa Na</th>
                <th className="py-4 px-6 text-right">Vitendo (Risiti)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-xs">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500">
                    Hakuna malipo yaliyopatikana. Bonyeza "Rekodi Malipo Mapya" au "Import Malipo (CSV)".
                  </td>
                </tr>
              ) : (
                (filteredPayments || []).map(pay => {
                  const contributor = contributors.find(c => c.id === pay.contributorId);
                  const contributorName = contributor?.name || (pay as any).contributorName || 'Mchangiaji';
                  return (
                    <tr key={pay.id} className="hover:bg-slate-200 dark:hover:bg-gray-800/40 transition">
                      <td className="py-4 px-6 text-slate-700 dark:text-gray-300 font-medium whitespace-nowrap">{pay.date}</td>
                      <td className="py-4 px-4 font-semibold text-slate-900 dark:text-white">
                        <div>
                          <span>{contributorName}</span>
                          {contributor?.phone && (
                            <span className="block text-[11px] text-slate-600 dark:text-gray-400 font-normal">{contributor.phone}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 rounded-lg text-[11px] text-[#D8AA45] font-medium inline-block">
                          {pay.method}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-bold text-emerald-400 font-mono whitespace-nowrap">{formatTZS(pay.amount)}</td>
                      <td className="py-4 px-4 text-slate-600 dark:text-gray-400 font-mono">{pay.reference || '—'}</td>
                      <td className="py-4 px-4 text-slate-600 dark:text-gray-400">{pay.recordedBy || 'Msimamizi'}</td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleShareReceipt(pay)}
                            className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-slate-900 dark:text-white text-[11px] font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 shadow-md"
                            title="Shiriki Risiti kupitia WhatsApp"
                          >
                            <Share2 className="w-3.5 h-3.5" /> Shiriki Risiti
                          </button>
                          {onDeletePayment && (
                            <button
                              onClick={() => onDeletePayment(pay.id)}
                              className="p-2 rounded-lg bg-slate-50 dark:bg-[#07111F] text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white hover:bg-red-600 transition"
                              title="Futa Malipo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CSV Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-700/80 rounded-2xl sm:rounded-3xl max-w-3xl w-full p-5 sm:p-7 shadow-2xl relative my-auto max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setShowImportModal(false)}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-gray-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-2xl bg-[#D8AA45]/15 text-[#D8AA45] flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Import Malipo kwa Mkupuo (CSV Tool)</h3>
                <p className="text-xs text-slate-600 dark:text-gray-400">Ingiza malipo mengi kwa pamoja kwa kupakia faili la Excel/CSV au kuweka maandishi.</p>
              </div>
            </div>

            {/* Template banner */}
            <div className="bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 rounded-2xl p-4 mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#F58220]" /> Muundo wa CSV (Format):
                </p>
                <p className="text-[11px] text-slate-600 dark:text-gray-400 mt-0.5 font-mono">
                  Jina_au_Simu, Kiasi, Tarehe(YYYY-MM-DD), Njia, Rejea, Maelezo
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadSampleCSV}
                className="bg-white dark:bg-[#0B1B2D] hover:bg-slate-100 dark:hover:bg-[#122740] text-[#D8AA45] border border-slate-300 dark:border-gray-700 text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0"
              >
                <Download className="w-3.5 h-3.5" /> Pakua Mfano wa CSV
              </button>
            </div>

            {/* Upload & Paste Area */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-2">1. Pakia Faili la CSV au Drag & Drop</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 dark:border-gray-700 hover:border-[#F58220] bg-slate-50 dark:bg-[#07111F]/70 rounded-2xl p-6 text-center cursor-pointer transition group"
                >
                  <Upload className="w-8 h-8 text-slate-600 dark:text-gray-400 group-hover:text-[#F58220] mx-auto mb-2 transition" />
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">Bofya hapa kuchagua faili la .csv au .txt</p>
                  <p className="text-[11px] text-gray-500 mt-1">Inasoma majina, namba za simu na kiasi kiotomatiki</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.txt"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300">2. Au Bandika Maandishi ya CSV Moja kwa Moja</label>
                  {importText && (
                    <button
                      type="button"
                      onClick={() => { setImportText(''); setImportRows([]); }}
                      className="text-[11px] text-rose-400 hover:underline"
                    >
                      Futa yote
                    </button>
                  )}
                </div>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => {
                    setImportText(e.target.value);
                    parseCSVContent(e.target.value);
                  }}
                  placeholder="Amina Hassan, 150000, 2026-09-01, M-Pesa, MP82716, Awamu 1&#10;0712345678, 200000, 2026-09-02, Bank, NMB892, Malipo ya ahadi"
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white font-mono placeholder-gray-600 focus:outline-none focus:border-[#F58220]"
                ></textarea>
              </div>

              {/* Live Preview List */}
              {importRows.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-gray-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      Hakiki Malipo ({importRows.length} Imepatikana)
                    </span>
                    <span className="text-[11px] text-emerald-400 font-semibold">
                      Halali: {importRows.filter(r => r.isValid).length} / {importRows.length}
                    </span>
                  </div>

                  <div className="max-h-52 overflow-y-auto rounded-xl border border-slate-200 dark:border-gray-800 divide-y divide-gray-800/80 bg-slate-50 dark:bg-[#07111F]">
                    {importRows.map((row, idx) => (
                      <div key={row.id || idx} className="p-3 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                            row.isValid ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                          }`}>
                            {row.isValid ? <Check className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                          </div>
                          <div className="truncate">
                            <p className="font-semibold text-slate-900 dark:text-white truncate">
                              {row.contributorName} 
                              {row.isMatched ? (
                                <span className="ml-2 text-[10px] text-emerald-400 font-normal bg-emerald-500/10 px-1.5 py-0.5 rounded">Imeunganishwa</span>
                              ) : (
                                <span className="ml-2 text-[10px] text-amber-400 font-normal bg-amber-500/10 px-1.5 py-0.5 rounded">Jina jipya</span>
                              )}
                            </p>
                            <p className="text-[10px] text-slate-600 dark:text-gray-400">
                              {row.method} • Tarehe: {row.date} {row.reference && `• Ref: ${row.reference}`}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-bold text-emerald-400 font-mono">+{formatTZS(row.amount)}</p>
                          {row.errorMessage && (
                            <span className="text-[10px] text-rose-400 block">{row.errorMessage}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Success / Error alerts */}
              {importSuccessMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-xs text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{importSuccessMsg}</span>
                </div>
              )}
              {importErrorMsg && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2 text-xs text-rose-300">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{importErrorMsg}</span>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 sm:gap-3 pt-5 mt-5 border-t border-slate-200 dark:border-gray-800">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="w-full sm:w-auto bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-semibold px-4 py-2.5 rounded-xl transition text-center"
              >
                Ghairi
              </button>
              <button
                type="button"
                disabled={isImporting || importRows.filter(r => r.isValid).length === 0}
                onClick={handleExecuteImport}
                className="w-full sm:w-auto bg-[#F58220] hover:bg-[#E07218] disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 dark:text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg transition text-center flex items-center justify-center gap-2"
              >
                {isImporting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Inaingiza...
                  </>
                ) : (
                  `Thibitisha na Ingiza Malipo (${importRows.filter(r => r.isValid).length})`
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {(showModal || isOpenRecordModal) && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-700/80 rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setShowModal(false);
                if (onCloseRecordModal) onCloseRecordModal();
              }}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-gray-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1">Rekodi Malipo Mapya</h3>
            <p className="text-xs text-slate-600 dark:text-gray-400 mb-5 sm:mb-6">Weka kiasi kilichopokelewa kutoka kwa mchangiaji kwa ajili ya {currentEvent.name}.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Chagua Mchangiaji *</label>
                <select
                  value={selectedContributorId}
                  onChange={(e) => setSelectedContributorId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                >
                  {(contributors || []).map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone}) — Ahadi: {((c.pledgedAmount) ?? 0).toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Kiasi Kilicholipwa (TSh) *</label>
                  <input
                    type="number"
                    required
                    placeholder="100000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Njia ya Malipo *</label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  >
                    <option value="M-Pesa">M-Pesa</option>
                    <option value="Cash">Cash (Pesa Taslimu)</option>
                    <option value="Airtel Money">Airtel Money</option>
                    <option value="Mixx by Yas">Mixx by Yas</option>
                    <option value="HaloPesa">HaloPesa</option>
                    <option value="Bank">Bank Deposit</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Tarehe ya Malipo</label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Namba ya Uthibitisho / Rejea (Reference - Mf. M-Pesa Code)</label>
                <input
                  type="text"
                  placeholder="Mf. 9H821JH72"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Maelezo (Notes)</label>
                <textarea
                  rows={2}
                  placeholder="Mf. Awamu ya kwanza..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                ></textarea>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 sm:gap-3 pt-4 border-t border-slate-200 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    if (onCloseRecordModal) onCloseRecordModal();
                  }}
                  className="w-full sm:w-auto bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-semibold px-4 py-2.5 rounded-xl transition text-center"
                >
                  Ghairi
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg transition text-center"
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
};
