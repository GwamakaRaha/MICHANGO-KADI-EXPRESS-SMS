import React from 'react';
import { useLanguage } from '../lib/LanguageContext';
import { 
  LayoutDashboard, 
  Users, 
  HandCoins, 
  Receipt, 
  TrendingUp, 
  Award,
  MessageSquare, 
  ShieldUser, 
  Calendar, 
  CheckSquare, 
  PieChart, 
  Megaphone, 
  FileText, 
  History, 
  Settings, 
  ExternalLink,
  UserPlus,
  Sparkles,
  X
} from 'lucide-react';

export type ActiveTab = 
  | 'dashboard' 
  | 'contributors' 
  | 'pledges' 
  | 'payments' 
  | 'progress' 
  | 'honor-roll'
  | 'sms' 
  | 'committee' 
  | 'meetings' 
  | 'tasks' 
  | 'budget' 
  | 'calendar'
  | 'announcements' 
  | 'reports' 
  | 'audit' 
  | 'settings'
  | 'kadi-express'
  | 'clients';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange?: (tab: ActiveTab) => void;
  setActiveTab?: (tab: ActiveTab) => void;
  isAdmin?: boolean;
  events?: any[];
  currentEventId?: string;
  setCurrentEventId?: (id: string) => void;
  onOpenCreateEvent?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  setActiveTab,
  isAdmin = false,
  isMobileOpen = false,
  onCloseMobile,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const handleTabChange = (tab: ActiveTab) => {
    if (onTabChange) onTabChange(tab);
    else if (setActiveTab) setActiveTab(tab);
    onCloseMobile?.();
  };

  const { t } = useLanguage();

  const menuItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: t('dashboard', 'Dashboard'), icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'contributors', label: t('contributors', 'Wachangiaji'), icon: <Users className="w-4 h-4" /> },
    { id: 'pledges', label: t('pledges', 'Ahadi (Pledges)'), icon: <HandCoins className="w-4 h-4" /> },
    { id: 'payments', label: t('payments', 'Malipo (Payments)'), icon: <Receipt className="w-4 h-4" /> },
    { id: 'progress', label: t('progress', 'Maendeleo & WhatsApp'), icon: <TrendingUp className="w-4 h-4" />, badge: 'Moto' },
    { id: 'honor-roll', label: t('honorRoll', 'Ukuta wa Heshima'), icon: <Award className="w-4 h-4 text-[#D8AA45]" />, badge: 'VIP' },
    { id: 'sms', label: t('sms', 'Ujumbe (SMS Center)'), icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'committee', label: t('committee', 'Kamati (Committee)'), icon: <ShieldUser className="w-4 h-4" /> },
    { id: 'meetings', label: t('meetings', 'Mikutano & Dakika'), icon: <Calendar className="w-4 h-4" /> },
    { id: 'tasks', label: t('tasks', 'Majukumu (Tasks)'), icon: <CheckSquare className="w-4 h-4" /> },
    { id: 'calendar', label: t('calendar', 'Kalenda ya Tukio'), icon: <Calendar className="w-4 h-4 text-[#D8AA45]" /> },
    { id: 'budget', label: t('budget', 'Bajeti ya Tukio'), icon: <PieChart className="w-4 h-4" /> },
    { id: 'announcements', label: t('announcements', 'Matangazo'), icon: <Megaphone className="w-4 h-4" /> },
    { id: 'reports', label: t('reports', 'Ripoti (Reports)'), icon: <FileText className="w-4 h-4" /> },
    { id: 'audit', label: t('audit', 'Kumbukumbu (Audit)'), icon: <History className="w-4 h-4" /> },
    { id: 'settings', label: t('settings', 'Mipangilio'), icon: <Settings className="w-4 h-4" /> },
    { id: 'kadi-express', label: t('kadiExpress', 'Kadi Express (Invitations)'), icon: <ExternalLink className="w-4 h-4 text-[#D8AA45]" /> },
  ];

  // If user is admin (makajoseph97@gmail.com), add Client Accounts management directly into menu!
  if (isAdmin) {
    menuItems.splice(1, 0, {
      id: 'clients',
      label: 'Wateja (Client Accounts)',
      icon: <UserPlus className="w-4 h-4 text-[#F58220]" />,
      badge: 'Admin'
    });
  }

  const renderSidebarContent = () => (
    <>
      <div className="p-4 flex-1 space-y-1 overflow-y-auto">
        <div className="px-3 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
          {isCollapsed ? "..." : "Menyu ya Mfumo"}
        </div>
        {menuItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              title={isCollapsed ? item.label : undefined}
              className={`w-full flex items-center ${isCollapsed ? "justify-center px-0" : "justify-between px-3.5"} py-2.5 rounded-xl text-xs sm:text-sm font-medium transition ${
                isActive
                  ? 'bg-[#F58220] text-white shadow-lg shadow-[#F58220]/25 font-semibold'
                  : 'text-slate-700 dark:text-gray-300 hover:bg-white dark:bg-[#0B1B2D] hover:text-slate-900 dark:text-white'
              }`}
            >
              <div className="flex items-center gap-3 truncate">
                <span className={isActive ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-gray-400'}>{item.icon}</span>
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </div>
              {!isCollapsed && item.badge && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  isActive ? 'bg-white/20 text-slate-900 dark:text-white' : 'bg-[#F58220]/20 text-[#F58220]'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom info */}
      <div className="p-4 m-3 bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-xl text-center">
        <div className="flex items-center justify-center gap-1.5 text-xs text-[#F58220] font-semibold mb-1">
          <Sparkles className="w-3.5 h-3.5" /> {isCollapsed ? "" : "Kadi Express Mchango"}
        </div>
        <p className="text-[11px] text-slate-600 dark:text-gray-400">Mfumo Rahisi wa Shughuli</p>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col ${isCollapsed ? "w-20 items-center" : "w-64"} transition-all duration-300 bg-slate-50 dark:bg-[#07111F] border-r border-slate-200 dark:border-gray-800 h-[calc(100vh-4rem)] sticky top-16 select-none shrink-0`}>
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" 
            onClick={onCloseMobile}
          />
          <div className="relative flex flex-col w-72 max-w-[80vw] bg-slate-50 dark:bg-[#07111F] border-r border-slate-200 dark:border-gray-800 h-full z-10 shadow-2xl">
            <div className="p-4 border-b border-slate-200 dark:border-gray-800 flex items-center justify-between">
              <span className="font-bold text-slate-900 dark:text-white text-sm">Menyu ya Mfumo</span>
              <button 
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-gray-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarContent()}
          </div>
        </div>
      )}
    </>
  );
};
