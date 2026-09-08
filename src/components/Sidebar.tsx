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
  Building2,
  ShieldCheck,
  Briefcase,
  RefreshCw,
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
  | 'kadi-express';

export type SuperAdminTab = 'dashboard' | 'tenants' | 'events' | 'sync-report' | 'audit';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange?: (tab: ActiveTab) => void;
  setActiveTab?: (tab: ActiveTab) => void;
  systemRole?: 'SUPER_ADMIN' | 'TENANT';
  superAdminTab?: SuperAdminTab;
  onSuperAdminTabChange?: (tab: SuperAdminTab) => void;
  setSuperAdminTab?: (tab: SuperAdminTab) => void;
  userMode?: 'TENANT' | 'SUPER_ADMIN';
  setUserMode?: (mode: 'TENANT' | 'SUPER_ADMIN') => void;
  onToggleUserMode?: (mode: 'TENANT' | 'SUPER_ADMIN') => void;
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
  systemRole = 'TENANT',
  superAdminTab = 'dashboard',
  onSuperAdminTabChange,
  setSuperAdminTab,
  userMode = 'TENANT',
  setUserMode,
  onToggleUserMode,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const handleTabChange = (tab: ActiveTab) => {
    if (onTabChange) onTabChange(tab);
    else if (setActiveTab) setActiveTab(tab);
    onCloseMobile?.();
  };

  const handleSuperAdminTabChange = (tab: SuperAdminTab) => {
    if (onSuperAdminTabChange) onSuperAdminTabChange(tab);
    else if (setSuperAdminTab) setSuperAdminTab(tab);
    onCloseMobile?.();
  };

  const { t } = useLanguage();

  const handleToggleUserMode = (mode: 'TENANT' | 'SUPER_ADMIN') => {
    if (onToggleUserMode) onToggleUserMode(mode);
    else if (setUserMode) setUserMode(mode);
  };
  const tenantMenuItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string }[] = [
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

  const superAdminMenuItems: { id: SuperAdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Platform Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'tenants', label: 'Tenants Management', icon: <Building2 className="w-4 h-4" /> },
    { id: 'events', label: 'All Platform Events', icon: <Calendar className="w-4 h-4" /> },
    { id: 'sync-report', label: 'Sync & Audit Report', icon: <RefreshCw className="w-4 h-4 text-[#D8AA45]" /> },
    { id: 'audit', label: 'Platform Audit Logs', icon: <History className="w-4 h-4" /> },
  ];

  const renderSidebarContent = () => (
    <>
      {/* Mode Switcher for testing Super Admin vs Tenant */}
      {systemRole === 'SUPER_ADMIN' && (
        <div className="p-3 bg-[#0B1B2D] border-b border-gray-800 m-3 rounded-xl">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-2">View Mode</span>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => handleToggleUserMode('SUPER_ADMIN')}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition ${
                userMode === 'SUPER_ADMIN' 
                  ? 'bg-[#F58220] text-white shadow-md' 
                  : 'bg-[#07111F] text-gray-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Admin
            </button>
            <button
              onClick={() => handleToggleUserMode('TENANT')}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition ${
                userMode === 'TENANT' 
                  ? 'bg-[#F58220] text-white shadow-md' 
                  : 'bg-[#07111F] text-gray-400 hover:text-white'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" /> Tenant
            </button>
          </div>
        </div>
      )}

      <div className="p-4 flex-1 space-y-1.5 overflow-y-auto">
        {systemRole === 'SUPER_ADMIN' && userMode === 'SUPER_ADMIN' ? (
          <>
            <div className="px-3 py-2 text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Super Admin Menu
            </div>
            {(superAdminMenuItems || []).map(item => {
              const isActive = superAdminTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSuperAdminTabChange(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#F58220] text-white shadow-lg shadow-[#F58220]/25 font-semibold'
                      : 'text-gray-300 hover:bg-[#0B1B2D] hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <span className={isActive ? 'text-white' : 'text-gray-400'}>{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </div>
                </button>
              );
            })}
          </>
        ) : (
          <>
            <div className="px-3 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              Menyu Kuu (Tenant Workspace)
            </div>
            {(tenantMenuItems || []).map(item => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#F58220] text-white shadow-lg shadow-[#F58220]/25 font-semibold'
                      : 'text-gray-300 hover:bg-[#0B1B2D] hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <span className={isActive ? 'text-white' : 'text-gray-400'}>{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#F58220]/20 text-[#F58220]'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </>
        )}
      </div>

      {/* Bottom tagline / banner */}
      <div className="p-4 m-3 bg-[#0B1B2D] border border-gray-800 rounded-xl text-center">
        <p className="text-[11px] font-medium text-gray-300 leading-snug">
          "Simamia michango, kamati na maendeleo ya tukio lako."
        </p>
        <span className="text-[10px] text-[#D8AA45] font-bold mt-1.5 block">Kadi Express Mchango v2.6</span>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-[#07111F] border-r border-gray-800 flex-col shrink-0 min-h-[calc(100vh-65px)]">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Mobile Drawer */}
      <div 
        className={`fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[#07111F] border-r border-gray-800 z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out lg:hidden ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#F58220] to-[#FF9A3D] flex items-center justify-center font-bold text-white text-sm">
              K
            </div>
            <div>
              <span className="font-bold text-white text-sm tracking-tight block">Kadi Express</span>
              <span className="text-[10px] text-[#D8AA45] font-semibold uppercase tracking-wider">Mchango</span>
            </div>
          </div>
          <button 
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {renderSidebarContent()}
      </div>
    </>
  );
};
