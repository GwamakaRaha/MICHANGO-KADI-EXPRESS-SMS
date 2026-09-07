import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'SW' | 'EN' | 'KISWANGLISH';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, defaultText?: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  SW: {
    dashboard: 'Dashibodi',
    contributors: 'Wachangiaji',
    pledges: 'Ahadi (Pledges)',
    payments: 'Malipo (Payments)',
    progress: 'Maendeleo & WhatsApp',
    sms: 'Ujumbe (SMS Center)',
    committee: 'Kamati (Committee)',
    meetings: 'Mikutano & Dakika',
    tasks: 'Majukumu (Tasks)',
    calendar: 'Kalenda ya Tukio',
    budget: 'Bajeti ya Tukio',
    announcements: 'Matangazo',
    reports: 'Ripoti (Reports)',
    audit: 'Kumbukumbu (Audit)',
    settings: 'Mipangilio',
    honorRoll: 'Ukuta wa Heshima (Honor Roll)',
    kadiExpress: 'Kadi Express',
    newEvent: 'Tengeneza Tukio Jipya',
    recordPayment: 'Sajili Malipo',
    addContributor: 'Ongeza Mchangiaji',
    totalPledged: 'Jumla ya Ahadi',
    totalCollected: 'Jumla Zilizokusanywa',
    outstanding: 'Baki Inayodaiwa',
    recentActivity: 'Shughuli za Hivi Karibuni',
    liveFeed: 'Live Feed (5 Last)',
    smsWallet: 'SMS Zilizobaki',
    language: 'Lugha',
    swahili: 'Kiswahili',
    english: 'English',
    kiswanglish: 'Kiswanglish',
    myEvents: 'Matukio Yangu',
    superAdmin: 'Utawala Mkuu',
    tenantWorkspace: 'Eneo la Mpangaji',
    allEvents: 'Matukio Yote',
    activeEvents: 'Matukio Yaliyo Hai',
    searchPlaceholder: 'Tafuta mchangiaji, namba...',
  },
  EN: {
    dashboard: 'Dashboard',
    contributors: 'Contributors',
    pledges: 'Pledges',
    payments: 'Payments',
    progress: 'Progress & WhatsApp',
    sms: 'SMS Center',
    committee: 'Committee',
    meetings: 'Meetings & Minutes',
    tasks: 'Tasks',
    calendar: 'Event Calendar',
    budget: 'Event Budget',
    announcements: 'Announcements',
    reports: 'Reports',
    audit: 'Audit Logs',
    settings: 'Settings',
    honorRoll: 'Wall of Honor (Badges)',
    kadiExpress: 'Kadi Express',
    newEvent: 'Create New Event',
    recordPayment: 'Record Payment',
    addContributor: 'Add Contributor',
    totalPledged: 'Total Pledged',
    totalCollected: 'Total Collected',
    outstanding: 'Outstanding Balance',
    recentActivity: 'Recent Activity',
    liveFeed: 'Live Feed (Last 5)',
    smsWallet: 'SMS Credits',
    language: 'Language',
    swahili: 'Kiswahili',
    english: 'English',
    kiswanglish: 'Kiswanglish',
    myEvents: 'My Events',
    superAdmin: 'Super Admin',
    tenantWorkspace: 'Tenant Workspace',
    allEvents: 'All Events',
    activeEvents: 'Active Events',
    searchPlaceholder: 'Search contributor, phone...',
  },
  KISWANGLISH: {
    dashboard: 'Dashboard Yetu',
    contributors: 'Wachangiaji All',
    pledges: 'Ahadi & Pledges',
    payments: 'Malipo & Cash In',
    progress: 'Progress & WhatsApp',
    sms: 'SMS Center News',
    committee: 'Kamati Crew',
    meetings: 'Mikutano & Minutes',
    tasks: 'Majukumu (Tasks)',
    calendar: 'Kalenda ya Event',
    budget: 'Bajeti (Budget)',
    announcements: 'Matangazo News',
    reports: 'Ripoti Reports',
    audit: 'Kumbukumbu Logs',
    settings: 'Mipangilio Settings',
    honorRoll: 'Wall of Honor 🏆',
    kadiExpress: 'Kadi Express',
    newEvent: '+ Event Mpya',
    recordPayment: 'Record Malipo Hapa',
    addContributor: '+ Mchangiaji Mpya',
    totalPledged: 'Jumla ya Pledges',
    totalCollected: 'Cash Zilizopatikana',
    outstanding: 'Balance Inayodaiwa',
    recentActivity: 'Live Activity Feed',
    liveFeed: 'Live Feed (5 Last)',
    smsWallet: 'SMS Credit Balance',
    language: 'Language / Lugha',
    swahili: 'Kiswahili',
    english: 'English',
    kiswanglish: 'Kiswanglish 🇹🇿',
    myEvents: 'Events Zangu',
    superAdmin: 'Super Admin Boss',
    tenantWorkspace: 'Tenant Workspace',
    allEvents: 'Events Zote',
    activeEvents: 'Active Events',
    searchPlaceholder: 'Search mchangiaji, phone number...',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('kadi_language') as Language) || 'SW';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('kadi_language', lang);
  };

  const t = (key: string, defaultText?: string): string => {
    if (translations[language] && translations[language][key]) {
      return translations[language][key];
    }
    return defaultText || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    // Fallback if rendered outside provider
    return {
      language: 'SW',
      setLanguage: () => {},
      t: (key: string, defaultText?: string) => defaultText || key,
    };
  }
  return context;
};
