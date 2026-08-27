import React, { useState } from 'react';
import { EventModel, AppNotification } from '../types';
import { ChevronDown, Plus, Bell, MessageSquare, User, LogOut, CheckCircle, Calendar, Sparkles } from 'lucide-react';

interface NavbarProps {
  events: EventModel[];
  currentEvent: EventModel;
  onSelectEvent: (eventId: string) => void;
  onCreateEventClick: () => void;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: string) => void;
  smsBalance: number;
  userName: string;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  events,
  currentEvent,
  onSelectEvent,
  onCreateEventClick,
  notifications,
  onMarkNotificationRead,
  smsBalance,
  userName,
  onLogout,
}) => {
  const [showEventDropdown, setShowEventDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.read);

  return (
    <header className="bg-[#07111F] border-b border-gray-800 sticky top-0 z-40 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo & Event Switcher */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F58220] to-[#FF9A3D] flex items-center justify-center shadow-md font-bold text-lg text-white">
              K
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-white text-sm tracking-tight block">Kadi Express</span>
              <span className="text-[10px] text-[#D8AA45] font-semibold uppercase tracking-wider">Mchango</span>
            </div>
          </div>

          <div className="h-6 w-px bg-gray-800 hidden md:block"></div>

          {/* Event Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowEventDropdown(!showEventDropdown);
                setShowNotifDropdown(false);
                setShowProfileDropdown(false);
              }}
              className="flex items-center gap-2 bg-[#0B1B2D] hover:bg-[#122740] border border-gray-700/80 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-white transition shadow-sm"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
              <span className="max-w-[150px] sm:max-w-[220px] truncate">{currentEvent.name}</span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>

            {showEventDropdown && (
              <div className="absolute left-0 mt-2 w-72 bg-[#0B1B2D] border border-gray-700 rounded-xl shadow-2xl py-2 z-50">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-800">
                  Matukio Yako (Events)
                </div>
                <div className="max-h-60 overflow-y-auto py-1">
                  {events.map(evt => (
                    <button
                      key={evt.id}
                      onClick={() => {
                        onSelectEvent(evt.id);
                        setShowEventDropdown(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-xs sm:text-sm flex items-center justify-between hover:bg-gray-800/60 transition ${
                        evt.id === currentEvent.id ? 'text-[#F58220] font-semibold bg-[#F58220]/5' : 'text-gray-300'
                      }`}
                    >
                      <div>
                        <p className="font-medium truncate">{evt.name}</p>
                        <p className="text-[11px] text-gray-400">{evt.eventType} • {evt.date}</p>
                      </div>
                      {evt.id === currentEvent.id && <CheckCircle className="w-4 h-4 text-[#F58220]" />}
                    </button>
                  ))}
                </div>
                <div className="border-t border-gray-800 pt-1 mt-1 px-2">
                  <button
                    onClick={() => {
                      setShowEventDropdown(false);
                      onCreateEventClick();
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-[#F58220] hover:bg-[#F58220]/10 rounded-lg flex items-center gap-2 transition"
                  >
                    <Plus className="w-4 h-4" /> Tengeneza Tukio Jipya
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Nav: SMS Wallet, Notifications, Profile */}
        <div className="flex items-center gap-3">
          
          {/* SMS Wallet Badge */}
          <div className="hidden md:flex items-center gap-2 bg-[#0B1B2D] border border-gray-800 px-3 py-1.5 rounded-xl text-xs">
            <MessageSquare className="w-3.5 h-3.5 text-[#D8AA45]" />
            <span className="text-gray-300 font-medium">{smsBalance.toLocaleString()} SMS</span>
          </div>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifDropdown(!showNotifDropdown);
                setShowEventDropdown(false);
                setShowProfileDropdown(false);
              }}
              className="relative p-2.5 rounded-xl bg-[#0B1B2D] hover:bg-[#122740] border border-gray-700/80 text-gray-300 hover:text-white transition"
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
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#0B1B2D] border border-gray-700 rounded-xl shadow-2xl py-2 z-50">
                <div className="px-4 py-2 border-b border-gray-800 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white uppercase tracking-wider">Taarifa Mpya</span>
                  <span className="text-[10px] bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full">{unreadNotifs.length} ambazo hazijasomwa</span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-gray-800/60">
                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-gray-500">Hakuna taarifa kwa sasa.</div>
                  ) : (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        onClick={() => onMarkNotificationRead(notif.id)}
                        className={`p-3.5 hover:bg-gray-800/40 transition cursor-pointer flex gap-3 ${
                          !notif.read ? 'bg-[#F58220]/5' : ''
                        }`}
                      >
                        <div className="mt-0.5">
                          <div className={`w-2 h-2 rounded-full ${!notif.read ? 'bg-[#F58220]' : 'bg-transparent'}`}></div>
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-white">{notif.title}</p>
                          <p className="text-xs text-gray-300 mt-0.5">{notif.message}</p>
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
              className="flex items-center gap-2 bg-[#0B1B2D] hover:bg-[#122740] border border-gray-700/80 px-3 py-1.5 rounded-xl text-xs text-white transition"
            >
              <div className="w-7 h-7 rounded-lg bg-[#F58220] font-bold text-white flex items-center justify-center text-xs">
                {userName.charAt(0)}
              </div>
              <span className="hidden sm:inline font-medium">{userName}</span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>

            {showProfileDropdown && (
              <div className="absolute right-0 mt-2 w-56 bg-[#0B1B2D] border border-gray-700 rounded-xl shadow-2xl py-2 z-50">
                <div className="px-4 py-2 border-b border-gray-800">
                  <p className="text-xs font-semibold text-white">{userName}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">Msimamizi Mkuu</p>
                </div>
                <div className="py-1">
                  <div className="px-4 py-2 text-xs text-gray-300 flex items-center justify-between md:hidden">
                    <span>SMS Salio:</span>
                    <strong className="text-[#D8AA45]">{smsBalance}</strong>
                  </div>
                </div>
                <div className="border-t border-gray-800 pt-1">
                  <button
                    onClick={onLogout}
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
