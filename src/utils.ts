import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTZS(amount: number): string {
  return `TSh ${(amount ?? 0).toLocaleString('en-US')}`;
}

export function calculateContributorStats(
  contributorId: string,
  payments: { contributorId?: string; contributor_id?: string; amount: number | string }[],
  pledgedAmount: number | string
) {
  const safePayments = payments || [];
  const safePledged = Number(pledgedAmount) || 0;

  const totalPaid = safePayments
    .filter(p => {
      if (!p) return false;
      const pId = p.contributorId || (p as any).contributor_id;
      return pId && (pId === contributorId || String(pId) === String(contributorId));
    })
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const balance = Math.max(0, safePledged - totalPaid);

  let status: 'Paid' | 'Partial' | 'Not Paid' | 'No Pledge' = 'Not Paid';
  if (safePledged === 0) {
    status = 'No Pledge';
  } else if (totalPaid >= safePledged) {
    status = 'Paid';
  } else if (totalPaid > 0) {
    status = 'Partial';
  } else {
    status = 'Not Paid';
  }

  const percentage = safePledged > 0 ? Math.min(100, Math.round((totalPaid / safePledged) * 100)) : 0;

  return {
    totalPaid,
    balance,
    status,
    percentage
  };
}

export function normalizePhoneNumber(phone: string): string {
  if (!phone) return '';
  let cleaned = phone.trim();
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  }
  cleaned = cleaned.replace(/\D/g, '');
  if (!cleaned) return '';

  if (cleaned.startsWith('0')) {
    cleaned = '255' + cleaned.substring(1);
  } else if (!cleaned.startsWith('255') && cleaned.length === 9) {
    cleaned = '255' + cleaned;
  }

  return cleaned;
}

export function formatPhoneNumber(phone: string): string {
  if (!phone) return '';
  const cleaned = normalizePhoneNumber(phone);
  if (cleaned.startsWith('255') && cleaned.length === 12) {
    return `255 ${cleaned.slice(3, 6)} ${cleaned.slice(6, 9)} ${cleaned.slice(9)}`;
  }
  return cleaned;
}

export function replaceSmsVariables(
  templateText: string,
  data: {
    name: string;
    eventName: string;
    pledgedAmount: number | string;
    paidAmount: number | string;
    balance: number | string;
    eventDate?: string;
    deadline?: string;
    phone?: string;
  }
): string {
  if (!templateText) return '';

  const nameVal = data.name || 'Mchangiaji';
  const eventNameVal = data.eventName || 'Tukio';
  const pledgedNum = Number(data.pledgedAmount) || 0;
  const paidNum = Number(data.paidAmount) || 0;
  const balanceNum = Number(data.balance) || 0;

  const pledgedVal = formatTZS(pledgedNum);
  const paidVal = formatTZS(paidNum);
  const balanceVal = formatTZS(balanceNum);
  const dateVal = data.eventDate || '';
  const deadlineVal = data.deadline || 'Hivi karibuni';
  const phoneVal = data.phone || '';

  const replacements: [RegExp, string][] = [
    [/\{{1,2}\s*(name|jina|jina_la_mchangiaji|mchangiaji)\s*\}{1,2}/gi, nameVal],
    [/\{{1,2}\s*(event_name|event|tukio|jina_la_tukio|tukio_la)\s*\}{1,2}/gi, eventNameVal],
    [/\{{1,2}\s*(amount|pledged_amount|pledge|ahadi|kiasi_cha_ahadi|kiasi)\s*\}{1,2}/gi, pledgedVal],
    [/\{{1,2}\s*(paid_amount|paid|zilizolipwa|malipo|mchango_uliolipwa|uliyolipa|zilizolipwa_zote)\s*\}{1,2}/gi, paidVal],
    [/\{{1,2}\s*(balance|salio|salio_lililosalia|salio_linalodaiwa)\s*\}{1,2}/gi, balanceVal],
    [/\{{1,2}\s*(event_date|date|tarehe|tarehe_ya_tukio)\s*\}{1,2}/gi, dateVal],
    [/\{{1,2}\s*(deadline|tarehe_ya_mwisho|mwisho)\s*\}{1,2}/gi, deadlineVal],
    [/\{{1,2}\s*(phone|simu|namba_ya_simu)\s*\}{1,2}/gi, phoneVal],
  ];

  let result = templateText;
  for (const [regex, value] of replacements) {
    result = result.replace(regex, value);
  }

  return result;
}
