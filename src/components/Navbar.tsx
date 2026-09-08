import React, { useState } from 'react';
import { EventModel, AppNotification, Tenant } from '../types';
import { ChevronDown, Plus, Bell, MessageSquare, User, LogOut, CheckCircle, Calendar, Sparkles, Menu, ShieldCheck, Sun, Moon, Globe } from 'lucide-react';
import { useLanguage, Language } from '../lib/LanguageContext';

interface NavbarProps {
  events?: EventModel[];
  tenants?: Tenant[];
  currentEvent?: EventModel;
  onSelectEvent?: (eventId: string) => void;
  onCreateEventClick?: () => void;
  onOpenCreateEvent?: () => void;
  notifications?: AppNotification[];
  onMarkNotificationRead?: (id: string) => void;
  smsBalance?: number;
  userName?: string;
  user?: any;
  onLogout?: () => void;
  onToggleMobileMenu?: () => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  events = [],
  tenants = [],
  currentEvent,
  onSelectEvent,
  onCreateEventClick,
  onOpenCreateEvent,
  notifications = [],
  onMarkNotificationRead,
  smsBalance = 0,
  userName,
  user,
  onLogout,
  onToggleMobileMenu,
  isSidebarCollapsed,
  onToggleSidebar,
  theme = 'dark',
  onToggleTheme,
}) => {
  const [showEventDropdown, setShowEventDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);

  const { language, setLanguage } = useLanguage();

  const displayUserName = userName || user?.name || 'Mtumiaji';
  const handleCreateEvent = onCreateEventClick || onOpenCreateEvent;
  const unreadNotifs = (notifications || []).filter(n => !n.read);

  const getTenantName = (tenantId: string) => {
    const t = (tenants || []).find(item => item.id === tenantId);
    return t ? t.name : '';
  };

  return (
    <header className="bg-slate-50 dark:bg-[#07111F] border-b border-slate-200 dark:border-gray-800 sticky top-0 z-40 px-3 sm:px-6 lg:px-8 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        
        {/* Mobile Toggle + Logo & Event Switcher */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          {/* Mobile Hamburger Button */}
          {onToggleMobileMenu && (
            <button
              onClick={onToggleMobileMenu}
              className="p-2 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white md:hidden rounded-xl hover:bg-slate-200 dark:hover:bg-gray-800 transition focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-2">
            {onToggleSidebar && (
              <button 
                onClick={onToggleSidebar}
                className="hidden md:flex p-1.5 mr-1 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-200 dark:hover:bg-gray-800 transition focus:outline-none"
                title="Toggle Sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#F58220] to-[#FF9A3D] flex items-center justify-center shadow-md font-bold text-base sm:text-lg text-slate-900 dark:text-white shrink-0">
              K
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-slate-900 dark:text-white text-sm tracking-tight block">Kadi Express</span>
              <span className="text-[10px] text-[#D8AA45] font-semibold uppercase tracking-wider">Mchango</span>
            </div>
          </div>

          <div className="h-6 w-px bg-gray-800 hidden md:block"></div>

          {/* Event Switcher Dropdown */}
          <div className="relative min-w-0">
            <button
              onClick={() => {
                setShowEventDropdown(!showEventDropdown);
                setShowNotifDropdown(false);
                setShowProfileDropdown(false);
              }}
              className="flex items-center gap-1.5 sm:gap-2 bg-white dark:bg-[#0B1B2D] hover:bg-slate-100 dark:hover:bg-[#122740] border border-slate-200 dark:border-gray-700/80 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-white transition shadow-sm max-w-[140px] xs:max-w-[180px] sm:max-w-[240px]"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></div>
              <span className="truncate">{currentEvent?.name || 'Tukio'}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-600 dark:text-gray-400 shrink-0" />
            </button>

            {showEventDropdown && (
              <div className="absolute left-0 mt-2 w-80 bg-white dark:bg-[#0B1B2D] border border-slate-300 dark:border-gray-700 rounded-xl shadow-2xl py-2 z-50">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-600 dark:text-gray-400 uppercase tracking-wider border-b border-slate-200 dark:border-gray-800 flex items-center justify-between">
                  <span>Matukio ya Shughuli (Events)</span>
                </div>
                <div className="max-h-64 overflow-y-auto py-1">
                  {(events || []).map(evt => {
                    return (
                      <button
                        key={evt.id}
                        onClick={() => {
                          onSelectEvent?.(evt.id);
                          setShowEventDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-xs sm:text-sm flex items-center justify-between hover:bg-slate-100 dark:hover:bg-gray-800/60 transition ${
                          evt.id === currentEvent?.id ? 'text-[#F58220] font-semibold bg-[#F58220]/10' : 'text-slate-700 dark:text-gray-300'
                        }`}
                      >
                        <div className="min-w-0 flex-1 pr-2">
                          <p className="font-medium truncate">{evt.name}</p>
                          <p className="text-[11px] text-slate-600 dark:text-gray-400 truncate">
                            {evt.eventType} • {evt.date}
                          </p>
                        </div>
                        {evt.id === currentEvent?.id && <CheckCircle className="w-4 h-4 text-[#F58220] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {user.role === 'ADMIN' && (
                  <div className="border-t border-slate-200 dark:border-gray-800 pt-1 mt-1 px-2">
                    <button
                      onClick={() => {
                        setShowEventDropdown(false);
                        handleCreateEvent?.();
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-[#F58220] hover:bg-[#F58220]/10 rounded-lg flex items-center gap-2 transition"
                    >
                      <Plus className="w-4 h-4" /> Tengeneza Tukio Jipya
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Nav: Language Toggle, Theme Toggle, SMS Wallet, Notifications, Profile */}
        <div className="flex items-center gap-2.5 sm:gap-3">

          {/* Language Toggle Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowLangDropdown(!showLangDropdown);
                setShowNotifDropdown(false);
                setShowProfileDropdown(false);
                setShowEventDropdown(false);
              }}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-white dark:bg-[#0B1B2D] hover:bg-slate-100 dark:hover:bg-[#122740] border border-slate-200 dark:border-gray-700/80 text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:text-white transition flex items-center gap-1.5"
              title="Change Language"
            >
              <Globe className="w-4 h-4 text-[#F58220]" />
              <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">
                {language === 'SW' ? 'Swahili' : language === 'EN' ? 'English' : 'Kiswanglish'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-600 dark:text-gray-400" />
            </button>

            {showLangDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#0B1B2D] border border-slate-300 dark:border-gray-700 rounded-2xl shadow-2xl py-2 z-50">
                <div className="px-3 py-1.5 border-b border-slate-200 dark:border-gray-800 text-[10px] font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                  Chagua Lugha / Select Language
                </div>
                <button
                  onClick={() => { setLanguage('SW'); setShowLangDropdown(false); }}
                  className={`w-full text-left px-3 py-2 text-xs font-semibold flex items-center justify-between transition ${
                    language === 'SW' ? 'bg-[#F58220]/20 text-[#F58220]' : 'text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800/60'
                  }`}
                >
                  <span className="flex items-center gap-2">🇹🇿 Kiswahili</span>
                  {language === 'SW' && <CheckCircle className="w-3.5 h-3.5 text-[#F58220]" />}
                </button>
                <button
                  onClick={() => { setLanguage('EN'); setShowLangDropdown(false); }}
                  className={`w-full text-left px-3 py-2 text-xs font-semibold flex items-center justify-between transition ${
                    language === 'EN' ? 'bg-[#F58220]/20 text-[#F58220]' : 'text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800/60'
                  }`}
                >
                  <span className="flex items-center gap-2">🇬🇧 English</span>
                  {language === 'EN' && <CheckCircle className="w-3.5 h-3.5 text-[#F58220]" />}
                </button>
                <button
                  onClick={() => { setLanguage('KISWANGLISH'); setShowLangDropdown(false); }}
                  className={`w-full text-left px-3 py-2 text-xs font-semibold flex items-center justify-between transition ${
                    language === 'KISWANGLISH' ? 'bg-[#F58220]/20 text-[#F58220]' : 'text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800/60'
                  }`}
                >
                  <span className="flex items-center gap-2">🇹🇿 Kiswanglish</span>
                  {language === 'KISWANGLISH' && <CheckCircle className="w-3.5 h-3.5 text-[#F58220]" />}
                </button>
              </div>
            )}
          </div>

          {/* Theme Toggle Button */}
          {onToggleTheme && (
            <button
              onClick={onToggleTheme}
              className="p-2 sm:p-2.5 rounded-xl bg-white dark:bg-[#0B1B2D] hover:bg-slate-100 dark:hover:bg-[#122740] border border-slate-200 dark:border-gray-700/80 text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:text-white transition flex items-center gap-1.5"
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4 text-indigo-400" />
                  <span className="hidden lg:inline text-xs font-semibold">Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden lg:inline text-xs font-semibold">Light Mode</span>
                </>
              )}
            </button>
          )}

          {/* SMS Wallet Badge */}
          <div className="hidden md:flex items-center gap-2 bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 px-3 py-1.5 rounded-xl text-xs">
            <MessageSquare className="w-3.5 h-3.5 text-[#D8AA45]" />
            <span className="text-slate-700 dark:text-gray-300 font-medium">{((smsBalance) ?? 0).toLocaleString()} SMS</span>
          </div>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifDropdown(!showNotifDropdown);
                setShowEventDropdown(false);
                setShowProfileDropdown(false);
              }}
              className="relative p-2.5 rounded-xl bg-white dark:bg-[#0B1B2D] hover:bg-slate-100 dark:hover:bg-[#122740] border border-slate-200 dark:border-gray-700/80 text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:text-white transition"
              title="Taarifa (Notifications)"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifs.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#F58220] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {unreadNotifs.length}
                </span>
              )}
            </button>

            {showNotifDropdown && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#0B1B2D] border border-slate-300 dark:border-gray-700 rounded-xl shadow-2xl py-2 z-50">
                <div className="px-4 py-2 border-b border-slate-200 dark:border-gray-800 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">Taarifa Mpya</span>
                  <span className="text-[10px] bg-gray-800 text-slate-700 dark:text-gray-300 px-2 py-0.5 rounded-full">{unreadNotifs.length} ambazo hazijasomwa</span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-gray-800/60">
                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-gray-500">Hakuna taarifa kwa sasa.</div>
                  ) : (
                    (notifications || []).map(notif => (
                      <div
                        key={notif.id}
                        onClick={() => onMarkNotificationRead?.(notif.id)}
                        className={`p-3.5 hover:bg-slate-200 dark:hover:bg-gray-800/40 transition cursor-pointer flex gap-3 ${
                          !notif.read ? 'bg-[#F58220]/5' : ''
                        }`}
                      >
                        <div className="mt-0.5">
                          <div className={`w-2 h-2 rounded-full ${!notif.read ? 'bg-[#F58220]' : 'bg-transparent'}`}></div>
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">{notif.title}</p>
                          <p className="text-xs text-slate-700 dark:text-gray-300 mt-0.5">{notif.message}</p>
                          <span className="text-[10px] text-gray-500 mt-1 block">{notif.timestamp}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileDropdown(!showProfileDropdown);
                setShowEventDropdown(false);
                setShowNotifDropdown(false);
              }}
              className="flex items-center gap-2 bg-white dark:bg-[#0B1B2D] hover:bg-slate-100 dark:hover:bg-[#122740] border border-slate-200 dark:border-gray-700/80 px-3 py-1.5 rounded-xl text-xs text-slate-900 dark:text-white transition"
            >
              <div className="w-7 h-7 rounded-lg bg-[#F58220] font-bold text-white flex items-center justify-center text-xs">
                {(displayUserName || "?").charAt(0)}
              </div>
              <span className="hidden sm:inline font-medium">{displayUserName}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-600 dark:text-gray-400" />
            </button>

            {showProfileDropdown && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#0B1B2D] border border-slate-300 dark:border-gray-700 rounded-xl shadow-2xl py-2 z-50">
                <div className="px-4 py-2 border-b border-slate-200 dark:border-gray-800">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{displayUserName}</p>
                  <div className="text-[11px] mt-0.5">
                    {user?.email?.toLowerCase().trim() === 'makajoseph97@gmail.com' ? (
                      <span className="text-amber-400 font-semibold flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Msimamizi wa Mfumo (Admin)
                      </span>
                    ) : (
                      <span className="text-emerald-400 font-medium">
                        Akaunti ya Mteja (Client User)
                      </span>
                    )}
                  </div>
                  {user?.email && (
                    <p className="text-[10px] text-slate-600 dark:text-gray-400 truncate mt-0.5 font-mono">{user.email}</p>
                  )}
                </div>
                <div className="py-1">
                  <div className="px-4 py-2 text-xs text-slate-700 dark:text-gray-300 flex items-center justify-between md:hidden">
                    <span>SMS Salio:</span>
                    <strong className="text-[#D8AA45]">{smsBalance}</strong>
                  </div>
                </div>
                <div className="border-t border-slate-200 dark:border-gray-800 pt-1">
                  <button
                    onClick={() => onLogout?.()}
                    className="w-full text-left px-4 py-2 text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 transition font-medium"
                  >
                    <LogOut className="w-4 h-4" /> Toka (Logout)
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
