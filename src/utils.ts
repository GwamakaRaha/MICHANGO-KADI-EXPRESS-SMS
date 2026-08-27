import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTZS(amount: number): string {
  return `TSh ${amount.toLocaleString('en-US')}`;
}

export function calculateContributorStats(contributorId: string, payments: { contributorId: string; amount: number }[], pledgedAmount: number) {
  const totalPaid = payments
    .filter(p => p.contributorId === contributorId)
    .reduce((sum, p) => sum + p.amount, 0);

  const balance = Math.max(0, pledgedAmount - totalPaid);

  let status: 'Paid' | 'Partial' | 'Not Paid' | 'No Pledge' = 'Not Paid';
  if (pledgedAmount === 0) {
    status = 'No Pledge';
  } else if (totalPaid >= pledgedAmount) {
    status = 'Paid';
  } else if (totalPaid > 0) {
    status = 'Partial';
  } else {
    status = 'Not Paid';
  }

  const percentage = pledgedAmount > 0 ? Math.min(100, Math.round((totalPaid / pledgedAmount) * 100)) : 0;

  return {
    totalPaid,
    balance,
    status,
    percentage
  };
}

export function formatPhoneNumber(phone: string): string {
  // Clean phone number or format nicely
  const cleaned = phone.replace(/\s+/g, '');
  if (cleaned.startsWith('0')) {
    return `+255 ${cleaned.slice(1, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
  }
  return cleaned;
}
